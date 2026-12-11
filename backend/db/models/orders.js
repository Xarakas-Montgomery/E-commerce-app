const { pool } = require('../index');

//HELPER FUNCTIONS FOR ORDERS
const getOrders = async (user_id) => {
    const result = await pool.query(
        `SELECT orders.id as "Order ID",
            orders.status,
            orders.total_price,
            orders.created_at as "Date",
            products.name,
            products.id as "Product ID",
            products.image_url,
            order_items.quantity,
            order_items.price_at_purchase
            FROM orders
            LEFT JOIN order_items
            ON orders.id = order_items.order_id
            LEFT JOIN products
            ON products.id = order_items.product_id
            WHERE orders.user_id = $1
            ORDER BY "Date" DESC`,
        [user_id]
    );
    return result.rows;
};

const getOrder = async (id) => {
    const result = await pool.query(`
        SELECT orders.user_id,
            orders.id as "Order ID",
            orders.status,
            orders.total_price,
            orders.created_at as "Date",
            products.name,
            products.id as "Product ID",
            products.image_url,
            order_items.quantity,
            order_items.price_at_purchase
            FROM orders
            LEFT JOIN order_items
            ON orders.id = order_items.order_id
            LEFT JOIN products
            ON products.id = order_items.product_id
            WHERE orders.id = $1`,
        [id]
    );
    if (result.rows.length) {
        return result.rows
    } else {
        return null;
    }
};

const createOrder = async (total_price, user_id,  cart_id ) => {
    try {
        const result = await pool.query(
            `INSERT INTO orders (total_price, user_id, cart_id)
            Values ( $1, $2, $3)
            RETURNING *`,
            [total_price, user_id, cart_id]
        );
        return result.rows[0];
    } catch (error) {
        console.log(`Error creating a new order:`, error);
        throw error;
    }
};

const updateOrder = async (id, total_price, user_id) => {
    try {
        const result = await pool.query(
            `UPDATE orders
            SET total_price = $1, user_id = $2
            WHERE id = $3
            RETURNING *`,
            [total_price, user_id, id]
        );
        return result.rows[0];
    } catch (error) {
        console.log(`Error modifying an order:`, error);
        throw error;
    }
};

const updateStatus = async (id, status) => {
    try {
        const result = await pool.query(
            `UPDATE orders
            SET status = $1
            WHERE id = $2
            RETURNING *`,
            [status, id]
        );
        return result.rows[0]
    } catch (error) {
        console.log(`Error modifying the status of an order:`, error);
        throw error;
    }
};

const deleteOrder = async (id) => {
    try {
        const result = await pool.query(
            `DELETE FROM orders
            WHERE id = $1
            RETURNING *`,
            [id]
        );
        return result.rows[0];
    } catch (error) {
        console.log(`Error deleting an order:`, error);
        throw error;
    }
};

module.exports = {
    getOrder,
    getOrders,
    createOrder,
    updateOrder,
    updateStatus,
    deleteOrder
};