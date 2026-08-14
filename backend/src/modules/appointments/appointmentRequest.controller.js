const AppointmentRequest = require('./appointmentRequest.model');
const Appointment = require('./appointment.model');
const Patient = require('../patients/patient.model');
const User = require('../users/user.model');
const ClinicBranch = require('../clinics/branch.model');

// Helper to calculate slots availability
const getSlotsForDate = async (therapistId, dateStr, includePast = false) => {
  const slots = [
    { startStr: '09:00', endStr: '09:45' },
    { startStr: '09:45', endStr: '10:30' },
    { startStr: '10:30', endStr: '11:15' },
    { startStr: '11:15', endStr: '12:00' },
    { startStr: '12:00', endStr: '12:45' },
    { startStr: '12:45', endStr: '13:30' },
    { startStr: '13:30', endStr: '14:15' },
    { startStr: '14:15', endStr: '15:00' },
    { startStr: '15:00', endStr: '15:45' },
    { startStr: '15:45', endStr: '16:30' },
    { startStr: '16:30', endStr: '17:15' }
  ];

  const startOfDay = new Date(dateStr);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(dateStr);
  endOfDay.setHours(23, 59, 59, 999);

  const appointments = await Appointment.find({
    therapist: therapistId,
    status: { $in: ['Scheduled', 'Completed'] },
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  return slots.map(slot => {
    const [startH, startM] = slot.startStr.split(':').map(Number);
    const [endH, endM] = slot.endStr.split(':').map(Number);

    const slotStart = new Date(dateStr);
    slotStart.setHours(startH, startM, 0, 0);

    const slotEnd = new Date(dateStr);
    slotEnd.setHours(endH, endM, 0, 0);

    const isBooked = appointments.some(appt => {
      const apptStart = new Date(appt.date);
      const apptEnd = new Date(apptStart.getTime() + appt.duration * 60000);
      return slotStart < apptEnd && apptStart < slotEnd;
    });

    return {
      time: `${slot.startStr} - ${slot.endStr}`,
      start: slotStart,
      end: slotEnd,
      available: !isBooked
    };
  });
};

// @desc    Get all appointment requests (patient or staff scoped)
// @route   GET /api/v1/appointments/requests
// @access  Private
exports.getAppointmentRequests = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.userType === 'patient') {
      filter.patient = req.user.id;
    } else {
      // Staff-level scoping
      filter.clinic = req.user.clinic;
      if (['BRANCH_ADMIN', 'RECEPTIONIST'].includes(req.user.role)) {
        filter.branch = req.user.branch;
      } else if (req.user.role === 'THERAPIST') {
        filter.therapist = req.user.id;
      }
    }

    const requests = await AppointmentRequest.find(filter)
      .populate('patient', 'name email phone injuryNotes')
      .populate('therapist', 'name email appointmentFee')
      .populate('branch', 'name')
      .populate({
        path: 'appointment',
        populate: {
          path: 'therapist',
          select: 'name role appointmentFee'
        }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: requests.length, data: requests });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit new appointment request
// @route   POST /api/v1/appointments/requests
// @access  Private (Patient only)
exports.createAppointmentRequest = async (req, res, next) => {
  const { therapistId, requestedDate } = req.body;

  try {
    if (req.user.userType !== 'patient') {
      return res.status(403).json({ success: false, error: 'Only patients can submit requests' });
    }

    const patient = await Patient.findById(req.user.id);
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient profile not found' });
    }

    // Verify therapist exists in clinic
    const therapist = await User.findOne({ _id: therapistId, clinic: patient.clinic, role: 'THERAPIST' });
    if (!therapist) {
      return res.status(400).json({ success: false, error: 'Therapist not found in your clinic' });
    }

    const request = await AppointmentRequest.create({
      clinic: patient.clinic,
      branch: patient.primaryBranch,
      patient: req.user.id,
      therapist: therapistId,
      requestedDate: new Date(requestedDate)
    });

    res.status(201).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
};

// @desc    Patient responds to suggested dates
// @route   POST /api/v1/appointments/requests/:id/respond
// @access  Private (Patient only)
exports.respondToSuggestedDate = async (req, res, next) => {
  const { selectedDate } = req.body;

  try {
    const request = await AppointmentRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    if (request.patient.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to update this request' });
    }

    request.requestedDate = new Date(selectedDate);
    request.status = 'Pending';
    request.rejectionReason = undefined;
    request.suggestedDates = [];

    await request.save();
    res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
};

// @desc    Schedule/Approve appointment request
// @route   POST /api/v1/appointments/requests/:id/schedule
// @access  Private (Staff only)
exports.scheduleAppointmentRequest = async (req, res, next) => {
  const { slotStart } = req.body;

  try {
    const request = await AppointmentRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    if (request.clinic.toString() !== req.user.clinic.toString()) {
      return res.status(403).json({ success: false, error: 'Access denied: Tenant clinic mismatch' });
    }

    // Fetch therapist to get standard appointment fee
    const therapistObj = await User.findById(request.therapist);
    const fee = therapistObj ? (therapistObj.appointmentFee || 0) : 0;

    // Create the actual scheduled appointment
    const appointment = await Appointment.create({
      clinic: request.clinic,
      branch: request.branch,
      patient: request.patient,
      therapist: request.therapist,
      date: new Date(slotStart),
      duration: 45,
      status: 'Scheduled',
      appointmentFee: fee,
      paymentStatus: 'Unpaid'
    });

    // Update request
    request.status = 'Scheduled';
    request.appointment = appointment._id;
    await request.save();

    res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject appointment request with reason and suggestions
// @route   POST /api/v1/appointments/requests/:id/reject
// @access  Private (Staff only)
exports.rejectAppointmentRequest = async (req, res, next) => {
  const { reason, suggestedDates } = req.body;

  try {
    const request = await AppointmentRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, error: 'Request not found' });
    }

    if (request.clinic.toString() !== req.user.clinic.toString()) {
      return res.status(403).json({ success: false, error: 'Access denied: Tenant clinic mismatch' });
    }

    request.status = 'Rejected';
    request.rejectionReason = reason;
    request.suggestedDates = (suggestedDates || []).map(d => new Date(d));
    await request.save();

    res.status(200).json({ success: true, data: request });
  } catch (err) {
    next(err);
  }
};

// @desc    Get therapist slots availability for a date
// @route   GET /api/v1/appointments/therapists/:therapistId/slots
// @access  Private
exports.getTherapistSlots = async (req, res, next) => {
  const { date } = req.query; // YYYY-MM-DD
  const { therapistId } = req.params;

  try {
    if (!date) {
      return res.status(400).json({ success: false, error: 'Please specify date query parameter (YYYY-MM-DD)' });
    }

    const slots = await getSlotsForDate(therapistId, date);
    res.status(200).json({ success: true, data: slots });
  } catch (err) {
    next(err);
  }
};

// @desc    Get therapist available dates (next 14 days, excluding Sundays, having >= 1 free slot)
// @route   GET /api/v1/appointments/therapists/:therapistId/available-dates
// @access  Private
exports.getTherapistAvailableDates = async (req, res, next) => {
  const { therapistId } = req.params;

  try {
    const availableDates = [];
    const today = new Date();

    // Check next 14 days starting today
    for (let i = 0; i <= 14; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() + i);

      // Skip Sunday (0 = Sunday)
      if (checkDate.getDay() === 0) continue;

      const dateStr = checkDate.toISOString().split('T')[0];
      const slots = await getSlotsForDate(therapistId, dateStr, true);
      const hasFreeSlot = slots.some(s => s.available);

      if (hasFreeSlot) {
        availableDates.push(checkDate);
      }
    }

    res.status(200).json({ success: true, data: availableDates });
  } catch (err) {
    next(err);
  }
};
