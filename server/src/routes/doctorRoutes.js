const express = require('express');
const {
  getDoctors,
  getDoctorById,
  updateProfile,
  updateAvailability,
  getAvailability,
} = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Public / Patient Search Endpoints
router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/availability', getAvailability);

// Doctor-Only Management Endpoints (RBAC Enforced)
router.put('/profile', authenticate, authorize('doctor'), updateProfile);
router.post('/availability', authenticate, authorize('doctor'), updateAvailability);

module.exports = router;
