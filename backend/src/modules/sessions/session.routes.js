const express = require('express');
const {
  startSession,
  updateSession,
  completeSession,
  getSessionDetails,
  getSessionByAppointment
} = require('./session.controller');
const { protect } = require('../../middleware/auth.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);
router.use(enforceTenant);

router.route('/')
  .post(startSession);

router.route('/:id')
  .get(getSessionDetails)
  .patch(updateSession);

router.route('/:id/complete')
  .post(completeSession);

router.route('/appointment/:appointmentId')
  .get(getSessionByAppointment);

module.exports = router;
