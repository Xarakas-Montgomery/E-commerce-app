const { pool } = require('../index');
const bcrypt = require('bcrypt');

//HELPER FUNCTIONS FOR 'USERS'
const getUsers = async () => {
  const result = await pool.query('SELECT * FROM users ORDER BY id ASC');
  return result.rows;
};

const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT id, username, e_mail FROM users WHERE id = $1`, 
    [id]
  );
  return result.rows[0];
};

const createUser = async (e_mail, password, username) => {
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (e_mail, password, username)
      VALUES ($1, $2, $3)
      RETURNING id, e_mail, username`,
      [e_mail, hashedPassword, username]
    );
    return result.rows[0];
  } catch (error) {
      console.log(`Error creating user:`, error);
      throw error;
  }
};

const updateUser = async (id, e_mail, password, username) => {
    let query;
    let values;
  
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
  
      query = `
        UPDATE users 
        SET e_mail=$1, password=$2, username=$3
        WHERE id=$4
        RETURNING id, e_mail, username
      `;
  
      values = [e_mail, hashedPassword, username, id];

    } else {
        
      query = `
        UPDATE users 
        SET e_mail=$1, username=$2
        WHERE id=$3
        RETURNING id, e_mail, username
      `;
  
      values = [e_mail, username, id];
    }
  
    const result = await pool.query(query, values);
    return result.rows[0];
  };

const deleteUser = async (id) => {
  const result = await pool.query(
    `DELETE FROM users WHERE id = $1
    RETURNING id`,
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

const getGitHubUser = async (github_id) => {
  const ghUser = await pool.query(
    `SELECT id, github_id, e_mail, username FROM users
    WHERE github_id = $1`,
    [github_id]
  );

  if (ghUser.rows.length) {
    return ghUser.rows[0];
  } else {
    return null
  }
};

const createGitHubUser = async (github_id, e_mail, username) => {
  try {
    const ghUser = await pool.query(
      `INSERT INTO users (github_id, e_mail, username)
      VALUES ($1, $2, $3)
      RETURNING id,github_id, e_mail, username`,
      [github_id, e_mail, username]
    );
    return ghUser.rows[0];
  } catch (error) {
      console.log(`Error creating user:`, error);
      throw error;
  }
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    getUserByEmail,
    getUsername,
    getGitHubUser,
    createGitHubUser
  };