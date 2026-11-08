const express = require('express');
const router = express.Router();

const db = require('../db/models/products');

//ROUTES FOR PRODUCTS
//GET ALL PRODUCTS
router.get('/', async (req, res) => {
  try {
    const category = req.query.category;
    const products = await db.getProducts(category);
    res.status(200).json(products);
  } catch (error) {
    console.error(`Request failed: ${error}`);
    res.status(500).json({ message: 'Request failed!'})
  }
});

//GET SPECIFIC PRODUCTS
router.get('/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await db.getProductById(productId)
    if(product) {
      res.status(200).send(product);
    } else {
      return res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error(`Error fetching product: ${error}.`);
    res.status(400).json({ message: 'Request failed!'})
  }
});

//CREATING A NEW PRODUCT
router.post('/', async (req, res) => {
  try {
    const { name, price, stock_quantity, description, category } = req.body;
    const newProduct = await db.createProduct(name, price, stock_quantity, description, category);
    res.status(201).send(newProduct);
  } catch (error) {
    console.error(`Error creating product: ${error}.`);
    res.status(500).json({ message: 'Request failed!'})
  }
})

//UPDATING AN EXISTENT PRODUCT
router.put('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { name, price, stock_quantity, description, category} = req.body;
    const updatedProduct = await db.updateProduct(id, name, price, stock_quantity, description, category);
    if (updatedProduct) {
      res.status(200).send(updatedProduct);
    } else {
      res.status(400).json({ message: 'Something went wrong! Did you put the right credentials?'})
    }
  } catch (error) {
    console.error(`Error modifying product: ${error}.`);
    res.status(500).json({ message: 'Request failed!'})
  }
})

//DELETING A PRODUCT
router.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const deletedProduct = await db.deleteProduct(id);
    if (deletedProduct) {
      res.status(200).send(deletedProduct);
    } else {
      res.status(404).json({ message: 'Product not found!'});
    }
  } catch (error) {
    console.error(`Error deleting product: ${error}.`);
    res.status(500).json({ message: 'Request failed!'})
  }
});

module.exports = router;