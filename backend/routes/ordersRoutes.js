const express = require('express');
const router = express.Router();

const db = require('../db/models/orders');
const { ensureAuthenticated } = require('../config/auth');

// GET ALL ORDERS
router.get('/', ensureAuthenticated, async (req, res) => {
    try {
        const orders = await db.getOrders(req.user.id);
        res.status(200).send(orders);
    } catch (error) {
        console.error(`Request failed: ${error}`);
        res.status(500).json({ message: 'Request failed!' });
    }
});

// GET A SPECIFIC ORDER
router.get('/:id', ensureAuthenticated, async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        const order = await db.getOrder(id);

        if (!order || order.length === 0) {
            return res.status(404).json({ message: 'Not found' });
        }

        if (String(order[0].user_id) !== String(req.user.id)) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        res.status(200).send(order);

    } catch (error) {
        console.error(`Request failed: ${error}`);
        res.status(500).json({ message: 'Request failed!' });
    }
});

// CREATE A NEW ORDER (FOR POSTMAN TESTING)
router.post('/', ensureAuthenticated, async (req, res) => {
    try {
        const { total_price } = req.body;

        if (typeof total_price !== 'number' || total_price <= 0) {
            return res.status(400).json({ message: 'Invalid total_price' });
        }

        const newOrder = await db.createOrder(total_price, req.user.id);

        if (newOrder) {
            res.status(201).send(newOrder);
        } else {
            res.status(400).json({ message: 'Something is missing.' });
        }

    } catch (error) {
        console.error(`Request failed: ${error}`);
        res.status(500).json({ message: 'Request failed!' });
    }
});

// UPDATE AN ORDER
router.put('/:id', ensureAuthenticated, async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        const { total_price } = req.body;

        if (typeof total_price !== 'number' || total_price <= 0) {
            return res.status(400).json({ message: 'Invalid total_price' });
        }

        const order = await db.getOrder(id);

        if (!order || order.length === 0) {
            return res.status(404).json({ message: 'Not found' });
        }

        if (String(order[0].user_id) !== String(req.user.id)) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const updatedOrder = await db.updateOrder(id, total_price, req.user.id);
        res.status(200).json(updatedOrder);

    } catch (error) {
        console.error(`Update order failed: ${error}`);
        res.status(500).json({ message: 'Request failed!' });
    }
});

// DELETE AN ORDER
router.delete('/:id', ensureAuthenticated, async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({ message: 'Invalid ID' });
        }

        const order = await db.getOrder(id);

        if (!order || order.length === 0) {
            return res.status(404).json({ message: 'Not found' });
        }

        if (String(order[0].user_id) !== String(req.user.id)) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const deletedOrder = await db.deleteOrder(id);
        res.status(200).json(deletedOrder);

    } catch (error) {
        console.error(`Delete order failed: ${error}`);
        res.status(500).json({ message: 'Request failed!' });
    }
});

module.exports = router;
