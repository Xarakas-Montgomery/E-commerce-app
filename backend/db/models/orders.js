const { pool } = require('../index');

//HELPER FUNCTIONS FOR ORDERS
const getOrders = async (user_id) => {
    const result = await pool.query(
        `SELECT * FROM orders 
        WHERE user_id = $1 
        ORDER BY id ASC`,
        [user_id]
    );
    return result.rows;
};

const getOrder = async (id) => {
    const result = await pool.query(`
        SELECT * FROM orders WHERE id = $1`,
        [id]
    );
    if (result.rows.length) {
        return result.rows[0]
    } else {
        return null;
    }
};

const createOrder = async (total_price, user_id ) => {
    try {
        const result = await pool.query(
            `INSERT INTO orders (total_price, user_id)
            Values ( $1, $2)
            RETURNING *`,
            [total_price, user_id]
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