require('dotenv').config({ path: '../.env' });

const { startReservationSchedule } = require('./db/services/expiredReservation');

const app = require('./app');
const port = 3000;

console.log('Stripe secret loaded:', !!process.env.STRIPE_SECRET_KEY);
startReservationSchedule();
app.listen(port, () => {
  console.log(`Server running on ${port}`);
});


module.exports = app;