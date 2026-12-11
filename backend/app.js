const express = require('express');
const session = require('express-session')
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();

app.use(cors({
    origin: 'http://localhost:3001',
    credentials: true
}));

//PASSPORT
const passport = require('passport');
const initializePassport = require('./config/passport');
initializePassport(passport);

// Session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET, // use env var in production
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
//const { body, validationResult } = require('express-validator');
//const helmet = require('helmet');

const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');



app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

//IMPORTING ROUTES
const userRouter = require('./routes/userRoutes');
const authRouter = require('./routes/authRoutes')
const cartsRouter = require('./routes/cartsRoutes');
const productsRouter = require('./routes/productsRoutes');
const ordersRouter = require('./routes/ordersRoutes' )
const cartItemsRouter = require('./routes/cart_itemsRoutes');
const orderItemsRouter = require('./routes/order_itemsRoutes');
const stripeWebhookRouter = require('./routes/stripeWebhook');

//We are moving 1 router before the body parser. This is becasue the webhook
//we createdneeds to receive the raw javascript data before turning them into readable 
//javascript data
app.use('/stripe', stripeWebhookRouter);

app.use(bodyParser.json());
app.use(
    bodyParser.urlencoded({
      extended: true,
    })
);

//USING ROUTES
app.use('/users', userRouter);
app.use('/auth', authRouter);
app.use('/carts', cartsRouter);
app.use('/products', productsRouter);
app.use('/cart_items', cartItemsRouter);
app.use('/orders', ordersRouter);
app.use('/order_items', orderItemsRouter);

module.exports = app;