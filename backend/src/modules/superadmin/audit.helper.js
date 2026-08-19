const AuditLog = require('../../models/AuditLog');
const User = require('../../models/User');

exports.logEvent = async (userEmail, clinicId, action, resource, result, ip) => {
  try {
    const user = await User.findOne({ email: userEmail });
    const branch = user ? user.branch : null;

    await AuditLog.create({
      user: userEmail,
      clinic: clinicId || null,
      branch: branch || null,
      action,
      resource,
      result,
      ip: ip || '127.0.0.1'
    });
  } catch (err) {
    console.error('Failed to log audit event:', err.message);
  }
};
