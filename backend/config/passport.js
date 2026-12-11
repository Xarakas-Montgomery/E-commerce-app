//PASSPORT STRATEGY
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const userModel = require('../db/models/users');
const GitHubStrategy = require('passport-github2').Strategy;

// PASSPORT STRATEGY
module.exports = function initializePassport(passport) {

  // STRATEGY
  passport.use(
    new LocalStrategy(
      { usernameField: 'login' },
      async (login, password, done) => {
        try {
          //FIND THE LOGIN CREDENTIALS EITHER BY USERNAME OR LOGIN
          const user =
            await userModel.getUsername(login) ||
            await userModel.getUserByEmail(login);

          //IF USER DOES NOT EXIST OR INCORRECT
          if (!user) {
            return done(null, false, { message: 'User not found' });
          }

          //IF PASSWORD IS NULL (WE NEED THIS CHECK FOR GITHUB USERS = NO PASSWORD NEEDED TO REGISTER OR LOGIN)
          if (!user.password) {
            return done(null, false, { message: 'This account uses GitHub login.' });
          }

          //AFTER PASSWORD IS CREATED, IS CRYPTED
          const matchPassword = await bcrypt.compare(password, user.password);

          //TESTING IF THE MATCHING AND LOGIN IS WORKING
          console.log('Login identifier:', login);
          console.log('User found:', user.username);
          console.log('Password match:', matchPassword);

          //IF PASSWORD INPUT IS WRONG
          if (!matchPassword) {
            return done(null, false, { message: 'Incorrect password' });
          }

          //LOGIN SUCCESSFUL
          return done(null, user);

        } catch (err) {
          return done(err);
        }
      }
    )
  );

  //Passport Strategy for GitHub
  passport.use(
    new GitHubStrategy({
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: 'http://localhost:3000/auth/github/callback',
        scope: ['user:email']
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          //TESTING ON CONSOLE
          console.log('GITHUB PROFILE:', profile);
          console.log('GitHub emails:', profile.emails);
          console.log('GitHub username:', profile.username);

          //FIND USER BY HITHUB_ID
          const gitUser = await userModel.getGitHubUser(profile.id);

          //GITHUB-USER FOUND
          if (gitUser) {
            return done(null, gitUser)
            }

            // REQUEST EMAIL ADDRESSES FROM GITHUB API
            const response = await fetch('https://api.github.com/user/emails', {
              headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/vnd.github+json'
              }
            });

            // CHECK API RESPONSE
            if (!response.ok) {
              throw new Error(`GitHub Emails API error: ${response.status}`);
            }

            const emails = await response.json();

            // FIND VERIFIED AND PRIMARY EMAIL
            const email = emails.find(
              (element) => element.verified && element.primary === true
            );

            // IF EMAIL FAILS
            if (!email) {
              return done(null, false, {
                message: 'No verified primary email found on GitHub.'
              });
            }

            // CREATE NEW GITHUB USER
            const newGitUser = await userModel.createGitHubUser(
              profile.id,
              email.email,
              profile.username
            );

            return done(null, newGitUser);


          } catch (err) {
            return done(err);
          }
      }
    )
  )

  // SERIALIZE USER (store in session)
  passport.serializeUser((user, done) => {
    done(null, user.id);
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
