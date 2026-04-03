const express = require('express');
const db = require('./queries');
const bodyParser = require('body-parser');

const passport = require('passport');

const app = express();
const port = 3000;

passport.use(new LocalStrategy());

app.use(bodyParser.json());
app.use(
    bodyParser.urlencoded({
      extended: true,
    })
);
app.use(passport.initialize());

app.listen(port, () => {
    console.log(`App running on port ${port}.`)
});
  
module.exports = app;