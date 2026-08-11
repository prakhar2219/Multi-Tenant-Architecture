const { hasPermission } = require('../permissions/permissions');

/**
 * Middleware to restrict endpoints based on permission strings rather than hard-coded roles
 * @param {string} permission The capability permission tag required (e.g. 'patient.create')
 */
exports.authorize = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Not authorized, please authenticate' });
    }

    if (!hasPermission(req.user.role, permission)) {
      return res.status(403).json({
        success: false,
        error: `Access Denied: You do not have the required permission: '${permission}'`
      });
    }

    // Injects tenant context parameters for cleaner controller consumption
    req.context = {
      userId: req.user.id,
      role: req.user.role,
      clinicId: req.user.clinic,
      branchId: req.user.branch
    };

    next();
  };
};
