const express = require('express');
const router = express.Router();
const passport = require('passport');
const { ensureAuthenticated } = require('../config/auth');

const db = require('../db/models/users');

//AUTH ROUTES (GitHub, Facebook, Google etc...)
//GITHUB
//REDIRECT USER TO GITHUB FOR AUTHENTICATION AND REQUEST EMAIL ACCESS
router.get('/github',
   passport.authenticate("github", {
    scope: ['user:email']
}));

// GITHUB CALLBACK
// HANDLE GITHUB'S RESPONSE AFTER AUTHENTICATION
router.get('/github/callback',
  (req, res, next) => {
    console.log('GITHUB CALLBACK REACHED!');
    next();
  },
  passport.authenticate("github", {
    failureRedirect: 'http://localhost:3001/login',
    successRedirect: 'http://localhost:3001/'
  }));

// CHECK IF USER IS AUTHENTICATED BEFORE ACCESSING ACCOUNT  
router.get('/account', ensureAuthenticated, (req, res) => {

   // RETURN AUTHENTICATED USER INFORMATION
  res.status(200).json({ 
    id: req.user.id,
    e_mail: req.user.e_mail,
    username: req.user.username
   });
});

module.exports = router;