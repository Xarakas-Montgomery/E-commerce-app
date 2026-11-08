const { pool } = require('../index');

//HELPER FUNCTIONS FOR CARTS 
const getCarts = async () => {
    const result = await pool.query('SELECT * FROM carts ORDER BY id ASC');
    return result.rows;
  };
  
const getCartById = async (id) => {
  const result = await pool.query(
      'SELECT * FROM carts WHERE id = $1', 
      [id]
    );
    if (result.rows.length) {
      return result.rows[0]
    } else {
      return null
  }
};

const getCartsByUser = async (user_id) => {
  const result = await pool.query(
    `SELECT * FROM carts
     WHERE user_id = $1
     ORDER BY id ASC`,
    [user_id]
  );

  return result.rows;
};
  
const createCart = async (user_id) => {
  try {
      const result = await pool.query(
        `INSERT INTO carts (user_id)
        VALUES ($1)
        RETURNING *`,
        [user_id]
      );
      return result.rows[0];
  } catch (error) {
        console.log(`Error creating a new cart:`, error);
        throw error;
  }
};
  
const updateCart = async (id, user_id) => {
  const result = await pool.query(
      `UPDATE carts 
      SET user_id = $1
      WHERE id = $2
      RETURNING *`,
      [user_id, id]
  );
    return result.rows[0];
};
  
const deleteCart = async (id) => {
  const result = await pool.query(
      `DELETE FROM carts WHERE id = $1
      RETURNING *`,
      [id]
  );
    return result.rows[0];
};

module.exports = {
  getCarts,
  getCartById,
  getCartsByUser,
  createCart,
  updateCart,
  deleteCart
};