const express = require('express');
const {
  getReceptionists,
  getReceptionistById,
  createReceptionist,
  updateReceptionist,
  updateReceptionistStatus,
  updateReceptionistSchedule,
  resetReceptionistPassword,
  getReceptionistActivityLogs
} = require('./receptionist.controller');

const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);
router.use(enforceTenant);

// Collection routes
router.route('/')
  .get(authorize('user.read'), getReceptionists)
  .post(authorize('user.create'), createReceptionist);

// Individual receptionist routes
router.route('/:id')
  .get(authorize('user.read'), getReceptionistById)
  .put(authorize('user.update'), updateReceptionist);

// Status & Schedule
router.put('/:id/status', authorize('user.update'), updateReceptionistStatus);
router.put('/:id/schedule', authorize('user.update'), updateReceptionistSchedule);

// Password Reset
router.post('/:id/reset-password', authorize('user.update'), resetReceptionistPassword);

// Activity Logs
router.get('/:id/activity-logs', authorize('user.read'), getReceptionistActivityLogs);

module.exports = router;
