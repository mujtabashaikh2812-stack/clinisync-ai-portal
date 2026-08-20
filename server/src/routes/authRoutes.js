const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  register,
  login,
  refreshToken,
  logout,
  getMe,
} = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Rate limiter for Auth endpoints (max 15 requests per 15 minutes per IP)
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: {
    error: 'Too Many Requests',
    message: 'Too many authentication attempts from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public Auth Endpoints
router.post('/register', authRateLimiter, register);
router.post('/login', authRateLimiter, login);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

// Protected Auth Endpoint
router.get('/me', authenticate, getMe);

// Demo / Verification Role-Protected Routes for RBAC Testing
router.get('/admin-only', authenticate, authorize('admin'), (req, res) => {
  res.json({ message: 'Welcome Admin!', user: req.user });
});

router.get('/doctor-only', authenticate, authorize('doctor', 'admin'), (req, res) => {
  res.json({ message: 'Welcome Doctor!', user: req.user });
});

module.exports = router;
