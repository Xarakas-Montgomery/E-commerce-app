const { pool } = require('../index');
const stripeInstance = require('../../config/stripe');

const createOrderFromCart = async (cart_id, user_id) => {

    const client = await pool.connect();

    let transactionOpen = false;
    let stripeIntent;

    try {
        // ==================================================
        // 1. START DATABASE TRANSACTION

        await client.query('BEGIN');
        transactionOpen = true;

        // ==================================================
        // 2. RETRIEVE AND LOCK THE CART
        const cartResult = await client.query(
            `SELECT * FROM carts
             WHERE id = $1
             FOR UPDATE`,
            [cart_id]
        );
        const cart = cartResult.rows[0];

        if (!cart) {
            throw new Error('Cart not found');
        }

        // ==================================================
        // 3. VERIFY CART OWNERSHIP
        if (cart.user_id !== user_id) {
            throw new Error('Forbidden');
        }

        // ==================================================
        // 4. RETRIEVE AND LOCK CART ITEMS
        const cartItemsResult = await client.query(
            // FOR UPDATE is a PostgreSQL instruction that locks the selected database row while your transaction is running.
            // 2 operations might interfere with each other because they happen at nearly the same time. FOR UPDATE will prevent that.
            // Imagine 2 customers buying the same product but you only have 1, that's what FOR UPDATE is for.
            `SELECT * FROM cart_items
             WHERE cart_id = $1
             ORDER BY product_id ASC
             FOR UPDATE`,
            [cart_id]
        );
        const cartItems = cartItemsResult.rows;

        if (cartItems.length === 0) {
            throw new Error('Cart is empty');
        }

        // ==================================================
        // 5. INITIALISE ORDER VALIDATION VARIABLES
        let total_price = 0;
        const validatedItems = [];

        // For our reservation item system
        let hasPhysicalItems = false;

        // ==================================================
        // 6. VALIDATE PRODUCTS IN THE CART
        for (const item of cartItems) {

            // Retrieve and lock the current product
            const productResult = await client.query(
                // FOR UPDATE is a PostgreSQL instruction that locks the selected database row while your transaction is running.
                // 2 operations interfere with each other because they happen at nearly the same time. FOR UPDATE will prevent that.
                // Imagine 2 customers buying the same product but you only have 1, that's what FOR UPDATE is for.
                `SELECT id, name, price, stock_quantity, product_type,
                        available_from, available_until, reserved_quantity
                 FROM products
                 WHERE id = $1
                 FOR UPDATE`,
                [item.product_id]
            );
            const product = productResult.rows[0];

            if (!product) {
                throw new Error(`Product not found`);
            }

            // Identify physical products for the reservation system
            if (product.product_type === 'physical') {
                hasPhysicalItems = true;
            }
            // CHECKS FOR DIGITAL PRODUCTS: Some of them might be limited-time only.
            // We check available_from and available_until against the current time.
            const now = new Date();
            const timestamp = now.getTime();

            if (
                product.available_from &&
                new Date(product.available_from).getTime() > timestamp
            ) {
                throw new Error(`${product.name} is not available yet.`);
            }

            if (
                product.available_until &&
                new Date(product.available_until).getTime() <= timestamp
            ) {
                throw new Error(`${product.name} is expired`);
            }

            // Check whether the product price has changed
            if (Number(item.unit_price) !== Number(product.price)) {

                await client.query(
                    `DELETE FROM cart_items
                     WHERE cart_id = $1 AND product_id = $2`,
                    [cart_id, item.product_id]
                );

                await client.query('COMMIT');
                transactionOpen = false;

                throw new Error(
                    `PRICE: ${product.name} price has changed. Please add it again.`
                );
            }


            // Check whether enough physical stock is available
            if (
                product.product_type === 'physical' &&
                (
                    Number(product.stock_quantity) -
                    Number(product.reserved_quantity)
                ) < Number(item.quantity)
            ) {

                await client.query(
                    `DELETE FROM cart_items
                     WHERE cart_id = $1 AND product_id = $2`,
                    [cart_id, item.product_id]
                );

                await client.query('COMMIT');
                transactionOpen = false;

                throw new Error(
                    `STOCK: ${product.name} is no longer available in the requested quantity. Please add it again.`
                );
            }


            // Calculate the total using the current database price
            total_price += Number(item.quantity) * Number(product.price);

            // Save validated product information for later steps
            validatedItems.push({
                product_id: item.product_id,
                product_name: product.name,
                quantity: item.quantity,
                price_at_purchase: product.price,
                product_type: product.product_type
            });
        }

        // ==================================================
        // 7. RESERVE STOCK FOR PHYSICAL PRODUCTS

        // This happens AFTER all products have passed validation and BEFORE the order is created.
        for (const item of validatedItems) {

            // Digital products don't need stock reservations
            if (item.product_type === 'physical') {

                const reservationResult = await client.query(
                    `UPDATE products
                     SET reserved_quantity = reserved_quantity + $1
                     WHERE id = $2
                     AND stock_quantity - reserved_quantity >= $1
                     RETURNING id`,
                    [item.quantity, item.product_id]
                );


                // Make sure the reservation was successful
                if (reservationResult.rowCount === 0) {
                    throw new Error(
                        `STOCK: Product ${item.product_name} no longer has enough available stock.`
                    );
                }
            }
        }

        // ==================================================
        // 8. CREATE THE PENDING ORDER

        const orderResult = await client.query(
            `INSERT INTO orders (user_id, total_price, status, cart_id, reservation_expires_at)
            VALUES ($1, $2, 'pending', $3,
                CASE
                    WHEN $4 = TRUE
                    THEN NOW() + INTERVAL '30 minutes'
                    ELSE NULL
                END
            )
            RETURNING *`,
            [user_id, total_price, cart_id, hasPhysicalItems]
        );
        const order = orderResult.rows[0];

        // ==================================================
        // 9. INSERT PURCHASED PRODUCTS INTO ORDER_ITEMS
        const orderItems = [];

        for (const item of validatedItems) {

            const result = await client.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price_at_purchase)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
                [
                    order.id,
                    item.product_id,
                    item.quantity,
                    item.price_at_purchase
                ]
            );
            orderItems.push(result.rows[0]);
        }

        // ==================================================
        // 10. CREATE STRIPE PAYMENTINTENT

        stripeIntent = await stripeInstance.paymentIntents.create({
            amount: Math.round(total_price * 100),
            currency: 'eur',
            metadata: {
                order_id: String(order.id),
                user_id: String(user_id)
            }
        });

        // ==================================================
        // 11. SAVE STRIPE PAYMENTINTENT REFERENCE

        await client.query(
            `UPDATE orders
             SET payment_reference = $1
             WHERE id = $2`,
            [stripeIntent.id, order.id]
        );

        // ==================================================
        // 12. COMMIT DATABASE TRANSACTION

        await client.query('COMMIT');
        transactionOpen = false;


        // Return order information and Stripe client secret
        return {
            order,
            items: orderItems,
            client_secret: stripeIntent.client_secret
        };


    } catch (error) {

        // Roll back database changes if the transaction is still open
        if (transactionOpen) {
            await client.query('ROLLBACK');
            transactionOpen = false;
        }


        // Cancel the Stripe PaymentIntent if the database operation failed
        if (stripeIntent) {

            try {
                await stripeInstance.paymentIntents.cancel(stripeIntent.id);

            } catch (cancelError) {

                console.error(
                    'Failed to cancel Stripe PaymentIntent:',
                    cancelError.message
                );
            }
        }

        console.error('Checkout error:', error.message);
        throw error;


    } finally {

        // Always release the database connection
        client.release();
    }
};


module.exports = {
    createOrderFromCart
};

