const express = require('express');
const { getAdminAnalytics, getUsers, updateUserStatus } = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Admin-Only Routes (RBAC Enforced)
router.get('/analytics', authenticate, authorize('admin'), getAdminAnalytics);
router.get('/users', authenticate, authorize('admin'), getUsers);
router.patch('/users/:id/status', authenticate, authorize('admin'), updateUserStatus);

module.exports = router;
