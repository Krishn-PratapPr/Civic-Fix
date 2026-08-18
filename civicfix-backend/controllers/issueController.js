/**
 * Issue Controller (controllers/issueController.js)
 * 
 * Handles issue reporting with spatial duplicate detection, file upload,
 * issue listing with RBAC filtering, staff assignment (Admin), transactional
 * status updates with history logging (Staff/Admin), and audit trail retrieval.
 */

const { pool } = require('../config/db');
const { uploadToCloudinary } = require('../config/cloudinary');

// Allowed status values for CivicFix issues lifecycle
const ALLOWED_STATUSES = ['Reported', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Verified'];

/**
 * @route   POST /api/issues
 * @desc    Report a new civic issue with spatial duplicate detection & image upload
 * @access  Private (Citizen only)
 */
const createIssue = async (req, res) => {
  try {
    const { title, description, category_id, latitude, longitude, priority = 'medium', confirm_duplicate } = req.body;
    const userId = req.user.id; // Extracted from verifyToken middleware

    // 1. Basic Field Validation
    if (!title || !description || !category_id || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, category_id, latitude, and longitude.'
      });
    }

    const latNum = parseFloat(latitude);
    const lngNum = parseFloat(longitude);

    // 2. Validate Category ID existence
    const [categories] = await pool.execute('SELECT id FROM categories WHERE id = ?', [category_id]);
    if (categories.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category_id specified. Category does not exist.'
      });
    }

    // 3. DUPLICATE DETECTION LOGIC (Layer 6)
    // Check if an unresolved issue exists with the SAME category within ~100m coordinate threshold
    const isConfirmed = confirm_duplicate === true || confirm_duplicate === 'true';

    if (!isConfirmed) {
      const coordRadius = 0.001; // ~100 meters lat/lng threshold
      const [duplicates] = await pool.execute(
        `SELECT i.id, i.title, i.status, i.created_at, u.name AS reporter_name
         FROM issues i
         JOIN users u ON i.user_id = u.id
         WHERE i.category_id = ?
           AND i.status NOT IN ('Resolved', 'Verified')
           AND ABS(i.latitude - ?) < ?
           AND ABS(i.longitude - ?) < ?
         ORDER BY i.created_at DESC
         LIMIT 1`,
        [category_id, latNum, coordRadius, lngNum, coordRadius]
      );

      if (duplicates.length > 0) {
        return res.status(200).json({
          success: true,
          isDuplicateWarning: true,
          duplicateIssue: duplicates[0],
          message: `Potential duplicate issue detected nearby: #${duplicates[0].id} "${duplicates[0].title}" (Status: ${duplicates[0].status}). Do you still wish to submit?`
        });
      }
    }

    // 4. Handle Image Upload to Cloudinary (if file attached)
    let imageUrl = null;
    if (req.file) {
      imageUrl = await uploadToCloudinary(req.file.buffer, 'civicfix_issues');
    }

    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    const issuePriority = validPriorities.includes(priority.toLowerCase()) ? priority.toLowerCase() : 'medium';

    // 5. Insert Issue Record into MySQL Database
    const [result] = await pool.execute(
      `INSERT INTO issues 
        (user_id, category_id, title, description, latitude, longitude, image_url, priority, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Reported')`,
      [
        userId,
        category_id,
        title.trim(),
        description.trim(),
        latNum,
        lngNum,
        imageUrl,
        issuePriority
      ]
    );

    // Initial audit trail record for issue creation
    await pool.execute(
      `INSERT INTO issue_status_history (issue_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)`,
      [result.insertId, 'None', 'Reported', userId]
    );

    const [newIssue] = await pool.execute(
      `SELECT 
        i.id, i.title, i.description, i.latitude, i.longitude, i.image_url, 
        i.priority, i.status, i.created_at, i.updated_at,
        c.name AS category_name,
        d.name AS department_name
       FROM issues i
       JOIN categories c ON i.category_id = c.id
       JOIN departments d ON c.department_id = d.id
       WHERE i.id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      isDuplicateWarning: false,
      message: 'Civic issue reported successfully.',
      issue: newIssue[0]
    });

  } catch (error) {
    console.error('Error in createIssue controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to report civic issue.'
    });
  }
};

/**
 * @route   GET /api/issues
 * @desc    Fetch list of reported issues
 *          - Citizen: Sees only issues reported by themselves
 *          - Admin / Staff: Sees all reported issues across campus
 * @access  Private (All authenticated roles)
 */
const getIssues = async (req, res) => {
  try {
    const { role, id: userId } = req.user;

    let query = `
      SELECT 
        i.id, i.user_id, i.title, i.description, i.latitude, i.longitude, 
        i.image_url, i.priority, i.status, i.created_at, i.updated_at,
        c.id AS category_id, c.name AS category_name,
        d.id AS department_id, d.name AS department_name,
        u.name AS reporter_name, u.email AS reporter_email,
        s.id AS assigned_staff_id, s.name AS assigned_staff_name
      FROM issues i
      JOIN categories c ON i.category_id = c.id
      JOIN departments d ON c.department_id = d.id
      JOIN users u ON i.user_id = u.id
      LEFT JOIN issue_assignments ia ON i.id = ia.issue_id
      LEFT JOIN users s ON ia.staff_id = s.id
    `;

    const queryParams = [];

    if (role === 'citizen') {
      query += ` WHERE i.user_id = ?`;
      queryParams.push(userId);
    }

    query += ` ORDER BY i.created_at DESC`;

    const [issues] = await pool.execute(query, queryParams);

    return res.status(200).json({
      success: true,
      count: issues.length,
      issues
    });

  } catch (error) {
    console.error('Error in getIssues controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve issues.'
    });
  }
};

/**
 * @route   GET /api/issues/:id
 * @desc    Fetch single issue details with assignment and status history
 * @access  Private
 */
const getIssueById = async (req, res) => {
  try {
    const issueId = req.params.id;
    const { role, id: userId } = req.user;

    const [issues] = await pool.execute(
      `SELECT 
        i.id, i.user_id, i.title, i.description, i.latitude, i.longitude, 
        i.image_url, i.priority, i.status, i.created_at, i.updated_at,
        c.id AS category_id, c.name AS category_name,
        d.id AS department_id, d.name AS department_name,
        u.name AS reporter_name, u.email AS reporter_email,
        s.id AS assigned_staff_id, s.name AS assigned_staff_name
      FROM issues i
      JOIN categories c ON i.category_id = c.id
      JOIN departments d ON c.department_id = d.id
      JOIN users u ON i.user_id = u.id
      LEFT JOIN issue_assignments ia ON i.id = ia.issue_id
      LEFT JOIN users s ON ia.staff_id = s.id
      WHERE i.id = ?`,
      [issueId]
    );

    if (issues.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found.'
      });
    }

    const issue = issues[0];

    if (role === 'citizen' && issue.user_id !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only view issues reported by yourself.'
      });
    }

    return res.status(200).json({
      success: true,
      issue
    });
  } catch (error) {
    console.error('Error in getIssueById controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch issue details.'
    });
  }
};

/**
 * @route   POST /api/issues/:id/assign
 * @desc    Assign an issue to a staff member (Admin only)
 * @access  Private (Admin only)
 */
const assignIssue = async (req, res) => {
  const issueId = req.params.id;
  const { staff_id } = req.body;
  const adminId = req.user.id;

  if (!staff_id) {
    return res.status(400).json({
      success: false,
      message: 'Please provide staff_id to assign the issue.'
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [issues] = await connection.execute('SELECT id, status, user_id, title FROM issues WHERE id = ?', [issueId]);
    if (issues.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ success: false, message: 'Issue not found.' });
    }

    const issue = issues[0];
    const oldStatus = issue.status;

    const [staffUsers] = await connection.execute(
      'SELECT id, name, email, role FROM users WHERE id = ? AND role IN ("staff", "admin")',
      [staff_id]
    );

    if (staffUsers.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({
        success: false,
        message: 'Invalid staff_id. User does not exist or is not a staff member.'
      });
    }

    const staffMember = staffUsers[0];

    const [existingAssignments] = await connection.execute(
      'SELECT id FROM issue_assignments WHERE issue_id = ?',
      [issueId]
    );

    if (existingAssignments.length > 0) {
      await connection.execute(
        'UPDATE issue_assignments SET staff_id = ?, assigned_at = CURRENT_TIMESTAMP WHERE issue_id = ?',
        [staff_id, issueId]
      );
    } else {
      await connection.execute(
        'INSERT INTO issue_assignments (issue_id, staff_id) VALUES (?, ?)',
        [issueId, staff_id]
      );
    }

    await connection.execute(
      'UPDATE issues SET status = "Assigned", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [issueId]
    );

    await connection.execute(
      'INSERT INTO issue_status_history (issue_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)',
      [issueId, oldStatus, 'Assigned', adminId]
    );

    const citizenMessage = `Your issue "${issue.title}" has been assigned to staff member ${staffMember.name}.`;
    await connection.execute(
      'INSERT INTO notifications (user_id, issue_id, message) VALUES (?, ?, ?)',
      [issue.user_id, issueId, citizenMessage]
    );

    const staffMessage = `You have been assigned to handle issue #${issueId}: "${issue.title}".`;
    await connection.execute(
      'INSERT INTO notifications (user_id, issue_id, message) VALUES (?, ?, ?)',
      [staff_id, issueId, staffMessage]
    );

    await connection.commit();
    connection.release();

    return res.status(200).json({
      success: true,
      message: `Issue #${issueId} successfully assigned to ${staffMember.name}.`,
      assigned_to: {
        id: staffMember.id,
        name: staffMember.name
      }
    });

  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Error in assignIssue controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Transaction failed during staff assignment.'
    });
  }
};

