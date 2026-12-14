const express = require('express');
const {
  registerStudent,
  loginUser,
  loginAdmin,
  getMe,
  updateProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { requireStudent } = require('../middleware/roleMiddleware');

const router = express.Router();

// Public authentication routes
router.post('/register', registerStudent);
router.post('/login', loginUser);
router.post('/admin/login', loginAdmin);

// Protected profile routes
router.get('/me', protect, getMe);
router.put('/profile', protect, requireStudent, updateProfile);

module.exports = router;
