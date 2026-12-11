const express = require('express');
const router = express.Router();

const db = require('../db/models/products');
const { ensureAuthenticated } = require('../config/auth');

// Image upload configuration
const upload = require('../config/upload');
const cloudinary = require('../config/cloudinary');

// Handle Multer errors
const handleImageUpload = (req, res, next) => {
  upload.single('image')(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }
    next();
  });
};

// Upload image to Cloudinary
const uploadImage = (file) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'gaming-marketplace/products',
        resource_type: 'image'
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    uploadStream.end(file.buffer);
  });
};


//ROUTES FOR PRODUCTS

//GET ALL PRODUCTS
router.get('/', async (req, res) => {
  try {
    const category = req.query.category;
    const products = await db.getProducts(category);
    res.status(200).json(products);
  } catch (error) {
    console.error(`Request failed: ${error}`);
    res.status(500).json({ message: 'Request failed!'});
  }
});


//GET A LIST OF THE SPECIFIC LOGGED USER
router.get('/my-listings', ensureAuthenticated, async (req, res) => {
  try {
    const seller_id = req.user.id;

    const products = await db.getMyListings(seller_id);

    res.status(200).json(products);

  } catch (error) {
    console.error(`Error fetching seller listings: ${error}.`);
    res.status(500).json({ message: 'Request failed!' });
  }
});


//GET SPECIFIC PRODUCTS
router.get('/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await db.getProductById(productId);

    if(product) {
      res.status(200).send(product);
    } else {
      return res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error(`Error fetching product: ${error}.`);
    res.status(400).json({ message: 'Request failed!'});
  }
});


//CREATING A NEW PRODUCT
router.post('/', ensureAuthenticated, handleImageUpload, async (req, res) => {

  try {
    const {
      name,
      price,
      stock_quantity,
      description,
      category,
      image_url,
      product_type,
      available_from,
      available_until
    } = req.body;

    // Validate physical product stock
    if (product_type === 'physical') {
      if (
        stock_quantity === null ||
        stock_quantity === undefined ||
        !Number.isFinite(Number(stock_quantity)) ||
        Number(stock_quantity) < 0
      ) {
        return res.status(400).json({
          message: 'Physical products must have a valid stock quantity of zero or more.'
        });
      }
    }

    // Validate digital product stock
    if (product_type === 'digital' && stock_quantity !== null) {
      return res.status(400).json({
        message: 'Digital products must have NULL stock quantity.'
      });
    }

    const seller_id = req.user.id;

    // Upload the selected image, if one was supplied
    const uploadedImageUrl = req.file
      ? await uploadImage(req.file)
      : image_url || null;

    const newProduct = await db.createProduct(
      name,
      price,
      stock_quantity,
      description,
      category,
      uploadedImageUrl,
      seller_id,
      product_type,
      available_from,
      available_until
    );

    res.status(201).send(newProduct);

  } catch (error) {
    console.error(`Error creating product: ${error}.`);
    res.status(500).json({ message: 'Request failed!'});
  }
});


//UPDATING AN EXISTENT PRODUCT
router.put('/:id', ensureAuthenticated, handleImageUpload, async (req, res) => {
  try {
    const id = req.params.id;

    const {
      name,
      price,
      stock_quantity,
      description,
      category,
      image_url,
      product_type,
      available_from,
      available_until
    } = req.body;

    // Validate physical product stock
    if (product_type === 'physical') {
      if (
        stock_quantity === null ||
        stock_quantity === undefined ||
        !Number.isFinite(Number(stock_quantity)) ||
        Number(stock_quantity) < 0
      ) {
        return res.status(400).json({
          message: 'Physical products must have a valid stock quantity of zero or more.'
        });
      }
    }

    // Validate digital product stock
    if (product_type === 'digital' && stock_quantity !== null) {
      return res.status(400).json({
        message: 'Digital products must have NULL stock quantity.'
      });
    }

    // Check that the product exists
    const product = await db.getProductById(id);

    if (!product) {
      res.status(404).json({ message: 'Product does not exist, try again.'});
      return;
    }

    // Check that the logged-in user owns the product
    if (Number(product.seller_id) !== Number(req.user.id)) {
      res.status(403).json({ message: 'You are not allowed to perform this action!'});
      return;
    }

    // Upload a new image if supplied; otherwise keep the existing image
    const uploadedImageUrl = req.file
      ? await uploadImage(req.file)
      : image_url || product.image_url;

    const updatedProduct = await db.updateProduct(
      id,
      name,
      price,
      stock_quantity,
      description,
      category,
      uploadedImageUrl,
      product_type,
      available_from,
      available_until
    );

    if (updatedProduct) {
      res.status(200).send(updatedProduct);
    } else {
      res.status(400).json({ message: 'Something went wrong! Did you put the right credentials?'});
    }

  } catch (error) {
    console.error(`Error modifying product: ${error}.`);
    res.status(500).json({ message: 'Request failed!'});
  }
});


//DELETING A PRODUCT
router.delete('/:id', ensureAuthenticated, async (req, res) => {
  try {
    const id = req.params.id;

    // Check that the product exists
    const product = await db.getProductById(id);

    if (!product) {
      res.status(404).json({ message: 'Product does not exist, try again.'});
      return;
    }

    // Check that the logged-in user owns the product
    if (Number(product.seller_id) !== Number(req.user.id)) {
      res.status(403).json({ message: 'You are not allowed to perform this action!'});
      return;
    }

    const deletedProduct = await db.deleteProduct(id);

    if (deletedProduct) {
      res.status(200).send(deletedProduct);
    } else {
      res.status(404).json({ message: 'Product not found!'});
    }

  } catch (error) {
    console.error(`Error deleting product: ${error}.`);
    res.status(500).json({ message: 'Request failed!'});
  }
});

module.exports = router;
