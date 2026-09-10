const Payment = require('../../models/Payment');
const Patient = require('../../models/Patient');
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
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    if (req.query.method && req.query.method !== 'All') {
      filter.method = new RegExp(`^${req.query.method}$`, 'i');
    }
    if (req.query.startDate && req.query.endDate) {
      filter.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    let payments = await Payment.find(filter)
      .populate('patient', 'name email phone profilePic')
      .populate({
        path: 'appointment',
        populate: { path: 'therapist', select: 'name specialization designation domain profilePic' }
      })
      .sort({ date: -1 });

    // Client/query search filter
    if (req.query.search) {
      const q = req.query.search.toLowerCase();
      payments = payments.filter(p => {
        const pName = p.patient?.name?.toLowerCase() || '';
        const pPhone = p.patient?.phone?.toLowerCase() || '';
        const inv = p.invoiceNumber?.toLowerCase() || '';
        const payId = p.paymentId?.toLowerCase() || '';
        const txn = p.transactionId?.toLowerCase() || '';
        const tName = p.appointment?.therapist?.name?.toLowerCase() || '';
        return pName.includes(q) || pPhone.includes(q) || inv.includes(q) || payId.includes(q) || txn.includes(q) || tName.includes(q);
      });
    }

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
  const Appointment = require('../../models/Appointment');
  const { appointmentId, amount } = req.body;

  try {
    const appointment = await Appointment.findOne({ _id: appointmentId, clinic: req.user.clinic }).populate('therapist');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found in your clinic' });
    }

    const paymentAmount = (amount !== undefined && amount !== null && amount !== '') ? Number(amount) : (appointment.appointmentFee || 0);

    // 1. Generate sequential/random invoice number
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(100 + Math.random() * 900);
    const invoiceNumber = `INV-${timestamp}-${random}`;

    // 2. Resolve branch associated with payment
    const resolvedBranchId = req.user.branch || appointment.branch;
    const paymentMethod = (req.body.method || 'cash').toLowerCase();

    // 3. Create the Payment record
    const dateCode = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const paymentId = `PAY-${dateCode}-${random}`;

    const payment = await Payment.create({
      clinic: req.user.clinic,
      branch: resolvedBranchId,
      patient: appointment.patient,
      appointment: appointment._id,
      amount: paymentAmount,
      status: 'Paid',
      method: 'Cash',
      paymentId,
      invoiceNumber,
      recordedBy: req.user.name || 'Receptionist',
      description: `Cash Payment for Appointment on ${new Date(appointment.date).toLocaleDateString()}`
    });

    // 4. Mark appointment as Paid
    appointment.paymentStatus = 'Paid';
    appointment.paymentMethod = 'cash';
    if (paymentAmount > 0) {
      appointment.appointmentFee = paymentAmount;
    }
    await appointment.save();

    // Create Notification for the Patient
    const Notification = require('../../models/Notification');
    const therapistName = appointment.therapist ? (appointment.therapist.name.startsWith('Dr.') ? appointment.therapist.name : 'Dr. ' + appointment.therapist.name) : 'Therapist';
    await Notification.create({
      clinic: req.user.clinic,
      recipient: appointment.patient,
      recipientType: 'Patient',
      message: `Your payment of ₹${appointment.appointmentFee || 0} for the appointment with ${therapistName} was successful. Invoice ${invoiceNumber} has been generated.`,
      type: 'Payment',
      status: 'Unread'
    });

    const populatedPayment = await Payment.findById(payment._id)
      .populate('patient', 'name email phone profilePic')
      .populate({
        path: 'appointment',
        populate: { path: 'therapist', select: 'name specialization designation domain profilePic' }
      });

    res.status(200).json({ success: true, data: populatedPayment, appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Process a refund for a payment
// @route   POST /api/v1/payments/:id/refund
// @access  Private (Staff only)
exports.refundPayment = async (req, res, next) => {
  const { reason, refundAmount } = req.body;

  try {
    const filter = scopeService.getBillingFilter(req.user, { _id: req.params.id });
    const payment = await Payment.findOne(filter);
    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment record not found or out of scope' });
    }

    payment.status = 'Refunded';
    payment.refundReason = reason || 'Patient Request';
    payment.refundAmount = refundAmount ? Number(refundAmount) : payment.amount;
    payment.refundedAt = new Date();
    await payment.save();

    // If linked to appointment, update appointment status or notes
    if (payment.appointment) {
      const Appointment = require('../../models/Appointment');
      await Appointment.findByIdAndUpdate(payment.appointment, {
        paymentStatus: 'Refunded'
      });
    }

    const populated = await Payment.findById(payment._id)
      .populate('patient', 'name email phone profilePic')
      .populate({
        path: 'appointment',
        populate: { path: 'therapist', select: 'name specialization designation domain profilePic' }
      });

    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a Stripe Checkout Session
// @route   POST /api/v1/payments/stripe/checkout
// @access  Private
exports.createStripeCheckoutSession = async (req, res, next) => {
  const Appointment = require('../../models/Appointment');
  const { appointmentId, successUrl, cancelUrl } = req.body;

  try {
    const appointment = await Appointment.findOne({ _id: appointmentId, clinic: req.user.clinic }).populate('therapist').populate('clinic');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found in your clinic' });
    }

    const fee = appointment.appointmentFee || 0;
    if (fee <= 0) {
      return res.status(400).json({ success: false, error: 'Appointment fee must be greater than zero for online payment' });
    }

    const config = require('../../config/env');
    const hasKeys = !!config.stripeSecretKey;

    let session;
    if (hasKeys) {
      const stripe = require('stripe')(config.stripeSecretKey);
      session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'inr',
            product_data: {
              name: `${appointment.clinic ? appointment.clinic.name : 'CareStack Clinic'}`,
              description: `Appointment with Dr. ${appointment.therapist ? appointment.therapist.name : 'Therapist'} on ${new Date(appointment.date).toLocaleDateString()}`,
              images: ['https://raw.githubusercontent.com/prakhar2219/Multi-Tenant-Architecture/main/logo.png']
            },
            unit_amount: Math.round(fee * 100) // amount in cents/paise
          },
          quantity: 1
        }],
        mode: 'payment',
        success_url: successUrl || 'https://success.pay',
        cancel_url: cancelUrl || 'https://cancel.pay'
      });
    } else {
      // Mock / Simulation mode
      session = {
        id: `cs_test_mock_${Date.now().toString().slice(-6)}`,
        url: `https://checkout.stripe.com/pay/mock_session_${Date.now().toString().slice(-6)}`
      };
    }

    res.status(200).json({
      success: true,
      sessionId: session.id,
      checkoutUrl: session.url
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify Stripe Payment Session status
// @route   POST /api/v1/payments/stripe/verify
// @access  Private
exports.verifyStripePayment = async (req, res, next) => {
  const Appointment = require('../../models/Appointment');
  const { appointmentId, sessionId } = req.body;

  try {
    const appointment = await Appointment.findOne({ _id: appointmentId, clinic: req.user.clinic }).populate('therapist');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found in your clinic' });
    }

    const config = require('../../config/env');
    const hasKeys = !!config.stripeSecretKey;

    let isPaid = false;
    if (hasKeys && !sessionId.startsWith('cs_test_mock_')) {
      const stripe = require('stripe')(config.stripeSecretKey);
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session && session.payment_status === 'paid') {
        isPaid = true;
      }
    } else {
      // Mock / Simulation Mode always succeeds
      isPaid = true;
    }

    if (!isPaid) {
      return res.status(400).json({ success: false, error: 'Stripe payment has not been completed' });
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
      description: `Stripe Online Payment (Session: ${sessionId}) for Appointment on ${new Date(appointment.date).toLocaleDateString()}`
    });

    // Mark appointment as Paid
    appointment.paymentStatus = 'Paid';
    await appointment.save();

    // Create Notification for the Patient
    const Notification = require('../../models/Notification');
    const therapistName = appointment.therapist ? (appointment.therapist.name.startsWith('Dr.') ? appointment.therapist.name : 'Dr. ' + appointment.therapist.name) : 'Therapist';
    await Notification.create({
      clinic: req.user.clinic,
      recipient: appointment.patient,
      recipientType: 'Patient',
      message: `Your payment of ₹${appointment.appointmentFee || 0} for the appointment with ${therapistName} was successful. Invoice ${invoiceNumber} has been generated.`,
      type: 'Payment',
      status: 'Unread'
    });

    res.status(200).json({ success: true, data: payment, appointment });
  } catch (err) {
    next(err);
  }
};
