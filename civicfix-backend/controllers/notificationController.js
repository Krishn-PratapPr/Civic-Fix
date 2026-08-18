/**
 * Notification Controller (controllers/notificationController.js)
 * 
 * Handles fetching and marking in-app notifications as read for users.
 */

const { pool } = require('../config/db');

/**
 * @route   GET /api/notifications
 * @desc    Get all in-app notifications for the logged-in user
 * @access  Private
 */
const getUserNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const [notifications] = await pool.execute(
      `SELECT 
        n.id, n.issue_id, n.message, n.is_read, n.created_at,
        i.title AS issue_title
       FROM notifications n
       LEFT JOIN issues i ON n.issue_id = i.id
       WHERE n.user_id = ?
       ORDER BY n.created_at DESC`,
      [userId]
    );

    // Calculate unread count
    const unreadCount = notifications.filter(n => !n.is_read).length;

    return res.status(200).json({
      success: true,
      unread_count: unreadCount,
      count: notifications.length,
      notifications
    });
  } catch (error) {
    console.error('Error in getUserNotifications controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications.'
    });
  }
};

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Mark a specific notification as read
 * @access  Private
 */
const markAsRead = async (req, res) => {
  try {
    const notificationId = req.params.id;
    const userId = req.user.id;

    const [result] = await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [notificationId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found or unauthorized.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read.'
    });
  } catch (error) {
    console.error('Error in markAsRead controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update notification.'
    });
  }
};

module.exports = {
  getUserNotifications,
  markAsRead
};
