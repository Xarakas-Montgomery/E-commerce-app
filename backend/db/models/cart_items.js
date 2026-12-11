const { pool } = require('../index');

//HELPER FUNCTIONS FOR cart_items
const addCartItem = async (cart_id, product_id, quantity) => {
    try {
    //GET REAL PRICE FROM PRODUCTS TABLE (BACKEND CONTROLS PRICE)
        const productResult = await pool.query(
            `SELECT price FROM products WHERE id = $1`,
            [product_id]
        );
    if (!productResult.rows.length) {
        throw new Error("Product not found");
    }
    const unit_price = productResult.rows[0].price;

    //CHECK IF ITEM ALREADY EXISTS IN CART
    const existingItem = await pool.query(
        `SELECT * FROM cart_items 
        WHERE cart_id = $1 AND product_id = $2`,
        [cart_id, product_id]
    );
    if (existingItem.rows.length) {
    //IF EXISTS INCREASE QUANTITY
    const updated = await pool.query(
        `UPDATE cart_items 
        SET quantity = quantity + $1
        WHERE cart_id = $2 AND product_id = $3
        RETURNING *`,
        [quantity, cart_id, product_id]
    );
    return updated.rows[0];
    }

   const result = await pool.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity, unit_price)
        VALUES ($1, $2, $3, $4)
        RETURNING *`, 
        [cart_id, product_id, quantity, unit_price]
    );
       return result.rows[0];
    } catch (error) {
        console.error("Error adding item to cart:", error);
        throw error;
    }
};

const getCartItem = async (cart_id, product_id) => {
    const result = await pool.query(
        `SELECT * FROM cart_items 
         WHERE cart_id = $1 AND product_id = $2`,
        [cart_id, product_id]
    );

    return result.rows[0];
};

const getAllCartItems = async () => {
    const result = await pool.query(
      `SELECT * FROM cart_items ORDER BY cart_id ASC`
    );
    return result.rows;
  };

const getCartItems = async (cart_id) => {
    const result = await pool.query(
        `SELECT cart_items.cart_id as "Cart number",
        products.name as "Name",
        cart_items.product_id as "Product number",
        cart_items.quantity as "Qty.",
        cart_items.unit_price as "Price",
        products.image_url
        FROM cart_items
        JOIN products
        ON cart_items.product_id = products.id
        WHERE cart_id = $1;`,
        [cart_id]
    );

    return result.rows;
}

const updateCartItem = async (cart_id, product_id, quantity) => {
//IF QUANTITY IS 0 OR LESS => REMOVE ITEM
    if (quantity <= 0) {
        const deleteResult = await pool.query(
            `DELETE FROM cart_items 
            WHERE cart_id = $1 AND product_id = $2
            RETURNING *`,
            [cart_id, product_id]
        );
    return deleteResult.rows[0];
    } else {
        const result = await pool.query(
            `UPDATE cart_items 
            SET quantity = $1
            WHERE cart_id = $2 AND product_id = $3
            RETURNING *`,
            [quantity, cart_id, product_id]
        );
      return result.rows[0];
    }
};

const removeCartItem = async (cart_id, product_id) => {
    const result = await pool.query(
        `DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2
        RETURNING *`,
        [cart_id, product_id]
      );
      return result.rows[0];
};

module.exports = {
    addCartItem,
    getCartItem,
    getAllCartItems,
    getCartItems,
    removeCartItem,
    updateCartItem
};