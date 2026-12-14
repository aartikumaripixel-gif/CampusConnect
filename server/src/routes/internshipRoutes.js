const express = require('express');
const {
  getInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
} = require('../controllers/internshipController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/roleMiddleware');

const router = express.Router();

// Student & Admin routes
router.get('/', protect, getInternships);
router.get('/:id', protect, getInternshipById);

// Admin-only management routes
router.post('/', protect, requireAdmin, createInternship);
router.put('/:id', protect, requireAdmin, updateInternship);
router.delete('/:id', protect, requireAdmin, deleteInternship);

module.exports = router;
