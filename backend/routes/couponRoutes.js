const express = require('express');
const router = express.Router();
const {
  createCoupon,
  getCoupons,
  getActiveCoupons,
  deleteCoupon,
  verifyCoupon
} = require('../controllers/couponController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// Public / user routes for active & verified coupons
router.get('/active', getActiveCoupons);
router.post('/verify', verifyCoupon);

// Admin routes
router
  .route('/')
  .post(protect, adminOnly, createCoupon)
  .get(protect, adminOnly, getCoupons);

router.route('/:id').delete(protect, adminOnly, deleteCoupon);

module.exports = router;
