const express = require('express');
const {
  getTherapistUpcomingAppointments,
  getTherapistCompletedAppointments
} = require('./appointment.controller');
const { protect } = require('../../middleware/auth.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);
router.use(enforceTenant);

router.get('/upcoming', getTherapistUpcomingAppointments);
router.get('/completed', getTherapistCompletedAppointments);

module.exports = router;
