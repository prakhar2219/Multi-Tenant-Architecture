const Appointment = require('./appointment.model');
const Patient = require('../patients/patient.model');
const User = require('../users/user.model');
const ClinicBranch = require('../clinics/branch.model');
const scopeService = require('../../services/scope.service');

// @desc    Get all appointments for current clinic tenant (filtering options available)
// @route   GET /api/v1/appointments
// @access  Private (Staff only)
exports.getAppointments = async (req, res, next) => {
  try {
    const filter = scopeService.getAppointmentFilter(req.user);

    // Apply optional query filters
    if (req.query.therapist) {
      filter.therapist = req.query.therapist;
    }
    if (req.query.patient) {
      filter.patient = req.query.patient;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.query.branch && (req.user.role === 'SUPER_ADMIN' || req.user.role === 'CLINIC_ADMIN')) {
      filter.branch = req.query.branch;
    }
    if (req.query.date) {
      const startOfDay = new Date(req.query.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(req.query.date);
      endOfDay.setHours(23, 59, 59, 999);
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email phone')
      .populate('therapist', 'name role appointmentFee')
      .populate('branch', 'name')
      .sort({ date: 1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};

// @desc    Get appointments for the logged-in patient
// @route   GET /api/v1/appointments/my-appointments
// @access  Private (Patient only)
exports.getMyAppointments = async (req, res, next) => {
  try {
    if (req.user.userType !== 'patient') {
      return res.status(403).json({ success: false, error: 'Only patients can fetch patient-specific bookings' });
    }

    const appointments = await Appointment.find({ patient: req.user.id })
      .populate('therapist', 'name email appointmentFee')
      .populate('branch', 'name address')
      .sort({ date: 1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};

// @desc    Create / Book an appointment
// @route   POST /api/v1/appointments
// @access  Private (Staff only)
exports.createAppointment = async (req, res, next) => {
  const { patient, therapist, branch, date, duration, notes } = req.body;

  try {
    let resolvedBranchId = branch;
    if (['BRANCH_ADMIN', 'THERAPIST', 'RECEPTIONIST'].includes(req.user.role)) {
      resolvedBranchId = req.user.branch;
    }

    // 1. Verify patient belongs to the same clinic
    const patientObj = await Patient.findOne({ _id: patient, clinic: req.user.clinic });
    if (!patientObj) {
      return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
    }

    // 2. Verify branch belongs to the same clinic
    const branchObj = await ClinicBranch.findOne({ _id: resolvedBranchId, clinic: req.user.clinic });
    if (!branchObj) {
      return res.status(400).json({ success: false, error: 'Invalid branch' });
    }

    // 3. Verify therapist belongs to the same clinic and has therapist role
    const therapistObj = await User.findOne({ _id: therapist, clinic: req.user.clinic, role: 'THERAPIST' });
    if (!therapistObj) {
      return res.status(400).json({ success: false, error: 'Therapist not found in your clinic' });
    }

    // 4. Create booking
    const appointment = await Appointment.create({
      clinic: req.user.clinic,
      branch: resolvedBranchId,
      patient,
      therapist,
      date,
      duration,
      appointmentFee: therapistObj.appointmentFee || 0,
      paymentStatus: 'Unpaid',
      notes
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'name email phone')
      .populate('therapist', 'name role appointmentFee')
      .populate('branch', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Update / Reschedule / Modify appointment status
// @route   PUT /api/v1/appointments/:id
// @access  Private (Staff only)
exports.updateAppointment = async (req, res, next) => {
  const { patient, branch, therapist } = req.body;

  try {
    const filter = scopeService.getAppointmentFilter(req.user, { _id: req.params.id });
    let appointment = await Appointment.findOne(filter);
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found or not in your scope' });
    }

    // Check payment authorization status for check-in exception
    if (req.body.checkInApprovedWithoutPayment !== undefined) {
      if (!['SUPER_ADMIN', 'CLINIC_ADMIN', 'BRANCH_ADMIN'].includes(req.user.role)) {
        return res.status(403).json({ success: false, error: 'Only admins can authorize check-in exception' });
      }
    }

    // Apply unpaid check-in restriction
    if (req.body.status === 'Checked In') {
      const isUnpaid = appointment.paymentStatus === 'Unpaid';
      const isOverrideApproved = appointment.checkInApprovedWithoutPayment || req.body.checkInApprovedWithoutPayment === true;
      if (isUnpaid && !isOverrideApproved) {
        if (!['SUPER_ADMIN', 'CLINIC_ADMIN', 'BRANCH_ADMIN'].includes(req.user.role)) {
          return res.status(400).json({ success: false, error: 'Cannot check in unpaid appointment without Branch Admin exception authorization' });
        } else {
          // Admin is checking in directly, so automatically authorize the exception
          req.body.checkInApprovedWithoutPayment = true;
        }
      }
    }

    if (patient) {
      const patientObj = await Patient.findOne({ _id: patient, clinic: req.user.clinic });
      if (!patientObj) {
        return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
      }
    }

    if (branch) {
      const resolvedBranchId = ['BRANCH_ADMIN', 'THERAPIST', 'RECEPTIONIST'].includes(req.user.role) ? req.user.branch : branch;
      const branchObj = await ClinicBranch.findOne({ _id: resolvedBranchId, clinic: req.user.clinic });
      if (!branchObj) {
        return res.status(400).json({ success: false, error: 'Invalid branch' });
      }
    }

    if (therapist) {
      const therapistObj = await User.findOne({ _id: therapist, clinic: req.user.clinic, role: 'THERAPIST' });
      if (!therapistObj) {
        return res.status(400).json({ success: false, error: 'Therapist not found in your clinic' });
      }
    }

    appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('patient', 'name email phone')
      .populate('therapist', 'name role appointmentFee')
      .populate('branch', 'name');

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel an appointment
// @route   DELETE /api/v1/appointments/:id
// @access  Private (Staff only)
exports.cancelAppointment = async (req, res, next) => {
  try {
    const filter = scopeService.getAppointmentFilter(req.user, { _id: req.params.id });
    const appointment = await Appointment.findOne(filter);
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found in your scope' });
    }

    // Mark as Cancelled instead of deleting to preserve history
    appointment.status = 'Cancelled';
    await appointment.save();

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};
