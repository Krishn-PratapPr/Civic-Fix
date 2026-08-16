/**
 * Authentication & RBAC Middlewares (middlewares/authMiddleware.js)
 * 
 * Provides middlewares for protecting endpoints and restricting access based on user roles.
 */

const jwt = require('jsonwebtoken');

/**
 * verifyToken Middleware
 * 
 * Extracts JWT from the Authorization header (Format: Bearer <token>),
 * verifies its authenticity, and attaches the decoded user payload to `req.user`.
 */
const verifyToken = (req, res, next) => {
  try {
    // 1. Fetch Authorization header
    const authHeader = req.headers.authorization;

    // 2. Validate header presence and format
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authentication token provided.'
      });
    }

    // 3. Extract actual token string
    const token = authHeader.split(' ')[1];

    // 4. Verify token using JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'civicfix_super_secret_jwt_key_2026');

    // 5. Attach decoded payload ({ id, role, email, name }) to request object
    req.user = decoded;

    // 6. Pass control to the next middleware/controller
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token has expired. Please log in again.'
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.'
    });
  }
};

/**
 * checkRole Middleware Factory
 * 
 * Higher-Order Function that accepts allowed role(s) and returns a middleware
 * to enforce Role-Based Access Control (RBAC).
 * 
 * Usage:
 *   router.get('/admin-only', verifyToken, checkRole('admin'), controller);
 *   router.get('/staff-or-admin', verifyToken, checkRole(['staff', 'admin']), controller);
 * 
 * @param {string|string[]} allowedRoles - Single role string or array of allowed role strings
 */
const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    // Ensure verifyToken was called prior to checkRole
    if (!req.user || !req.user.role) {
      return res.status(500).json({
        success: false,
        message: 'Server error: User role context missing. Ensure verifyToken middleware is applied.'
      });
    }

    // Normalize allowedRoles to an array for consistent checking
    const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    // Check if the current user's role exists in allowedRoles
    if (!rolesArray.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Access restricted to [${rolesArray.join(', ')}] role(s). Your role is '${req.user.role}'.`
      });
    }

    next();
  };
};

module.exports = {
  verifyToken,
  checkRole
};
