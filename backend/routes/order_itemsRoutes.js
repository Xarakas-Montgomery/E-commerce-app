const express = require('express');
const router = express.Router();

const db = require('../db/models/order_items');

router.get('/', async (req, res) => {
    try { 
        const itemsOrder = await db.getItemsOrder();
        res.status(200).send(itemsOrder);
    } catch (error) {
        console.error(`Error fetching items' order: ${error}`);
        res.status(500).json({ message: 'Server error!'});
    }
});

router.get('/:order_id/:product_id', async (req, res) => {
    try { 
        const order_id = req.params.order_id;
        const product_id= req.params.product_id;
        if (!order_id || !product_id) {
            return res.status(404).json({ message: 'The id of order and products are required or not found.'});
        }
        const item = await db.getItemById(order_id, product_id);
        if (!item) {
            return res.status(404).json({ message: 'Items order not found!'})
        }
        res.status(200).send(item);
    } catch (error) {
        console.error(`Error fetching items' order: ${error}`);
        res.status(500).json({ message: 'Server error!'});
    }
});

router.post('/', async (req, res) => {
    try { 
        const { order_id, product_id, quantity } = req.body;
        if (!order_id || !product_id) {
            return res.status(404).json({ message: 'The id of the order and of the products are required or not found.'});
        }
        const addItem = await db.addItemToOrder(order_id, product_id, quantity);
        if(addItem) {
            res.status(201).send(addItem);
        } else {
            res.status(400).json({ message: 'Order or Items not found!'})
        }
    } catch (error) {
        console.error(`Error fetching items' order: ${error}`);
        res.status(500).json({ message: 'Server error!'});
    }
});

router.put('/:order_id/:product_id', async (req, res) => {
    try { 
        const order_id = req.params.order_id;
        const product_id= req.params.product_id;
        const { quantity } = req.body;
        if (!order_id || !product_id) {
            return res.status(404).json({ message: 'The id of the order and the products are required or not found.'});
        }
        const updatedItemsOrder = await db.updateItemOrder(order_id, product_id, quantity);
        if (updatedItemsOrder) {
            res.status(200).send(updatedItemsOrder);
        } else {
            res.status(400).json({ message: 'Order or Products not found!'})
        }
    } catch (error) {
        console.error(`Error fetching items' order: ${error}`);
        res.status(500).json({ message: 'Server error!'});
    }
});

router.delete('/:order_id/:product_id', async (req, res) => {
    try { 
        const order_id = req.params.order_id;
        const product_id= req.params.product_id;
        if (!order_id || !product_id) {
            return res.status(404).json({ message: 'Item not found!'})
        }
        const deletedItem = await db.deleteItemOrder(order_id, product_id);
        if (deletedItem) {
            res.status(200).send(deletedItem);
        } else {
            res.status(400).json({ message: 'Order or Products not found!'})
        }
    } catch (error) {
        console.error(`Error fetching items' order: ${error}`);
        res.status(500).json({ message: 'Server error!'});
    }
});

module.exports = router;