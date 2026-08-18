/**
 * Authentication Routes (routes/authRoutes.js)
 * 
 * Defines HTTP endpoints for registration, authentication, profile verification,
 * and staff user listing.
 */

const express = require('express');
const router = express.Router();
const { register, login, getMe, getStaffUsers } = require('../controllers/authController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');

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

/**
 * @route   GET /api/auth/staff
 * @desc    Fetch staff members list for Admin assignment dropdowns
 * @access  Private (Admin only)
 */
router.get('/staff', verifyToken, checkRole('admin'), getStaffUsers);

module.exports = router;
