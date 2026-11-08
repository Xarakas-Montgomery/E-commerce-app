const pool = require('../index');

// OLD VERSION 
/*const createOrderFromCart = async (cart_id, user_id) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Get cart + lock it
    const cartResult = await client.query(
      `SELECT * FROM carts WHERE id = $1 FOR UPDATE`,
      [cart_id]
    );

    const cart = cartResult.rows[0];

    if (!cart) {
      throw new Error('Cart not found');
    }

    // Ownership check INSIDE service
    if (cart.user_id !== user_id) {
      throw new Error('Forbidden');
    }

    // 2. Get cart items + lock them
    const cartItemsResult = await client.query(
      `SELECT * FROM cart_items WHERE cart_id = $1 FOR UPDATE`,
      [cart_id]
    );

    const cartItems = cartItemsResult.rows;

    if (!cartItems.length) {
      throw new Error('Cart is empty');
    }

    let total_price = 0;
    const validatedItems = [];

    // 3. Validate products + calculate price from DB
    for (const item of cartItems) {
      const productResult = await client.query(
        `SELECT id, price FROM products WHERE id = $1`,
        [item.product_id]
      );

      const product = productResult.rows[0];

      if (!product) {
        throw new Error(`Product ${item.product_id} not found`);
      }

      // Check whether the product price has changed
      if (Number(item.unit_price) !== Number(product.price)) {
        throw new Error(
          `PRICE_CHANGED: Product ${product.id} price has changed.`
        );
      }
      const price = product.price;
      total_price += item.quantity * price;

      validatedItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: price,
      });
    }

    // 4. Create order
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_price, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [user_id, total_price]
    );

    const order = orderResult.rows[0];
    const order_id = order.id;

    // 5. Insert order_items
    const orderItems = [];

    for (const item of validatedItems) {
      const result = await client.query(
        `INSERT INTO order_items
         (order_id, product_id, quantity, price_at_purchase)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          order_id,
          item.product_id,
          item.quantity,
          item.price_at_purchase,
        ]
      );

      orderItems.push(result.rows[0]);
    }

    // 6. Clear cart
    await client.query(
      `DELETE FROM cart_items WHERE cart_id = $1`,
      [cart_id]
    );

    // (optional) mark cart as checked out
    await client.query(
      `UPDATE carts SET status = 'checked_out' WHERE id = $1`,
      [cart_id]
    );

    await client.query('COMMIT');

    // 7. Return full result
    return {
      order,
      items: orderItems,
    };

  } catch (error) {
      console.error(`Checkout failed: ${error}`);

    if (error.message === 'Forbidden') {
      return res.status(403).json({
        message: "Forbidden: You don't have permission to perform this action."
      });
    }

    if (error.message.startsWith('PRICE_CHANGED:')) {
      return res.status(409).json({
        message: 'A product price has changed. Please review your cart.',
        details: error.message
      });
    }

    res.status(500).json({
      message: 'Server error!'
    });
  }
}; */

const createOrderFromCart = async (cart_id, user_id) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Get cart + lock it
    const cartResult = await client.query(
      `SELECT * FROM carts WHERE id = $1 FOR UPDATE`,
      [cart_id]
    );

    const cart = cartResult.rows[0];

    if (!cart) {
      throw new Error('Cart not found');
    }

    // 2. Check cart ownership
    if (cart.user_id !== user_id) {
      throw new Error('Forbidden');
    }

    // 3. Get cart items + lock them
    const cartItemsResult = await client.query(
      `SELECT * FROM cart_items
      WHERE cart_id = $1
      ORDER BY product_id ASC
      FOR UPDATE`,
      [cart_id]
    );

    const cartItems = cartItemsResult.rows;

    if (!cartItems.length) {
      throw new Error('Cart is empty');
    }

    let total_price = 0;
    const validatedItems = [];

    // 4. Validate products and check their prices
    for (const item of cartItems) {
      const productResult = await client.query(
        `SELECT id, price, stock_quantity
        FROM products
        WHERE id = $1
        FOR UPDATE`, //FOR UPDATE locks that product's database row until the transaction finishes.
        [item.product_id]
      );

      const product = productResult.rows[0];

      if (!product) {
        throw new Error(`Product ${item.product_id} not found`);
      }

      // Stop checkout if the product price has changed
      if (Number(item.unit_price) !== Number(product.price)) {

        // Remove only the affected product
        await client.query(
          `DELETE FROM cart_items
          WHERE cart_id = $1 AND product_id = $2`,
          [cart_id, item.product_id]
        );

        // Commit the deletion
        await client.query('COMMIT');

        throw new Error(
          `PRICE: Product ${product.id} price has changed. Please add it again.`
        );
      }

      // Stop checkout if there isn't enough stock
      if (Number(product.stock_quantity) < Number(item.quantity)) {

        // Remove only the affected product
        await client.query(
          `DELETE FROM cart_items
          WHERE cart_id = $1 AND product_id = $2`,
          [cart_id, item.product_id]
        );

        // Commit the deletion
        await client.query('COMMIT');

        throw new Error(
          `STOCK: Product ${product.id} is no longer available in the requested quantity. Please add it again.`
        );
      }

      const price = product.price;
      total_price += item.quantity * price;

      validatedItems.push({
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: price,
      });
    }

    // Deduct purchased quantities from stock
    for (const item of validatedItems) {
      await client.query(
        `UPDATE products
        SET stock_quantity = stock_quantity - $1
        WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    // 5. Create order
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_price, status)
       VALUES ($1, $2, 'pending')
       RETURNING *`,
      [user_id, total_price]
    );

    const order = orderResult.rows[0];
    const order_id = order.id;

    // 6. Insert order items
    const orderItems = [];

    for (const item of validatedItems) {
      const result = await client.query(
        `INSERT INTO order_items
         (order_id, product_id, quantity, price_at_purchase)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          order_id,
          item.product_id,
          item.quantity,
          item.price_at_purchase,
        ]
      );

      orderItems.push(result.rows[0]);
    }

    // 7. Clear cart after successful order creation
    await client.query(
      `DELETE FROM cart_items WHERE cart_id = $1`,
      [cart_id]
    );

    await client.query(
      `UPDATE carts SET status = 'checked_out' WHERE id = $1`,
      [cart_id]
    );

    // 8. Commit transaction
    await client.query('COMMIT');

    return {
      order,
      items: orderItems,
    };

  } catch (error) {

    if (
      error.message.startsWith('PRICE:') ||
      error.message.startsWith('STOCK:')
    ) {
      throw error;
    }

    await client.query('ROLLBACK');
    console.error('Checkout error:', error.message);
    throw error;

  } finally {
    client.release();
  }
};

module.exports = {
  createOrderFromCart,
};