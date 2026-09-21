const express = require('express');
const {
  getPayments,
  getPaymentById,
  getMyPayments,
  getPaymentReports,
  recordPayment,
  createPayment,
  updatePaymentStatus,
  payCash,
  refundPayment,
  createStripeCheckoutSession,
  verifyStripePayment
} = require('./payment.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/reports')
  .get(authorize('billing.read'), enforceTenant, getPaymentReports);

router.route('/record')
  .post(authorize('billing.update'), enforceTenant, recordPayment);

router.route('/my-payments')
  .get(getMyPayments);

router.route('/cash')
  .post(authorize('billing.update'), enforceTenant, payCash);

router.route('/:id/refund')
  .post(authorize('billing.update'), enforceTenant, refundPayment);

router.route('/stripe/checkout')
  .post(authorize('billing.pay'), enforceTenant, createStripeCheckoutSession);

router.route('/stripe/verify')
  .post(authorize('billing.pay'), enforceTenant, verifyStripePayment);

router.route('/')
  .get(authorize('billing.read'), enforceTenant, getPayments)
  .post(authorize('billing.update'), enforceTenant, createPayment);

router.route('/:id')
  .get(authorize('billing.read'), enforceTenant, getPaymentById)
  .put(authorize('billing.update'), enforceTenant, updatePaymentStatus);

module.exports = router;
