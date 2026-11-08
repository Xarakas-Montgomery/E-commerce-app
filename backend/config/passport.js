const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const userModel = require('../db/models/users');

//PASSPORT STRATEGY
module.exports = function initializePassport(passport) {
  // STRATEGY
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await userModel.getUsername(username);

        if (!user) return done(null, false, { message: 'User not found' });

        const matchPassword = await bcrypt.compare(password, user.password);

        if (!matchPassword)
          return done(null, false, { message: 'Incorrect password' });

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  // SERIALIZE USER (store in session)
  passport.serializeUser((user, done) => {
    done(null, user.id); // store only user ID
  });

  // DESERIALIZE USER (retrieve from DB using ID)
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await userModel.getUserById(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
};