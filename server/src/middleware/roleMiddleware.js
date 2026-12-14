/**
 * Restricts route access to users whose role matches one of the allowed roles.
 * Must be used after the `protect` middleware so `req.user` is populated.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error('Not authorized. Authentication is required.');
      error.statusCode = 401;
      return next(error);
    }

    if (!allowedRoles.includes(req.user.role)) {
      const error = new Error(
        `Access denied. Restricted to: ${allowedRoles.join(', ')}.`
      );
      error.statusCode = 403;
      return next(error);
    }

    return next();
  };
};

const requireAdmin = authorizeRoles('admin');
const requireStudent = authorizeRoles('student');

module.exports = {
  authorizeRoles,
  requireAdmin,
  requireStudent,
};
