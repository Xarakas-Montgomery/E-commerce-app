const express = require('express');
const session = require('express-session')
const app = express();
const bodyParser = require('body-parser');

//PASSPORT
const passport = require('passport');
const initializePassport = require('./config/passport');
initializePassport(passport);

// Session middleware
app.use(
  session({
    secret: 'your-secret-key', // use env var in production
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      httpOnly: true,
      secure: false, // true if using HTTPS
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());
//const cors = require('cors')
//const { body, validationResult } = require('express-validator');
//const helmet = require('helmet');

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

app.use(bodyParser.json());
app.use(
    bodyParser.urlencoded({
      extended: true,
    })
);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

//IMPORTING ROUTES
const userRouter = require('./routes/userRoutes');
const cartsRouter = require('./routes/cartsRoutes');
const productsRouter = require('./routes/productsRoutes');
const ordersRouter = require('./routes/ordersRoutes' )
const cartItemsRouter = require('./routes/cart_itemsRoutes');
const orderItemsRouter = require('./routes/order_itemsRoutes');

//USING ROUTES
app.use('/users', userRouter);
app.use('/carts', cartsRouter);
app.use('/products', productsRouter);
app.use('/cart_items', cartItemsRouter);
app.use('/orders', ordersRouter);
app.use('/order_items', orderItemsRouter);


module.exports = app;