const express = require('express');
const router = express.Router();
const stripeInstance = require('../config/stripe');
const payment = require('../db/services/payment')

//New payment request notification will be created from stripe to communicate with backend
router.post('/webhook', express.raw({ type: 'application/json' }), async (req,res) => {
    try { 
        //Verifying a 'Stripe Event Object'
        //ARGs: raw request body, Verify the signature (req.headers), webhook secret
        const event = stripeInstance.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
        
        //Possible outcomes from event: payment_intent.succeded or payment_intent.payment_failed
        if (event.type === 'payment_intent.succeeded') {

            //.succeeded: sends a PaymentIntent object. We store that object in a new value.
            //Also contains elements for metadata property created in services/checkout.js
            //which identify which order was paid 
            const paymentIntent = event.data.object

            //Extracting the order_id needed from metadata into a new value.
            const orderId = paymentIntent.metadata.order_id 
            await payment.processSuccessfulPayment(orderId);
        } else if (event.type === 'payment_intent.payment_failed') {
            //TBA
        }
        res.status(200).json({ received: true });

    } catch (error) {
        console.error('Stripe webhook error:', error.message);
        res.status(500).json({ error: 'Webhook error' });
    }
})

module.exports = router;