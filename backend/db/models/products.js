const { pool } = require('../index');

//HELPER FUNCTIONS FOR 'PRODUCTS'
const getProductById = async (id) => {
  const productId = await pool.query(
    `SELECT * FROM products
    WHERE id = $1`,
    [id]
  );
  if (productId.rows.length) {
    return productId.rows[0]
  } else {
    return null
  }
};

const getProducts = async (category) => {
  if (category) {
    const product = await pool.query(
      `SELECT * FROM products WHERE category = $1`,
      [category]
    );
    return product.rows;
  } else {
    const product = await pool.query(
      `SELECT * FROM products`
    );
    return product.rows;
  }
};

const createProduct = async (name, price, stock_quantity, description, category) => {
  try {
    const result = await pool.query(
      `INSERT INTO products (name, price, stock_quantity, description, category)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
      [name, price, stock_quantity, description, category]
    );
    return result.rows[0];
  } catch (err) {
    console.log(`Error creating product:`, err);
    throw err;
  }
};

const updateProduct = async (id, name, price, stock_quantity, description, category) => {
  const result = await pool.query (
    `UPDATE products
    SET name = $1, price = $2, stock_quantity = $3, description = $4, category = $5
    WHERE id = $6
    RETURNING *`,
    [name, price, stock_quantity, description, category, id]
  );
  return result.rows[0];
};

const deleteProduct = async (id) => {
  const result = await pool.query(
    `DELETE FROM products
    WHERE id = $1
    RETURNING *`,
    [id],
  );
  return result.rows[0];
};

module.exports = {
    getProductById,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct
  };