/**
 * @route   PUT /api/issues/:id/status
 * @desc    Update issue status with atomic MySQL Transaction (Logs history + sends notification)
 * @access  Private (Staff or Admin)
 */
const updateIssueStatus = async (req, res) => {
  const issueId = req.params.id;
  const { new_status } = req.body;
  const changedByUserId = req.user.id;

  if (!new_status || !ALLOWED_STATUSES.includes(new_status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Allowed statuses: ${ALLOWED_STATUSES.join(', ')}`
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [issues] = await connection.execute(
      'SELECT id, title, status, user_id FROM issues WHERE id = ?',
      [issueId]
    );

    if (issues.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Issue not found.'
      });
    }

    const issue = issues[0];
    const oldStatus = issue.status;

    if (oldStatus === new_status) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({
        success: false,
        message: `Issue status is already '${new_status}'. No change required.`
      });
    }

    await connection.execute(
      'UPDATE issues SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [new_status, issueId]
    );

    await connection.execute(
      'INSERT INTO issue_status_history (issue_id, old_status, new_status, changed_by) VALUES (?, ?, ?, ?)',
      [issueId, oldStatus, new_status, changedByUserId]
    );

    const notificationMessage = `Your reported issue "${issue.title}" status changed from '${oldStatus}' to '${new_status}'.`;
    await connection.execute(
      'INSERT INTO notifications (user_id, issue_id, message) VALUES (?, ?, ?)',
      [issue.user_id, issueId, notificationMessage]
    );

    await connection.commit();
    connection.release();

    return res.status(200).json({
      success: true,
      message: `Issue status updated from '${oldStatus}' to '${new_status}'.`,
      issueId,
      old_status: oldStatus,
      new_status: new_status
    });

  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error('Error in updateIssueStatus transaction:', error);
    return res.status(500).json({
      success: false,
      message: 'Transaction failed during issue status update.'
    });
  }
};

/**
 * @route   GET /api/issues/:id/history
 * @desc    Fetch status change audit trail history for an issue
 * @access  Private (All authenticated roles)
 */
const getIssueHistory = async (req, res) => {
  try {
    const issueId = req.params.id;

    const [history] = await pool.execute(
      `SELECT 
        h.id, h.old_status, h.new_status, h.changed_at,
        u.id AS changed_by_id, u.name AS changed_by_name, u.role AS changed_by_role
       FROM issue_status_history h
       JOIN users u ON h.changed_by = u.id
       WHERE h.issue_id = ?
       ORDER BY h.changed_at DESC`,
      [issueId]
    );

    return res.status(200).json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    console.error('Error in getIssueHistory controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve issue history.'
    });
  }
};

/**
 * @route   GET /api/issues/categories
 * @desc    Fetch all categories with department mapping
 * @access  Private (All authenticated roles)
 */
const getCategories = async (req, res) => {
  try {
    const [categories] = await pool.execute(
      `SELECT 
        c.id, c.name AS category_name, 
        d.id AS department_id, d.name AS department_name 
       FROM categories c
       JOIN departments d ON c.department_id = d.id
       ORDER BY d.name, c.name`
    );

    return res.status(200).json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Error in getCategories controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch categories.'
    });
  }
};

module.exports = {
  createIssue,
  getIssues,
  getIssueById,
  assignIssue,
  updateIssueStatus,
  getIssueHistory,
  getCategories
};
