const express = require('express');
const router = express.Router();

const db = require('../db/models/carts');
const checkout = require('../db/services/checkout');
const { ensureAuthenticated } = require('../config/auth');

router.get('/', ensureAuthenticated, async (req, res) => {
    try{
        const carts = await db.getCartsByUser(req.user.id);
        res.status(200).json(carts);
    } catch (error) {
        res.status(500).json({ message: 'Server error!' });
    }
});

router.get('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const cart = await db.getCartById(id);
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found!' });
    }

    if (cart.user_id !== req.user.id) {
      return res.status(403).json({
        message: "Forbidden: You don't have permission to perform this action."
      });
    }
    res.status(200).json(cart);

  } catch (error) {
    console.error(`Get cart failed: ${error}`);
    res.status(500).json({
      message: 'Unable to retrieve cart. Server error!'
    });
  }
});

router.post('/', ensureAuthenticated, async (req, res) => {
    try {
        const user_id = req.user.id;
        if (!user_id) {
            return res.status(400).json({ message: 'user_id is required' });
        }
        const newCart = await db.createCart(user_id)
        if (newCart) {
            res.status(201).send(newCart);
        } else {
            res.status(400).json({ message: 'Cart not available'})
        }
    } catch (error) {
        console.error(`Error fetching carts: ${error}`);
        res.status(500).json({ message: 'Server error!'})
    }
});

//CHECKOUT LOGIC
router.post('/:id/checkout', ensureAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid ID' });
      }
      const cart = await db.getCartById(id);
      if (!cart) {
        return res.status(404).json({ message: 'Cart not found!' });
      }
  
      if (cart.user_id !== req.user.id) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to perform this action." });
      }
      const order = await checkout.createOrderFromCart(id, req.user.id);
      res.status(201).json(order);

       } catch (error) {
        console.error(`Checkout failed: ${error}`);

        if (error.message === 'Forbidden') {
          return res.status(403).json({
            message: "Forbidden: You don't have permission to perform this action."
          });
        }

        if (error.message === 'Cart is empty') {
          return res.status(400).json({
            message: 'Your cart is empty. Please add products before checkout.'
          });
        }

        if (error.message.startsWith('PRICE:')) {
          return res.status(409).json({
            message: 'A product price has changed. Please add it again.',
            details: error.message.replace('PRICE: ', '')
          });
        }

        if (error.message.startsWith('STOCK:')) {
          return res.status(409).json({
            message: 'There is insufficient stock for a product in your cart. Please add it again.',
            details: error.message.replace('STOCK: ', '')
          });
        }

        return res.status(500).json({
          message: 'Server error!'
        });
      }
  });

  router.put('/:id', ensureAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid ID' });
      }
      const cart = await db.getCartById(id);
      if (!cart) {
        return res.status(404).json({ message: 'Cart not found' });
      }
      if (cart.user_id !== req.user.id) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to perform this action." });
      }
      const updatedCart = await db.updateCart(id, req.user.id);
      res.status(200).json(updatedCart);
    } catch (error) {
        console.error(`Update cart failed: ${error}`);
        res.status(500).json({ message: 'Unable to update cart. Server error!' });
      }
  });

  router.delete('/:id', ensureAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid ID' });
      }
      const cart = await db.getCartById(id);
      if (!cart) {
        return res.status(404).json({ message: 'Cart not found' });
      }
      if (cart.user_id !== req.user.id) {
        return res.status(403).json({ message: "Forbidden: You don't have permission to perform this action." });
      }
      const deletedCart = await db.deleteCart(id);
      res.status(200).json(deletedCart);
    } catch (error) {
        console.error(`Delete cart failed: ${error}`);
        res.status(500).json({ message: 'Unable to delete cart. Server error!' });
      }
  });

module.exports = router;