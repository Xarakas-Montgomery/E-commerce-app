const { pool } = require('../index');
const bcrypt = require('bcrypt');

//HELPER FUNCTIONS FOR 'USERS'
const getUsers = async () => {
  const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
  return result.rows;
};

const getUserById = async (id) => {
  const result = await pool.query(
    'SELECT * FROM users WHERE id = $1', 
    [id]
  );
  return result.rows[0];
};

const createUser = async (name, name_last, e_mail, password, username) => {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, name_last, e_mail, password, username)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, name_last, e_mail, username`,
      [name, name_last, e_mail, hashedPassword, username]
    );
    return result.rows[0];
  } catch (error) {
      console.log(`Error creating user:`, error);
      throw error;
  }
};

const updateUser = async (id, name, name_last, e_mail, password, username) => {
    let query;
    let values;
  
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
  
      query = `
        UPDATE users 
        SET name=$1, name_last=$2, e_mail=$3, password=$4, username=$5
        WHERE id=$6
        RETURNING id, name, name_last, e_mail, username
      `;
  
      values = [name, name_last, e_mail, hashedPassword, username, id];

    } else {
        
      query = `
        UPDATE users 
        SET name=$1, name_last=$2, e_mail=$3, username=$4
        WHERE id=$5
        RETURNING id, name, name_last, e_mail, username
      `;
  
      values = [name, name_last, e_mail, username, id];
    }
  
    const result = await pool.query(query, values);
    return result.rows[0];
  };

const deleteUser = async (id) => {
  const result = await pool.query(
    `DELETE FROM users WHERE id = $1
    RETURNING *`,
    [id]
  );
  return result.rows[0];
};

const getUserByEmail = async (email) => {
  const userEmail = await pool.query(
    `SELECT * FROM users
    WHERE e_mail = $1`,
    [email]
  );
  if (userEmail.rows.length) {
    return userEmail.rows[0];
  } else {
    return null;
  }
};

const getUsername = async (username) => {
  const nickname = await pool.query(
    `SELECT * FROM users
    WHERE username = $1`,
    [username]
  );
  if (nickname.rows.length) {
    return nickname.rows[0];
  } else {
    return null
  }
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getUserByEmail,
    getUsername
  };