const express = require('express');
const router = express.Router();
const passport = require('passport');
const bcrypt = require('bcrypt');

const db = require('../db/models/users');
const { ensureAuthenticated } = require('../config/auth');

//ROUTES FOR USERS
//GETTING ALL USERS

//I will comment it for now otherwise every logged-in user can see all users.

/*router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const users = await db.getUsers();
    console.log(users);
    res.status(200).json(users);
  } catch (error) {
    console.error(`Error fetching users: ${error}`);
    res.status(500).json({ message: 'Server error!'})
  }
});*/

// GET CURRENT USER
router.get('/me', ensureAuthenticated, (req, res) => {
  const { password, ...safeUser } = req.user;
  res.json(safeUser);
});

//GET SINGLE USER
router.get('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid ID' });
      }

    const user = await db.getUserById(id);

    // 1. Check if user exists
    if (!user) {
      return res.status(404).json({ message: 'User not found!' });
    }

    // 2. Check ownership (security)
    if (req.user.id !== id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // 3. Return user
    const { password, ...safeUser } = user;
    res.status(200).json(safeUser);

  } catch (error) {
    console.error(`Error fetching user: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

//REGISTERING NEW USERS
//Registering with username, e-mail, password, firstname and lastname TOGETHER
/*router.post('/register', async (req, res) => {

  try {
    const { name, name_last, e_mail, password, username } = req.body;
    const getEmail = await db.getUserByEmail(e_mail);

    if (!getEmail) {
      //const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await db.createUser(name, name_last, e_mail, password, username);
      res.status(201).send(newUser);
    } else {
      res.status(409).json({ message: 'Email used already or incorrect.' })
    }

  } catch (error) {
    console.error(`Creation failed: ${error}`);
    res.status(400).json({ message: 'Request failed!' })
  }
});*/

// REGISTERING NEW USERS
router.post('/register', async (req, res) => {
  try {
    const { e_mail, password, username } = req.body;

    // Check that all required fields are provided
    if (!e_mail || !password || !username) {
      return res.status(400).json({ message: 'Please provide an email, username and password.' });
    }

    // Check if the email & is already registered
    const getEmail = await db.getUserByEmail(e_mail);
    const getUsername = await db.getUsername(username);

    if (getEmail || getUsername) {
      return res.status(409).json({ message: 'Email or username already used or incorrect.' });
    } 

      const newUser = await db.createUser(e_mail, password, username);
      return res.status(201).send(newUser);
      
  } catch (error) {
    console.error(`Creation failed: ${error}`);

    if (error.code === '23505') {
        return res.status(409).json({
            message: 'Email or username already in use.'
        });
    }

    return res.status(500).json({
        message: 'Request failed!'
    });
  }
});

//LOGIN ROUTE
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      return res.status(401).json({ message: info.message });
    }

    req.logIn(user, (err) => {
      if (err) return next(err);
      const { password, ...safeUser } = req.user;
      return res.json({
        message: 'Login successful',
        user: safeUser,
      });
    });
  })(req, res, next);
});

// LOGOUT
router.post('/logout', (req, res) => {
  req.logout(() => {
    res.json({ message: 'Logged out' });
  });
});

//UPDATING USERS
router.put('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }
    const {e_mail, password, username } = req.body;

    const user = await db.getUserById(id);

    // 1. Check if user exists
    if (!user) {
      return res.status(404).json({ message: 'User not found!' });
    }

    // 2. Ownership check
    if (req.user.id !== id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // 3. Update user
    const updatedUser = await db.updateUser(id, e_mail, password, username);

    res.status(200).json(updatedUser);

  } catch (error) {
    console.error(`Update failed: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

//DELETING USERS
router.delete('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const user = await db.getUserById(id);

    // 1. Check if user exists
    if (!user) {
      return res.status(404).json({ message: 'User not found!' });
    }

    // 2. Ownership check
    if (req.user.id !== id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // 3. Delete user
    await db.deleteUser(id);
    res.status(200).json({message: 'User deleted.'});

  } catch (error) {
    console.error(`Delete failed: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

module.exports = router;