
const { pool } = require('../index');
const stripeInstance = require('../../config/stripe');

const processSuccessfulPayment = async (orderId) => {
    const client = await pool.connect();

    let transactionOpen = false;

    try {
        await client.query('BEGIN');
        transactionOpen = true;

        //Retrieve and lock the order associated with the successful payment.
        const result = await client.query(
            'SELECT * FROM orders WHERE id = $1 FOR UPDATE',
            [orderId]
        );

        if (!result.rows[0]) {
            throw new Error('Order not found');
        }

        if (result.rows[0].status !== 'pending') {
            await client.query('ROLLBACK');
            transactionOpen = false;
            return;
        }

        const order = result.rows[0];

        // Check whether the order exists.
        if (!order) {
            throw new Error('Order not found.');
        }

        //Update the order status to 'paid' after successful payment confirmation.
        await client.query(
            `UPDATE orders
             SET status = 'paid'
             WHERE id = $1`,
            [orderId]
        );

        //STOCK DEDUCTION
        //Accessing order_items table to view list of orders with a specific id.
        const stock = await client.query(
            `SELECT * FROM order_items
             WHERE order_id = $1`,
            [orderId]
        );

        //For every item in order_items, deduct the quantity selected.
        for (const item of stock.rows) {

            const stockType = await client.query(
                `SELECT product_type
                 FROM products
                 WHERE id = $1
                 FOR UPDATE`,
                [item.product_id]
            );

            if (stockType.rows.length === 0) {
                throw new Error('Product not found or not in stock.');
            }

            //Physical products will have a valid stock quantity, Digital products won't need a stock quantity.
            //SO if the products are physical, the quantity will be updated unlike digital products.
            if (stockType.rows[0].product_type === 'physical') {
                const stockResult = await client.query(
                    `UPDATE products
                     SET
                         stock_quantity = stock_quantity - $1,
                         reserved_quantity = reserved_quantity - $1
                     WHERE id = $2
                     AND stock_quantity >= $1
                     AND reserved_quantity >= $1`,
                    [
                        item.quantity,
                        item.product_id
                    ]
                );

                if (stockResult.rowCount === 0) {
                    throw new Error('Item out-of-stock!');
                }
            }
        }

        //Clearing user's cart
        await client.query(
            `DELETE FROM cart_items
             WHERE cart_id = $1`,
            [order.cart_id]
        );

        await client.query('COMMIT');
        transactionOpen = false;

    } catch (error) {
        if (transactionOpen) {
            await client.query('ROLLBACK');
            transactionOpen = false;
        }

        console.error('Checkout error:', error.message);
        throw error;

    } finally {
        client.release();
    }
};


//RELEASE EXPIRED PRODUCT RESERVATIONS
const releaseExpiredReservation = async (orderId) => {
    const client = await pool.connect();

    let transactionOpen = false;

    try {
        //Start a database transaction to ensure all changes happen together.
        await client.query('BEGIN');
        transactionOpen = true;

        //1. Retrieve and lock the order to prevent simultaneous modifications.
        const orderResult = await client.query(
            `SELECT *
             FROM orders
             WHERE id = $1
             FOR UPDATE`,
            [orderId]
        );

        const order = orderResult.rows[0];

        //Check whether the requested order exists.
        if (!order) {
            throw new Error('Order not found.');
        }

        //2. Only pending orders can have their reservations released.
        //Paid or already cancelled orders must remain unchanged.
        if (order.status !== 'pending') {
            await client.query('ROLLBACK');
            transactionOpen = false;
            return;
        }

        //3. Check whether the reservation expiry time has passed.
        //If the expiry is NULL or still in the future, do not release the reservation.
        if (
            !order.reservation_expires_at ||
            new Date(order.reservation_expires_at).getTime() > Date.now()
        ) {
            await client.query('ROLLBACK');
            transactionOpen = false;
            return;
        }

        //4. Retrieve all products associated with this order.
        //JOIN allows us to access product names and product types.
        const orderItems = await client.query(
            `SELECT
                 order_items.product_id,
                 order_items.quantity,
                 products.name,
                 products.product_type
             FROM order_items
             JOIN products
                 ON order_items.product_id = products.id
             WHERE order_items.order_id = $1`,
            [orderId]
        );

        //5. Retrieve the Stripe PaymentIntent associated with this order.
        if (!order.payment_reference) {
            throw new Error('Payment reference not found.');
        }

        const paymentIntent = await stripeInstance.paymentIntents.retrieve(
            order.payment_reference
        );

        //If payment has already succeeded, do not release the reservation.
        //The successful-payment webhook must process the order instead.
        if (paymentIntent.status === 'succeeded') {
            await client.query('ROLLBACK');
            transactionOpen = false;
            return;
        }

        //6. Cancel the Stripe PaymentIntent before releasing the stock.
        //If it has already been cancelled, we can continue safely.
        if (paymentIntent.status !== 'canceled') {
            await stripeInstance.paymentIntents.cancel(
                order.payment_reference
            );
        }

        //7. Release the reserved quantities for physical products.
        for (const item of orderItems.rows) {

            //Only physical products have reserved stock.
            if (item.product_type === 'physical') {

                const release = await client.query(
                    `UPDATE products
                     SET reserved_quantity = reserved_quantity - $1
                     WHERE id = $2
                     AND product_type = 'physical'
                     AND reserved_quantity >= $1`,
                    [
                        item.quantity,
                        item.product_id
                    ]
                );

                //Make sure the reservation was successfully released.
                if (release.rowCount === 0) {
                    throw new Error(
                        `Could not release reservation for ${item.name}.`
                    );
                }
            }
        }

        //8. Update the order status to cancelled after releasing its reservations.
        await client.query(
            `UPDATE orders
             SET status = 'cancelled'
             WHERE id = $1
             AND status = 'pending'`,
            [orderId]
        );

        //9. Commit all database changes.
        await client.query('COMMIT');
        transactionOpen = false;

    } catch (error) {
        //Undo database changes if an error occurs before the transaction commits.
        if (transactionOpen) {
            await client.query('ROLLBACK');
            transactionOpen = false;
        }

        console.error('Reservation release error:', error.message);
        throw error;

    } finally {
        //Release the database connection back to the connection pool.
        client.release();
    }
};


module.exports = {
    processSuccessfulPayment,
    releaseExpiredReservation
};