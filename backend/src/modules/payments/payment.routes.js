const express = require('express');
const {
  getPayments,
  getMyPayments,
  createPayment,
  updatePaymentStatus,
  payCash,
  createRazorpayOrder,
  verifyRazorpayPayment
} = require('./payment.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/my-payments')
  .get(getMyPayments);

router.route('/cash')
  .post(authorize('billing.update'), enforceTenant, payCash);

router.route('/razorpay/order')
  .post(authorize('billing.pay'), enforceTenant, createRazorpayOrder);

router.route('/razorpay/verify')
  .post(authorize('billing.pay'), enforceTenant, verifyRazorpayPayment);

router.route('/')
  .get(authorize('billing.read'), enforceTenant, getPayments)
  .post(authorize('billing.update'), enforceTenant, createPayment);

router.route('/:id')
  .put(authorize('billing.update'), enforceTenant, updatePaymentStatus);

module.exports = router;
