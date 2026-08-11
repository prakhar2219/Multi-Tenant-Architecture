const jwt = require('jsonwebtoken');
const config = require('../config/config');
const User = require('../modules/users/user.model');
const Patient = require('../modules/patients/patient.model');

// Protect routes - Verify JWT
exports.protect = async (req, res, next) => {
  let token;

  // Read token from Authorization header or cookies
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret);

    // Try finding the user in User collection first (staff)
    let user = await User.findById(decoded.id).select('-password');
    let userType = 'staff';

    // If not found in User, look in Patient collection
    if (!user) {
      user = await Patient.findById(decoded.id).select('-password');
      userType = 'patient';
    }

    if (!user) {
      return res.status(401).json({ success: false, error: 'User associated with this token no longer exists' });
    }

    // Attach user to request
    req.user = user;
    req.user.userType = userType; // helper property to distinguish staff from patient
    if (userType === 'patient') {
      req.user.role = 'PATIENT';
    }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Token is invalid or has expired' });
  }
};

// Grant access to specific roles (supporting uppercase enum mapping)
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Not authorized' });
    }
    
    // Standardize checking to uppercase and snake_case
    const mappedRoles = roles.map(r => r.toUpperCase().replace(' ', '_'));
    const userRoleMapped = req.user.role ? req.user.role.toUpperCase().replace(' ', '_') : '';

    if (!mappedRoles.includes(userRoleMapped)) {
      return res.status(403).json({
        success: false,
        error: `User role '${req.user.role}' is not authorized to access this resource`
      });
    }
    next();
  };
};
