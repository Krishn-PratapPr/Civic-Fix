/**
 * Authentication Routes (routes/authRoutes.js)
 * 
 * Defines HTTP endpoints for registration, authentication, and profile verification.
 */

const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (citizen, staff, or admin)
 * @access  Public
 */
router.post('/register', register);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & return JWT token
 * @access  Public
 */
router.post('/login', login);

/**
 * @route   GET /api/auth/me
 * @desc    Fetch current authenticated user profile
 * @access  Private
 */
router.get('/me', verifyToken, getMe);

module.exports = router;
