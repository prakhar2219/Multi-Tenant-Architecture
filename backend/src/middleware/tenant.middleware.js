// Middleware to enforce multi-tenant isolation
exports.enforceTenant = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, error: 'Not authenticated for tenant scoping' });
  }

  // Super Admin is platform-wide and bypasses local tenant checks
  if (req.user.role === 'Super Admin') {
    req.tenantFilter = {}; // No filter, accesses all data
    return next();
  }

  // Ensure user has a clinic associated
  if (!req.user.clinic) {
    return res.status(403).json({ success: false, error: 'User does not belong to any clinic tenant' });
  }

  const userClinicId = req.user.clinic.toString();

  // 1. Inject tenant filter for queries
  req.tenantFilter = { clinic: req.user.clinic };

  // 2. Validate tenant if clinicId is passed in params, query, or body
  const requestClinicId = req.params.clinicId || req.query.clinicId || req.body.clinic;

  if (requestClinicId && requestClinicId.toString() !== userClinicId) {
    return res.status(403).json({
      success: false,
      error: 'Access denied: Attempted cross-tenant data access'
    });
  }

  // 3. Force body objects to use the user's clinic ID to prevent spoofing
  if (req.method === 'POST' || req.method === 'PUT') {
    req.body.clinic = req.user.clinic;
  }

  next();
};
