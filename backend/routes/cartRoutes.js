const express = require('express');
const router = express.Router();

const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
} = require('../controllers/cartController');

const { protect } = require('../middlewares/authMiddleware');

// All cart routes require JWT authentication
router.use(protect);

// Get logged-in user's cart
router.get('/', getCart);

// Add product
router.post('/items', addToCart);

// Update quantity
router.patch('/items', updateCartItem);

// Remove product
router.delete('/items', removeCartItem);

// Clear cart
router.delete('/clear', clearCart);

module.exports = router;
