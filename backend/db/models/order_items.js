const { pool } = require('../index');

//HELPER FUNCTIONS FOR ORDER_ITEMS
const getItemsOrder = async () => {
    const result = await pool.query(
        `SELECT * FROM order_items`
    );
    return result.rows
};

const getItemById = async (order_id, product_id) => {
    const result = await pool.query(
        `SELECT * FROM order_items
        WHERE order_id = $1 AND product_id = $2`,
        [order_id, product_id]
    );
    return result.rows[0];
};

const addItemToOrder = async (order_id, product_id, quantity) => {
    try {
      // 1. Get product price
      const productResult = await pool.query(
        `SELECT price FROM products WHERE id = $1`,
        [product_id]
      );
  
      if (!productResult.rows.length) {
        throw new Error("Product not found");
      }
  
      const price_at_purchase = productResult.rows[0].price;
  
      // 2. Insert into order_items
      const result = await pool.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [order_id, product_id, quantity, price_at_purchase]
      );
  
      return result.rows[0];
  
    } catch (error) {
      console.log(`Error creating an item inside the order:`, error);
      throw error;
    }
  };

const updateItemOrder = async (quantity, order_id, product_id) => {
    try {
        if (quantity <= 0) {
            const deleteResult = await pool.query(
                `DELETE FROM order_items 
                WHERE order_id = $1 AND product_id = $2
                RETURNING *`,
                [order_id, product_id]
            );
        return deleteResult.rows[0];
        } else {
            const result = await pool.query(
                `UPDATE order_items 
                SET quantity = $1
                WHERE order_id = $2 AND product_id = $3
                RETURNING *`,
                [quantity, order_id, product_id]
            );
          return result.rows[0];
        };

    } catch (error) {
        console.log(`Error deleting an order:`, error);
        throw error;
    }
};

const deleteItemOrder = async (order_id, product_id) => {
    try {
            const result = await pool.query(
                `DELETE FROM order_items
                WHERE order_id = $1 AND product_id = $2
                RETURNING *`,
                [order_id, product_id]
            );
            return result.rows[0];
        } catch (error) {
            console.log(`Error deleting an order:`, error);
            throw error;
        }
};


module.exports = {
    getItemsOrder,
    getItemById,
    addItemToOrder,
    updateItemOrder,
    deleteItemOrder
};