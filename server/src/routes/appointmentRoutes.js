const express = require('express');
const {
  getAvailableSlots,
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Public / Patient Slot Availability
router.get('/slots', getAvailableSlots);

// Authenticated Patient Booking Endpoint
router.post('/', authenticate, authorize('patient'), createAppointment);

// Authenticated Appointments List (Patient / Doctor / Admin)
router.get('/', authenticate, getAppointments);

// Authenticated Status Update & Cancellation
router.patch('/:id/status', authenticate, updateAppointmentStatus);

module.exports = router;
