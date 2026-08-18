/**
 * Issue Routes (routes/issueRoutes.js)
 * 
 * Defines endpoints for issue submission, feed retrieval, issue assignment,
 * status progression, and status audit history.
 */

const express = require('express');
const router = express.Router();

const { 
  createIssue, 
  getIssues, 
  getIssueById, 
  assignIssue, 
  updateIssueStatus, 
  getIssueHistory, 
  getCategories 
} = require('../controllers/issueController');

const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { uploadImage } = require('../middlewares/uploadMiddleware');

/**
 * @route   GET /api/issues/categories
 * @desc    Get categories mapped to departments
 * @access  Private (All roles)
 */
router.get('/categories', verifyToken, getCategories);

/**
 * @route   POST /api/issues
 * @desc    Submit a new issue report (Citizen only)
 * @access  Private (Citizen only)
 */
router.post('/', verifyToken, checkRole('citizen'), uploadImage, createIssue);

/**
 * @route   GET /api/issues
 * @desc    Get issues feed (Filtered by user role)
 * @access  Private (All roles)
 */
router.get('/', verifyToken, getIssues);

/**
 * @route   GET /api/issues/:id
 * @desc    Get single issue details
 * @access  Private (All roles)
 */
router.get('/:id', verifyToken, getIssueById);

/**
 * @route   POST /api/issues/:id/assign
 * @desc    Assign an issue to a staff member (Admin only)
 * @access  Private (Admin only)
 */
router.post('/:id/assign', verifyToken, checkRole('admin'), assignIssue);

/**
 * @route   PUT /api/issues/:id/status
 * @desc    Update issue status with atomic transaction & history logging (Staff / Admin)
 * @access  Private (Staff or Admin)
 */
router.put('/:id/status', verifyToken, checkRole(['staff', 'admin']), updateIssueStatus);

/**
 * @route   GET /api/issues/:id/history
 * @desc    Get status audit trail history for an issue
 * @access  Private (All roles)
 */
router.get('/:id/history', verifyToken, getIssueHistory);

module.exports = router;
