const express = require('express');
const { getPatientDashboard, getDoctorDashboard } = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/patient', authenticate, authorize('patient'), getPatientDashboard);
router.get('/doctor', authenticate, authorize('doctor'), getDoctorDashboard);

module.exports = router;
