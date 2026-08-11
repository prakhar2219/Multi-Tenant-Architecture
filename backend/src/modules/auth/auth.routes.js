const express = require('express');
const { registerClinic, loginStaff, loginPatient, getMe } = require('./auth.controller');
const { protect } = require('../../middleware/auth.middleware');

const router = express.Router();

router.post('/register-clinic', registerClinic);
router.post('/login-staff', loginStaff);
router.post('/login-patient', loginPatient);
router.get('/me', protect, getMe);

module.exports = router;
