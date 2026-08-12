const Payment = require('./payment.model');
const Patient = require('../patients/patient.model');
const scopeService = require('../../services/scope.service');

// @desc    Get all payments for clinic tenant
// @route   GET /api/v1/payments
// @access  Private (Staff only)
exports.getPayments = async (req, res, next) => {
  try {
    const filter = scopeService.getBillingFilter(req.user);
    if (req.query.patient) {
      filter.patient = req.query.patient;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const payments = await Payment.find(filter)
      .populate('patient', 'name email phone')
      .sort({ date: -1 });

    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (err) {
    next(err);
  }
};

// @desc    Get payments for the logged-in patient
// @route   GET /api/v1/payments/my-payments
// @access  Private (Patient only)
exports.getMyPayments = async (req, res, next) => {
  try {
    if (req.user.userType !== 'patient') {
      return res.status(403).json({ success: false, error: 'Only patients can fetch patient-specific payments' });
    }

    const payments = await Payment.find({ patient: req.user.id })
      .sort({ date: -1 });

    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a payment / invoice record
// @route   POST /api/v1/payments
// @access  Private (Staff only)
exports.createPayment = async (req, res, next) => {
  const { patient, amount, status, description } = req.body;

  try {
    // 1. Verify patient belongs to user's clinic
    const patientObj = await Patient.findOne({ _id: patient, clinic: req.user.clinic });
    if (!patientObj) {
      return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
    }

    // 2. Generate a random/sequential invoice number
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(100 + Math.random() * 900);
    const invoiceNumber = `INV-${timestamp}-${random}`;

    // 3. Resolve branch associated with payment
    const resolvedBranchId = req.user.branch || patientObj.primaryBranch;

    // 4. Create payment
    const payment = await Payment.create({
      clinic: req.user.clinic,
      branch: resolvedBranchId,
      patient,
      amount,
      status: status || 'Pending',
      invoiceNumber,
      description
    });

    res.status(201).json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
};

// @desc    Update payment status
// @route   PUT /api/v1/payments/:id
// @access  Private (Staff only)
exports.updatePaymentStatus = async (req, res, next) => {
  const { status } = req.body;

  if (!status || !['Paid', 'Pending', 'Failed', 'Refunded'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Please provide a valid status: Paid, Pending, Failed, Refunded' });
  }

  try {
    const filter = scopeService.getBillingFilter(req.user, { _id: req.params.id });
    const payment = await Payment.findOne(filter);
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment record not found or out of scope' });
    }

    payment.status = status;
    await payment.save();

    res.status(200).json({ success: true, data: payment });
  } catch (err) {
    next(err);
  }
};

// @desc    Process a cash payment
// @route   POST /api/v1/payments/cash
// @access  Private (Staff only)
exports.payCash = async (req, res, next) => {
  const Appointment = require('../appointments/appointment.model');
  const { appointmentId } = req.body;

  try {
    const appointment = await Appointment.findOne({ _id: appointmentId, clinic: req.user.clinic });
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found in your clinic' });
    }

    // 1. Generate sequential/random invoice number
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(100 + Math.random() * 900);
    const invoiceNumber = `INV-${timestamp}-${random}`;

    // 2. Resolve branch associated with payment
    const resolvedBranchId = req.user.branch || appointment.branch;

    // 3. Create the Payment record
    const payment = await Payment.create({
      clinic: req.user.clinic,
      branch: resolvedBranchId,
      patient: appointment.patient,
      amount: appointment.appointmentFee,
      status: 'Paid',
      invoiceNumber,
      description: `Cash Payment for Appointment on ${new Date(appointment.date).toLocaleDateString()}`
    });

    // 4. Mark appointment as Paid
    appointment.paymentStatus = 'Paid';
    await appointment.save();

    res.status(200).json({ success: true, data: payment, appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a Razorpay order
// @route   POST /api/v1/payments/razorpay/order
// @access  Private (Staff only)
exports.createRazorpayOrder = async (req, res, next) => {
  const Appointment = require('../appointments/appointment.model');
  const { appointmentId } = req.body;

  try {
    const appointment = await Appointment.findOne({ _id: appointmentId, clinic: req.user.clinic });
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found in your clinic' });
    }

    const fee = appointment.appointmentFee || 0;
    if (fee <= 0) {
      return res.status(400).json({ success: false, error: 'Appointment fee must be greater than zero for online payment' });
    }

    const Razorpay = require('razorpay');
    const hasKeys = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;

    let order;
    if (hasKeys) {
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
      });

      const options = {
        amount: Math.round(fee * 100), // amount in smallest unit (paise/cents)
        currency: 'INR',
        receipt: `receipt_${appointment._id}`,
        payment_capture: 1
      };

      order = await razorpay.orders.create(options);
    } else {
      // Mock / Simulation mode
      order = {
        id: `order_mock_${Date.now().toString().slice(-6)}`,
        amount: Math.round(fee * 100),
        currency: 'INR',
        receipt: `receipt_${appointment._id}`,
        status: 'created'
      };
    }

    res.status(200).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_key_id'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify a Razorpay payment signature
// @route   POST /api/v1/payments/razorpay/verify
// @access  Private (Staff only)
exports.verifyRazorpayPayment = async (req, res, next) => {
  const Appointment = require('../appointments/appointment.model');
  const { appointmentId, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

  try {
    const appointment = await Appointment.findOne({ _id: appointmentId, clinic: req.user.clinic });
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found in your clinic' });
    }

    const hasKeys = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;

    if (hasKeys && !razorpay_order_id.startsWith('order_mock_')) {
      const crypto = require('crypto');
      const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
      hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== razorpay_signature) {
        return res.status(400).json({ success: false, error: 'Invalid payment signature' });
      }
    }

    // Generate Invoice Number
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(100 + Math.random() * 900);
    const invoiceNumber = `INV-${timestamp}-${random}`;

    // Create the Payment record
    const payment = await Payment.create({
      clinic: req.user.clinic,
      branch: appointment.branch,
      patient: appointment.patient,
      amount: appointment.appointmentFee,
      status: 'Paid',
      invoiceNumber,
      description: `Razorpay Online Payment (Txn: ${razorpay_payment_id}) for Appointment on ${new Date(appointment.date).toLocaleDateString()}`
    });

    // Mark appointment as Paid
    appointment.paymentStatus = 'Paid';
    await appointment.save();

    res.status(200).json({ success: true, data: payment, appointment });
  } catch (err) {
    next(err);
  }
};
