const { pool } = require('../index');
const payment = require('./payment');

// Prevent multiple reservation checks from running simultaneously.
let isCheckingReservations = false;

//FIND AND RELEASE EXPIRED PRODUCT RESERVATIONS
const checkExpiredReservations = async () => {

    // Skip this check if another one is already running.
    if (isCheckingReservations) {
        return;
    }

    // Mark the check as running.
    isCheckingReservations = true;

    try {
        // Find pending orders whose reservation time has expired.
        const result = await pool.query(
            `SELECT id
             FROM orders
             WHERE status = 'pending'
             AND reservation_expires_at <= NOW()`
        );

        // Release the reservations for each expired order.
        for (const order of result.rows) {
            await payment.releaseExpiredReservation(order.id);
        }

    } catch (error) {
        console.error('Error checking expired reservations:', error.message);

    } finally {
        // Allow the next scheduled check to run.
        isCheckingReservations = false;
    }
};

const startReservationSchedule = () => {
    // Check for expired reservations every 60 seconds.
    setInterval(checkExpiredReservations, 60 * 1000);
}

module.exports = {
    checkExpiredReservations,
    startReservationSchedule
};