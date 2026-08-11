const express = require('express');
const {
  getClinics,
  updateClinic,
  toggleClinicStatus,
  createBranch,
  getBranches,
  getClinicProfile,
  updateClinicProfile,
  getClinicSettings,
  updateClinicSettings,
  getClinicDashboardKPIs,
  getClinicReports,
  getClinicAuditLogs,
  updateBranch
} = require('./clinic.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.route('/')
  .get(protect, authorize('clinic.read'), getClinics);

router.get('/profile', protect, authorize('clinic.read'), getClinicProfile);
router.put('/profile', protect, authorize('clinic.update'), updateClinicProfile);

router.get('/settings', protect, authorize('clinic.read'), getClinicSettings);
router.put('/settings', protect, authorize('clinic.update'), updateClinicSettings);

router.get('/dashboard-kpis', protect, authorize('branch.read'), getClinicDashboardKPIs);
router.get('/reports', protect, authorize('branch.read'), getClinicReports);
router.get('/audit-logs', protect, authorize('branch.read'), getClinicAuditLogs);

router.route('/branches')
  .get(protect, enforceTenant, authorize('branch.read'), getBranches)
  .post(protect, authorize('branch.create'), enforceTenant, createBranch);

router.put('/branches/:id', protect, authorize('branch.update'), enforceTenant, updateBranch);

router.route('/:id')
  .put(protect, authorize('clinic.update'), updateClinic);

router.route('/:id/status')
  .put(protect, authorize('clinic.suspend'), toggleClinicStatus);

module.exports = router;
