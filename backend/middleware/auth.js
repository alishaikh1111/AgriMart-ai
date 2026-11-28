/**
 * Agriamart AI - Authentication & Role Verification Middleware
 * Provides strict role-based access control (RBAC) and dedicated Website Owner verification.
 */

const { verifyToken } = require('../utils/auth');
const { User } = require('../models');

// Protect route - requires valid JWT
function protect(req, res, next) {
  let token;
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized. No authentication token provided.' });
  }

  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) {
    return res.status(401).json({ success: false, message: 'Not authorized. Invalid or expired token.' });
  }

  const user = User.findById(decoded.id);
  if (!user) {
    return res.status(401).json({ success: false, message: 'User belonging to this token no longer exists.' });
  }

  if (user.isBlocked) {
    return res.status(403).json({ success: false, message: 'Your account has been suspended by Agriamart AI Admin.' });
  }

  req.user = user;
  if (next) next();
}

// Authorize specific roles (e.g. authorize('farmer'), authorize('seller'))
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized. Please log in.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user.role}' is not authorized to access this resource.`
      });
    }

    next();
  };
}

// Strictly verify Website Owner (Admin) access
// Only the designated owner account (alishaikh@gmail.com) with role 'admin' is granted access.
function verifyAdmin(req, res, next) {
  protect(req, res, () => {
    const ownerEmail = (process.env.ADMIN_EMAIL || 'alishaikh@gmail.com').toLowerCase().trim();

    if (
      !req.user ||
      req.user.role !== 'admin' ||
      (req.user.email && req.user.email.toLowerCase().trim() !== ownerEmail)
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: This administrative resource is strictly restricted to the Website Owner.'
      });
    }

    next();
  });
}

module.exports = {
  protect,
  authorize,
  verifyAdmin
};
