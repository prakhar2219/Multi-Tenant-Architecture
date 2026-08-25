const express = require('express');
const { 
  registerClinic, 
  loginStaff, 
  loginPatient, 
  getMe,
  updateProfile,
  getSignupMetadata,
  sendOtp,
  verifyOtp,
  signupPatient,
  forgotPassword,
  resetPassword
} = require('./auth.controller');
const { protect } = require('../../middleware/auth.middleware');

const router = express.Router();

router.post('/register-clinic', registerClinic);
router.post('/login-staff', loginStaff);
router.post('/login-patient', loginPatient);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

// Patient Signup & verification endpoints
router.get('/signup-metadata', getSignupMetadata);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/signup-patient', signupPatient);

// Patient Forgot Password endpoints
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
