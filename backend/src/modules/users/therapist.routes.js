const express = require('express');
const {
  getTherapists,
  createTherapist,
  getTherapistById,
  updateTherapist,
  updateTherapistFee,
  updateTherapistStatus,
  updateTherapistSchedule,
  assignTherapistService,
  updateTherapistService,
  removeTherapistService,
  addTherapistLeave,
  updateTherapistLeaveStatus,
  deleteTherapistLeave,
  getTherapistAppointments,
  getTherapistActivityLogs
} = require('./therapist.controller');

const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);
router.use(enforceTenant);

// Collection routes
router.route('/')
  .get(authorize('user.read'), getTherapists)
  .post(authorize('user.create'), createTherapist);

// Individual therapist routes
router.route('/:id')
  .get(authorize('user.read'), getTherapistById)
  .put(authorize('user.update'), updateTherapist);

// Fee & Status management
router.put('/:id/fee', authorize('user.update'), updateTherapistFee);
router.put('/:id/status', authorize('user.update'), updateTherapistStatus);

// Schedule management
router.route('/:id/schedule')
  .put(authorize('user.update'), updateTherapistSchedule);

// Services management
router.route('/:id/services')
  .post(authorize('user.update'), assignTherapistService);

router.route('/:id/services/:serviceId')
  .put(authorize('user.update'), updateTherapistService)
  .delete(authorize('user.update'), removeTherapistService);

// Leaves management
router.route('/:id/leaves')
  .post(authorize('user.update'), addTherapistLeave);

router.route('/:id/leaves/:leaveId/status')
  .put(authorize('user.update'), updateTherapistLeaveStatus);

router.route('/:id/leaves/:leaveId')
  .delete(authorize('user.update'), deleteTherapistLeave);

// Subpages data
router.get('/:id/appointments', authorize('appointment.read'), getTherapistAppointments);
router.get('/:id/activity', authorize('user.read'), getTherapistActivityLogs);

module.exports = router;
