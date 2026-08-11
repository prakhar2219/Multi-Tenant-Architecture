const express = require('express');
const { getPayments, getMyPayments, createPayment, updatePaymentStatus } = require('./payment.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/my-payments')
  .get(getMyPayments);

router.route('/')
  .get(authorize('billing.read'), enforceTenant, getPayments)
  .post(authorize('billing.update'), enforceTenant, createPayment);

router.route('/:id')
  .put(authorize('billing.update'), enforceTenant, updatePaymentStatus);

module.exports = router;
