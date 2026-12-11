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


// GET ALL PRODUCTS AVAILABLE IN THE MARKETPLACE
//NOTE THE SYNTAX!!
const getProducts = async (category) => {
  // Show only products that are currently within their availability period.
  // If available_from is NULL, the product is available immediately.
  // If available_until is NULL, the product has no expiry date.
  let query = `
    SELECT *
    FROM products
    WHERE
      (available_from IS NULL OR available_from <= NOW())
      AND
      (available_until IS NULL OR available_until > NOW())
      AND
      (
        (product_type = 'physical' AND stock_quantity - reserved_quantity > 0)
        OR
        (product_type = 'digital' AND stock_quantity IS NULL)
      )
  `;

  const values = [];

  // If a category is provided, filter the results by category too.
  if (category) {
    values.push(category);
    query += ` AND category = $1`;
  }

  // Newest products appear first.
  query += ` ORDER BY id DESC`;

  const result = await pool.query(query, values);
  return result.rows;
};


// GET PRODUCTS BELONGING TO A SPECIFIC SELLER
const getMyListings = async (seller_id) => {
  const result = await pool.query(
    `SELECT * FROM products
     WHERE seller_id = $1
     ORDER BY id DESC`,
    [seller_id]
  );
  return result.rows;
};

// CREATE A NEW PRODUCT
const createProduct = async (
  name,
  price,
  stock_quantity,
  description,
  category,
  image_url,
  seller_id,
  product_type,
  available_from,
  available_until
) => {
  try {
    const result = await pool.query(
      `INSERT INTO products (
        name, price, stock_quantity, description, category,
        image_url, seller_id, product_type, available_from, available_until
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        name, 
        price, 
        stock_quantity, 
        description, 
        category,
        image_url, 
        seller_id, 
        product_type, 
        available_from, 
        available_until
      ]
    );
    return result.rows[0];
  } catch (err) {
    console.log('Error creating product:', err);
    throw err;
  }
};

// UPDATE AN EXISTING PRODUCT
const updateProduct = async (
  id,
  name,
  price,
  stock_quantity,
  description,
  category,
  image_url,
  product_type,
  available_from,
  available_until
) => {
  const result = await pool.query(
    `UPDATE products
     SET name = $1,
         price = $2,
         stock_quantity = $3,
         description = $4,
         category = $5,
         image_url = $6,
         product_type = $7,
         available_from = $8,
         available_until = $9
     WHERE id = $10
     RETURNING *`,
    [
      name,
      price,
      stock_quantity,
      description,
      category,
      image_url,
      product_type,
      available_from,
      available_until,
      id
    ]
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
    getMyListings,
    createProduct,
    updateProduct,
    deleteProduct
  };