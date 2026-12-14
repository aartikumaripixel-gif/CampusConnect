const express = require('express');
const {
  applyForInternship,
  getMyApplications,
  getAdminStats,
  getInternshipApplicants,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin, requireStudent } = require('../middleware/roleMiddleware');

const router = express.Router();

// Student routes
router.post('/', protect, requireStudent, applyForInternship);
router.get('/my', protect, requireStudent, getMyApplications);

// Admin routes (static routes placed before parameterized routes)
router.get('/admin/stats', protect, requireAdmin, getAdminStats);
router.get('/internship/:internshipId', protect, requireAdmin, getInternshipApplicants);
router.patch('/:id/status', protect, requireAdmin, updateApplicationStatus);

module.exports = router;
