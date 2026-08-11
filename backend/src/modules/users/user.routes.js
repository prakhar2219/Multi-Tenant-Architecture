const express = require('express');
const {
  getStaff,
  createStaff,
  updateStaff,
  toggleStaffStatus,
  resetStaffPassword,
  deleteStaff,
  getTherapists,
  getTherapistWorkloads
} = require('./user.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);
router.use(enforceTenant);

router.route('/staff')
  .get(authorize('user.read'), getStaff)
  .post(authorize('user.create'), createStaff);

router.get('/therapists/details', authorize('user.read'), getTherapistWorkloads);

router.route('/staff/:id')
  .put(authorize('user.update'), updateStaff)
  .delete(authorize('user.delete'), deleteStaff);

router.put('/staff/:id/status', authorize('user.update'), toggleStaffStatus);
router.put('/staff/:id/reset-password', authorize('user.update'), resetStaffPassword);

router.route('/therapists')
  .get(authorize('user.read'), getTherapists);

module.exports = router;
