const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  updateUserProfile,
  getAllUsers
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// Auth routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateUserProfile);

// Admin route to get all users
router.get('/users', protect, adminOnly, getAllUsers);

module.exports = router;
