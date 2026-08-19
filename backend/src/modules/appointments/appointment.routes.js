const express = require('express');
const {
  getAppointments,
  getMyAppointments,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  approveAppointment,
  rejectAppointment,
  rescheduleAppointment,
  checkInAppointment
} = require('./appointment.controller');
const {
  getAppointmentRequests,
  createAppointmentRequest,
  respondToSuggestedDate,
  scheduleAppointmentRequest,
  rejectAppointmentRequest,
  getTherapistSlots,
  getTherapistAvailableDates
} = require('./appointmentRequest.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/my-appointments')
  .get(getMyAppointments);

// Appointment Requests routes
router.route('/requests')
  .get(getAppointmentRequests)
  .post(createAppointmentRequest);

router.route('/requests/:id/respond')
  .post(respondToSuggestedDate);

router.route('/requests/:id/schedule')
  .post(scheduleAppointmentRequest);

router.route('/requests/:id/reject')
  .post(rejectAppointmentRequest);

router.route('/therapists/:therapistId/slots')
  .get(getTherapistSlots);

router.route('/therapists/:therapistId/available-dates')
  .get(getTherapistAvailableDates);

router.route('/')
  .get(authorize('appointment.read'), enforceTenant, getAppointments)
  .post(authorize('appointment.create'), enforceTenant, createAppointment);

router.route('/:id')
  .put(authorize('appointment.update'), enforceTenant, updateAppointment)
  .delete(authorize('appointment.update'), enforceTenant, cancelAppointment);

router.route('/:id/check-in')
  .post(authorize('appointment.update'), enforceTenant, checkInAppointment);

router.route('/:id/approve')
  .patch(enforceTenant, approveAppointment);

router.route('/:id/reject')
  .patch(enforceTenant, rejectAppointment);

router.route('/:id/reschedule')
  .patch(enforceTenant, rescheduleAppointment);

module.exports = router;
