const express = require('express');
const router = express.Router();
const {
  createProduct,
  updateProduct,
  getProducts,
  getProductById,
  getProductBySlug,
  createProductReview,
  getAllAdminReviews,
  deleteProductReview,
  deleteProduct
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// Admin review management routes (before /:id)
router.route('/admin/reviews').get(protect, adminOnly, getAllAdminReviews);
router
  .route('/:productId/reviews/:reviewId')
  .delete(protect, adminOnly, deleteProductReview);

// Specific routes first
router.route('/slug/:slug').get(getProductBySlug);
router.route('/:id/reviews').post(protect, createProductReview);

// Root routes
router.route('/').get(getProducts).post(protect, adminOnly, createProduct);

// Generic ID routes LAST
router
  .route('/:id')
  .get(getProductById)
  .put(protect, adminOnly, updateProduct)
  .delete(protect, adminOnly, deleteProduct);

module.exports = router;
