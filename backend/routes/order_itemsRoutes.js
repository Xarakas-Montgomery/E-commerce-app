
const express = require('express');
const router = express.Router();

const { ensureAuthenticated } = require('../config/auth');
const db = require('../db/models/order_items');
const ordersDb = require('../db/models/orders');

// Check whether an order belongs to the logged-in user
const verifyOrderOwnership = async (order_id, user_id) => {
    const order = await ordersDb.getOrder(order_id);

    if (!order || order.length === 0) {
        return { status: 404, message: 'Order not found' };
    }

    if (String(order[0].user_id) !== String(user_id)) {
        return { status: 403, message: 'Forbidden' };
    }

    return null;
};

// Check whether an order belongs to the user AND is still pending
const verifyPendingOrder = async (order_id, user_id) => {
    const ownershipError = await verifyOrderOwnership(order_id, user_id);

    if (ownershipError) {
        return ownershipError;
    }

    const order = await ordersDb.getOrder(order_id);

    if (order[0].status !== 'pending') {
        return {
            status: 400,
            message: 'This order can no longer be modified'
        };
    }

    return null;
};

// GET ALL ORDER ITEMS
router.get('/', ensureAuthenticated, async (req, res) => {
    try {
        const itemsOrder = await db.getItemsOrder(req.user.id);
        res.status(200).json(itemsOrder);
    } catch (error) {
        console.error('Error fetching order items:', error);
        res.status(500).json({ message: 'Server error!' });
    }
});

// GET A SINGLE ORDER ITEM
router.get('/:order_id/:product_id', ensureAuthenticated, async (req, res) => {
    try {
        const { order_id, product_id } = req.params;

        const ownershipError = await verifyOrderOwnership(order_id, req.user.id);

        if (ownershipError) {
            return res.status(ownershipError.status).json({
                message: ownershipError.message
            });
        }

        const item = await db.getItemById(order_id, product_id);

        if (!item) {
            return res.status(404).json({ message: 'Order item not found' });
        }

        res.status(200).json(item);

    } catch (error) {
        console.error('Error fetching order item:', error);
        res.status(500).json({ message: 'Server error!' });
    }
});

// ADD AN ITEM TO AN ORDER
router.post('/', ensureAuthenticated, async (req, res) => {
    try {
        const { order_id, product_id, quantity } = req.body;

        if (!order_id || !product_id || !quantity || quantity <= 0) {
            return res.status(400).json({ message: 'Invalid order details' });
        }

        const ownershipError = await verifyPendingOrder(order_id, req.user.id);

        if (ownershipError) {
            return res.status(ownershipError.status).json({
                message: ownershipError.message
            });
        }

        const addItem = await db.addItemToOrder(order_id, product_id, quantity);

        res.status(201).json(addItem);

    } catch (error) {
        console.error('Error adding order item:', error);
        res.status(500).json({ message: 'Server error!' });
    }
});

// UPDATE AN ORDER ITEM
router.put('/:order_id/:product_id', ensureAuthenticated, async (req, res) => {
    try {
        const { order_id, product_id } = req.params;
        const { quantity } = req.body;

        if (quantity === undefined || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({ message: 'Invalid quantity' });
        }

        const ownershipError = await verifyPendingOrder(order_id, req.user.id);

        if (ownershipError) {
            return res.status(ownershipError.status).json({
                message: ownershipError.message
            });
        }

        const updatedItem = await db.updateItemOrder(order_id, product_id, quantity);

        if (!updatedItem) {
            return res.status(404).json({ message: 'Order item not found' });
        }

        res.status(200).json(updatedItem);

    } catch (error) {
        console.error('Error updating order item:', error);
        res.status(500).json({ message: 'Server error!' });
    }
});

// DELETE AN ORDER ITEM
router.delete('/:order_id/:product_id', ensureAuthenticated, async (req, res) => {
    try {
        const { order_id, product_id } = req.params;

        const ownershipError = await verifyPendingOrder(order_id, req.user.id);

        if (ownershipError) {
            return res.status(ownershipError.status).json({
                message: ownershipError.message
            });
        }

        const deletedItem = await db.deleteItemOrder(order_id, product_id);

        if (!deletedItem) {
            return res.status(404).json({ message: 'Order item not found' });
        }

        res.status(200).json(deletedItem);

    } catch (error) {
        console.error('Error deleting order item:', error);
        res.status(500).json({ message: 'Server error!' });
    }
});

module.exports = router;
