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
  updateBranch,
  getBranchById,
  getBranchHours,
  updateBranchHours,
  getBranchHolidays,
  createBranchHoliday,
  updateBranchHoliday,
  deleteBranchHoliday,
  assignBranchAdmin,
  toggleBranchStatus,
  getBranchStaff,
  getBranchAppointments,
  getBranchServices,
  getBranchPayments,
  getBranchAdmins,
  createBranchAdmin,
  getBranchAdminById,
  updateBranchAdmin,
  reassignBranchAdmin,
  toggleBranchAdminStatus
} = require('./clinic.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

// Branch Admins Management
router.route('/branch-admins')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchAdmins)
  .post(protect, enforceTenant, authorize('branch.create'), createBranchAdmin);

router.route('/branch-admins/:id')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchAdminById)
  .patch(protect, enforceTenant, authorize('branch.update'), updateBranchAdmin);

router.route('/branch-admins/:id/branch')
  .patch(protect, enforceTenant, authorize('branch.update'), reassignBranchAdmin);

router.route('/branch-admins/:id/status')
  .patch(protect, enforceTenant, authorize('branch.update'), toggleBranchAdminStatus);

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

router.route('/branches/:id')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchById)
  .put(protect, authorize('branch.update'), enforceTenant, updateBranch);

router.route('/branches/:id/status')
  .patch(protect, authorize('branch.update'), enforceTenant, toggleBranchStatus);

router.route('/branches/:id/admin')
  .patch(protect, authorize('branch.update'), enforceTenant, assignBranchAdmin);

router.route('/branches/:id/staff')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchStaff);

router.route('/branches/:id/appointments')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchAppointments);

router.route('/branches/:id/services')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchServices);

router.route('/branches/:id/payments')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchPayments);

router.route('/branches/:id/hours')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchHours)
  .put(protect, authorize('branch.update'), enforceTenant, updateBranchHours);

router.route('/branches/:id/holidays')
  .get(protect, enforceTenant, authorize('branch.read'), getBranchHolidays)
  .post(protect, authorize('branch.update'), enforceTenant, createBranchHoliday);

router.route('/branches/:id/holidays/:holidayId')
  .put(protect, authorize('branch.update'), enforceTenant, updateBranchHoliday)
  .delete(protect, authorize('branch.update'), enforceTenant, deleteBranchHoliday);

router.route('/:id')
  .put(protect, authorize('clinic.update'), updateClinic);

router.route('/:id/status')
  .put(protect, authorize('clinic.suspend'), toggleClinicStatus);

module.exports = router;
