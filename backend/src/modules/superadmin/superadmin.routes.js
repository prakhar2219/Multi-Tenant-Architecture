const express = require('express');
const {
  getDashboardKPIs,
  getClinics,
  getClinicDetails,
  createClinic,
  toggleClinicStatus,
  getBranches,
  getUsers,
  createClinicAdmin,
  toggleUserStatus,
  resetUserPassword,
  getSubscriptionPlans,
  createSubscriptionPlan,
  updateClinicSubscription,
  getSubscriptionInvoices,
  collectSubscriptionInvoice,
  getAppointments,
  getSystemNotifications,
  markNotificationRead,
  getAuditLogs,
  getExerciseTemplates,
  createExerciseTemplate,
  updateExerciseTemplate,
  deleteExerciseTemplate,
  getSettings,
  updateSettings,
  getSystemAnalytics
} = require('./superadmin.controller');
const { protect, authorize } = require('../../middleware/auth.middleware');

const router = express.Router();

// All routes are protected and restricted to Super Admins
router.use(protect);
router.use(authorize('Super Admin'));

router.get('/dashboard-kpis', getDashboardKPIs);
router.get('/analytics', getSystemAnalytics);

router.route('/clinics')
  .get(getClinics)
  .post(createClinic);

router.route('/clinics/:id')
  .get(getClinicDetails);

router.put('/clinics/:id/status', toggleClinicStatus);
router.put('/clinics/:id/subscription', updateClinicSubscription);

router.get('/branches', getBranches);

router.route('/users')
  .get(getUsers);

router.put('/users/:id/status', toggleUserStatus);
router.put('/users/:id/reset-password', resetUserPassword);

router.post('/admins', createClinicAdmin);

router.route('/subscription-plans')
  .get(getSubscriptionPlans)
  .post(createSubscriptionPlan);

router.route('/subscription-invoices')
  .get(getSubscriptionInvoices);

router.put('/subscription-invoices/:id/collect', collectSubscriptionInvoice);

router.get('/appointments', getAppointments);

router.route('/notifications')
  .get(getSystemNotifications);

router.put('/notifications/:id/read', markNotificationRead);

router.get('/audit-logs', getAuditLogs);

router.route('/exercises')
  .get(getExerciseTemplates)
  .post(createExerciseTemplate);

router.route('/exercises/:id')
  .put(updateExerciseTemplate)
  .delete(deleteExerciseTemplate);

router.route('/settings')
  .get(getSettings)
  .put(updateSettings);

module.exports = router;
