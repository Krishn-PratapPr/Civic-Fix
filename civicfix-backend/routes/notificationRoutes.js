/**
 * Notification Routes (routes/notificationRoutes.js)
 * 
 * Defines API endpoints for fetching and reading in-app notifications.
 */

const express = require('express');
const router = express.Router();
const { getUserNotifications, markAsRead } = require('../controllers/notificationController');
const { verifyToken } = require('../middlewares/authMiddleware');

/**
 * @route   GET /api/notifications
 * @desc    Get notifications for logged-in user
 * @access  Private
 */
router.get('/', verifyToken, getUserNotifications);

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a notification as read
 * @access  Private
 */
router.put('/:id/read', verifyToken, markAsRead);

module.exports = router;
