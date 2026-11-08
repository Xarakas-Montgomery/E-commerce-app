const { Pool } = require('pg');

const pool = new Pool({
  user: 'marco',
  host: 'localhost',
  database: 'ecommerce_db',
  password: '69Marco69',
  port: 5432,
});

module.exports = { pool };