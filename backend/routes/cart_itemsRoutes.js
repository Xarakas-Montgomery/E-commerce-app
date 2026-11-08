const express = require('express');
const router = express.Router();

const db = require('../db/models/cart_items');
const { ensureAuthenticated } = require('../config/auth');
const cartsDb = require('../db/models/carts');

/**
 * Helper: verify cart ownership
 */
const verifyCartOwnership = async (cart_id, user_id) => {
  const cart = await cartsDb.getCartById(cart_id);
  if (!cart) return { error: 'Cart not found', status: 404 };
  if (cart.user_id !== user_id) return { error: 'Forbidden', status: 403 };
  return { cart };
};

// GET ALL ITEMS (optionally filtered by cart_id)
router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const { cart_id } = req.query;

    if (cart_id) {
      const check = await verifyCartOwnership(cart_id, req.user.id);
      if (check.error) {
        return res.status(check.status).json({ message: check.error });
      }

      const items = await db.getCartItems(cart_id);
      return res.status(200).json(items);
    }

    // fallback: only user's carts (safer than global access)
    const items = await db.getAllCartItems(req.user.id);
    res.status(200).json(items);

  } catch (error) {
    console.error(`Error fetching cart items: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

// GET SINGLE ITEM
router.get('/:cart_id/:product_id', ensureAuthenticated, async (req, res) => {
  try {
    const { cart_id, product_id } = req.params;

    const check = await verifyCartOwnership(cart_id, req.user.id);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    const item = await db.getCartItem(cart_id, product_id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found!' });
    }

    res.status(200).json(item);

  } catch (error) {
    console.error(`Error fetching cart item: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

// ADD ITEM
router.post('/', ensureAuthenticated, async (req, res) => {
  try {
    const { cart_id, product_id, quantity } = req.body;

    if (!cart_id || !product_id) {
      return res.status(400).json({ message: 'cart_id and product_id required' });
    }

    const check = await verifyCartOwnership(cart_id, req.user.id);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    const addItem = await db.addCartItem(cart_id, product_id, quantity || 1);
    res.status(201).json(addItem);

  } catch (error) {
    console.error(`Error adding cart item: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

// UPDATE ITEM
router.put('/:cart_id/:product_id', ensureAuthenticated, async (req, res) => {
  try {
    const { cart_id, product_id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Invalid quantity' });
    }

    const check = await verifyCartOwnership(cart_id, req.user.id);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    const updated = await db.updateCartItem(cart_id, product_id, quantity);
    if (!updated) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.status(200).json(updated);

  } catch (error) {
    console.error(`Error updating cart item: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

// DELETE ITEM
router.delete('/:cart_id/:product_id', ensureAuthenticated, async (req, res) => {
  try {
    const { cart_id, product_id } = req.params;

    const check = await verifyCartOwnership(cart_id, req.user.id);
    if (check.error) {
      return res.status(check.status).json({ message: check.error });
    }

    const deleted = await db.removeCartItem(cart_id, product_id);
    if (!deleted) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.status(200).json(deleted);

  } catch (error) {
    console.error(`Error deleting cart item: ${error}`);
    res.status(500).json({ message: 'Server error!' });
  }
});

module.exports = router;