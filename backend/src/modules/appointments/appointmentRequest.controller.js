const Appointment = require('../../models/Appointment');
const Patient = require('../../models/Patient');
const User = require('../../models/User');
const ClinicBranch = require('../../models/Branch');
const TherapistAvailability = require('../../models/TherapistAvailability');
const Notification = require('../../models/Notification');

const formatTime12Hour = (timeStr) => {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = String(minutes).padStart(2, '0');
  return `${displayHours}:${displayMinutes} ${ampm}`;
};

// Helper to calculate slots availability using TherapistAvailability (reversed: TherapistAvailability contains blocked slots)
const getSlotsForDate = async (therapistId, dateStr, includePast = false) => {
  const cleanDateStr = dateStr.split('T')[0];
  const startOfDay = new Date(`${cleanDateStr}T00:00:00.000Z`);
  const endOfDay = new Date(`${cleanDateStr}T23:59:59.999Z`);

  // Get unavailability slots (blocked slots)
  const blockedSlots = await TherapistAvailability.find({
    therapist: therapistId,
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  // Get repeating weekly schedule (unavailability), status and leaves
  const therapistObj = await User.findById(therapistId).select('weeklyUnavailability therapistStatus status leaves weeklySchedule');
  
  // 1. If therapist account is inactive, return no available slots
  if (therapistObj && (therapistObj.therapistStatus === 'Inactive' || therapistObj.status === 'Suspended')) {
    return allTimeSlots.map(slot => ({
      time: `${slot.startTime} - ${slot.endTime}`,
      start: new Date(`${cleanDateStr}T${slot.startTime}:00.000Z`),
      end: new Date(`${cleanDateStr}T${slot.endTime}:00.000Z`),
      available: false,
      reason: 'Therapist Inactive'
    }));
  }

  // 2. Check if therapist is on approved leave on this date
  const isDateOnLeave = therapistObj && (
    (therapistObj.therapistStatus === 'On Leave') ||
    (Array.isArray(therapistObj.leaves) && therapistObj.leaves.some(l => {
      if (l.status !== 'Approved' && l.status !== 'On Leave') return false;
      const lStart = new Date(l.startDate);
      const lEnd = new Date(l.endDate);
      lStart.setUTCHours(0, 0, 0, 0);
      lEnd.setUTCHours(23, 59, 59, 999);
      return startOfDay >= lStart && startOfDay <= lEnd;
    }))
  );

  if (isDateOnLeave) {
    return allTimeSlots.map(slot => ({
      time: `${slot.startTime} - ${slot.endTime}`,
      start: new Date(`${cleanDateStr}T${slot.startTime}:00.000Z`),
      end: new Date(`${cleanDateStr}T${slot.endTime}:00.000Z`),
      available: false,
      reason: 'Therapist On Leave'
    }));
  }

  const weeklyUnavailability = therapistObj ? (therapistObj.weeklyUnavailability || []) : [];
  const dayOfWeek = startOfDay.getUTCDay(); // 0 = Sunday, 1 = Monday, etc.

  // Get booked/requested appointments
  const appointments = await Appointment.find({
    therapist: therapistId,
    status: { $in: ['REQUESTED', 'CONFIRMED', 'Scheduled', 'RESCHEDULED', 'Checked In', 'In Session', 'Completed', 'Missed'] },
    date: { $gte: startOfDay, $lte: endOfDay }
  });

  const allTimeSlots = [
    { startTime: '08:00', endTime: '08:30' },
    { startTime: '08:30', endTime: '09:00' },
    { startTime: '09:00', endTime: '09:30' },
    { startTime: '09:30', endTime: '10:00' },
    { startTime: '10:00', endTime: '10:30' },
    { startTime: '10:30', endTime: '11:00' },
    { startTime: '11:00', endTime: '11:30' },
    { startTime: '11:30', endTime: '12:00' },
    { startTime: '12:00', endTime: '12:30' },
    { startTime: '12:30', endTime: '13:00' },
    { startTime: '13:00', endTime: '13:30' },
    { startTime: '13:30', endTime: '14:00' },
    { startTime: '14:00', endTime: '14:30' },
    { startTime: '14:30', endTime: '15:00' },
    { startTime: '15:00', endTime: '15:30' },
    { startTime: '15:30', endTime: '16:00' },
    { startTime: '16:00', endTime: '16:30' },
    { startTime: '16:30', endTime: '17:00' },
    { startTime: '17:00', endTime: '17:30' },
    { startTime: '17:30', endTime: '18:00' },
    { startTime: '18:00', endTime: '18:30' },
    { startTime: '18:30', endTime: '19:00' }
  ];

  return allTimeSlots.map(slot => {
    const [startH, startM] = slot.startTime.split(':').map(Number);
    const [endH, endM] = slot.endTime.split(':').map(Number);

    const slotStart = new Date(`${cleanDateStr}T00:00:00.000Z`);
    slotStart.setUTCHours(startH, startM, 0, 0);

    const slotEnd = new Date(`${cleanDateStr}T00:00:00.000Z`);
    slotEnd.setUTCHours(endH, endM, 0, 0);

    const isPast = !includePast && slotStart < new Date();

    const isBooked = appointments.some(appt => {
      const apptStart = new Date(appt.date);
      const apptEnd = new Date(apptStart.getTime() + (appt.duration || 30) * 60000);
      return slotStart < apptEnd && apptStart < slotEnd;
    });

    const isSpecificBlocked = blockedSlots.some(blocked => blocked.startTime === slot.startTime);
    const isWeeklyBlocked = weeklyUnavailability.some(w => w.dayOfWeek === dayOfWeek && w.startTime === slot.startTime);

    return {
      time: `${slot.startTime} - ${slot.endTime}`,
      start: slotStart,
      end: slotEnd,
      available: !isBooked && !isPast && !isSpecificBlocked && !isWeeklyBlocked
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
      filter.status = { $in: ['REQUESTED', 'REJECTED', 'RESCHEDULED'] };
    } else {
      // Staff-level scoping
      filter.clinic = req.user.clinic;
      filter.status = { $in: ['REQUESTED', 'REJECTED', 'RESCHEDULED'] };
      if (['BRANCH_ADMIN', 'RECEPTIONIST'].includes(req.user.role)) {
        filter.branch = req.user.branch;
      } else if (req.user.role === 'THERAPIST') {
        filter.therapist = req.user.id;
      }
    }

    const requests = await Appointment.find(filter)
      .populate('patient', 'name email phone injuryNotes')
      .populate('therapist', 'name email appointmentFee')
      .populate('branch', 'name')
      .sort({ createdAt: -1 });

    const formattedRequests = requests.map(reqObj => {
      const plain = reqObj.toObject();
      return {
        ...plain,
        status: ['REQUESTED', 'RESCHEDULED'].includes(plain.status) ? 'Pending' : plain.status,
        requestedDate: plain.date,
        // Mock appointment self reference
        appointment: (plain.status === 'CONFIRMED' || plain.status === 'Scheduled') ? plain : null
      };
    });

    res.status(200).json({ success: true, count: formattedRequests.length, data: formattedRequests });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit new appointment request
// @route   POST /api/v1/appointments/requests
// @access  Private (Patient only)
exports.createAppointmentRequest = async (req, res, next) => {
  const { therapistId, requestedDate, notes } = req.body;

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

    const apptDate = new Date(requestedDate);
    const startHour = String(apptDate.getUTCHours()).padStart(2, '0');
    const startMin = String(apptDate.getUTCMinutes()).padStart(2, '0');
    const startTime = `${startHour}:${startMin}`;

    const endApptDate = new Date(apptDate.getTime() + 30 * 60000);
    const endHour = String(endApptDate.getUTCHours()).padStart(2, '0');
    const endMin = String(endApptDate.getUTCMinutes()).padStart(2, '0');
    const endTime = `${endHour}:${endMin}`;

    const dateOnly = new Date(Date.UTC(apptDate.getUTCFullYear(), apptDate.getUTCMonth(), apptDate.getUTCDate()));
    const dateOnlyStr = dateOnly.toISOString().split('T')[0];

    // Check therapist availability for this slot (reversed: record existence means blocked/unavailable)
    const availability = await TherapistAvailability.findOne({
      therapist: therapistId,
      date: dateOnly,
      startTime,
      endTime
    });
    
    // Check repeating weekly schedule (unavailability)
    const dayOfWeek = dateOnly.getUTCDay();
    const isWeeklyBlocked = therapist.weeklyUnavailability && therapist.weeklyUnavailability.some(
      w => w.dayOfWeek === dayOfWeek && w.startTime === startTime
    );
    
    if (availability || isWeeklyBlocked) {
      return res.status(400).json({ success: false, error: 'Therapist is not available at the selected slot' });
    }

    const slotKey = `${therapistId}_${dateOnlyStr}_${startTime}`;

    // Create the appointment with REQUESTED status and atomic slot lock
    let appointment;
    try {
      appointment = await Appointment.create({
        clinic: patient.clinic,
        branch: patient.primaryBranch || therapist.branch,
        patient: req.user.id,
        therapist: therapistId,
        date: apptDate,
        startTime,
        endTime,
        duration: 30,
        status: 'REQUESTED',
        appointmentFee: therapist.appointmentFee || 0,
        paymentStatus: 'Unpaid',
        notes,
        slotKey
      });
    } catch (dbErr) {
      if (dbErr.code === 11000 || dbErr.message.includes('E11000')) {
        return res.status(400).json({ success: false, error: 'This time slot is no longer available.' });
      }
      throw dbErr;
    }

    // Notify receptionist & branch admin
    const staff = await User.find({
      clinic: patient.clinic,
      role: { $in: ['RECEPTIONIST', 'BRANCH_ADMIN'] },
      branch: patient.primaryBranch || therapist.branch
    });

    const formattedDate = apptDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    const formattedTime = formatTime12Hour(startTime);
    const notifMsg = `New Appointment Request: ${patient.name} requested an appointment with Dr. ${therapist.name} on ${formattedDate} at ${formattedTime}.`;

    const notificationsToCreate = staff.map(member => ({
      clinic: patient.clinic,
      recipient: member._id,
      recipientType: 'User',
      message: notifMsg,
      type: 'Appointment',
      status: 'Unread'
    }));

    if (notificationsToCreate.length > 0) {
      await Notification.insertMany(notificationsToCreate);
    }

    res.status(201).json({ success: true, data: appointment });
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
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment request not found' });
    }

    if (appointment.patient.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to update this request' });
    }

    const apptDate = new Date(selectedDate);
    const startHour = String(apptDate.getUTCHours()).padStart(2, '0');
    const startMin = String(apptDate.getUTCMinutes()).padStart(2, '0');
    const startTime = `${startHour}:${startMin}`;

    const endApptDate = new Date(apptDate.getTime() + 30 * 60000);
    const endHour = String(endApptDate.getUTCHours()).padStart(2, '0');
    const endMin = String(endApptDate.getUTCMinutes()).padStart(2, '0');
    const endTime = `${endHour}:${endMin}`;

    const dateOnly = new Date(Date.UTC(apptDate.getUTCFullYear(), apptDate.getUTCMonth(), apptDate.getUTCDate()));
    const dateOnlyStr = dateOnly.toISOString().split('T')[0];

    const slotKey = `${appointment.therapist}_${dateOnlyStr}_${startTime}`;

    // Update appointment date and set state back to REQUESTED
    appointment.date = apptDate;
    appointment.startTime = startTime;
    appointment.endTime = endTime;
    appointment.status = 'REQUESTED';
    appointment.slotKey = slotKey;

    try {
      await appointment.save();
    } catch (dbErr) {
      if (dbErr.code === 11000 || dbErr.message.includes('E11000')) {
        return res.status(400).json({ success: false, error: 'This time slot is no longer available.' });
      }
      throw dbErr;
    }

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Schedule/Approve appointment request (For compatibility with old dashboard endpoint)
// @route   POST /api/v1/appointments/requests/:id/schedule
// @access  Private (Staff only)
exports.scheduleAppointmentRequest = async (req, res, next) => {
  const { slotStart } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('therapist', 'name')
      .populate('patient', 'name');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    if (appointment.clinic.toString() !== req.user.clinic.toString()) {
      return res.status(403).json({ success: false, error: 'Access denied: Tenant clinic mismatch' });
    }

    if (slotStart) {
      const apptDate = new Date(slotStart);
      const startHour = String(apptDate.getUTCHours()).padStart(2, '0');
      const startMin = String(apptDate.getUTCMinutes()).padStart(2, '0');
      const startTime = `${startHour}:${startMin}`;

      const endApptDate = new Date(apptDate.getTime() + 30 * 60000);
      const endHour = String(endApptDate.getUTCHours()).padStart(2, '0');
      const endMin = String(endApptDate.getUTCMinutes()).padStart(2, '0');
      const endTime = `${endHour}:${endMin}`;

      const dateOnly = new Date(Date.UTC(apptDate.getUTCFullYear(), apptDate.getUTCMonth(), apptDate.getUTCDate()));
      const dateOnlyStr = dateOnly.toISOString().split('T')[0];

      appointment.date = apptDate;
      appointment.startTime = startTime;
      appointment.endTime = endTime;
      appointment.slotKey = `${appointment.therapist._id}_${dateOnlyStr}_${startTime}`;
    }

    appointment.status = 'Scheduled';
    appointment.approvedAt = new Date();
    appointment.approvedBy = req.user.id;
    await appointment.save();

    // Create Notification for the Patient
    const formattedDate = appointment.date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    const formattedTime = formatTime12Hour(appointment.startTime);
    
    const isRescheduled = !!req.body.slotStart;
    const notifMsg = isRescheduled
      ? `Appointment Rescheduled: Your request has been rescheduled with Dr. ${appointment.therapist.name} for ${formattedDate} at ${formattedTime}.`
      : `Appointment Confirmed: Your appointment with Dr. ${appointment.therapist.name} is confirmed for ${formattedDate} at ${formattedTime}.`;

    await Notification.create({
      clinic: appointment.clinic,
      recipient: appointment.patient ? (appointment.patient._id || appointment.patient) : null,
      recipientType: 'Patient',
      message: notifMsg,
      type: 'Appointment',
      status: 'Unread'
    });

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject appointment request (For compatibility with old dashboard endpoint)
// @route   POST /api/v1/appointments/requests/:id/reject
// @access  Private (Staff only)
exports.rejectAppointmentRequest = async (req, res, next) => {
  const { reason } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('therapist', 'name')
      .populate('patient', 'name');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    if (appointment.clinic.toString() !== req.user.clinic.toString()) {
      return res.status(403).json({ success: false, error: 'Access denied: Tenant clinic mismatch' });
    }

    appointment.status = 'REJECTED';
    appointment.slotKey = undefined; // release slot
    appointment.rejectionReason = reason;
    appointment.suggestedDates = req.body.suggestedDates || [];
    await appointment.save();

    // Create Notification for the Patient
    await Notification.create({
      clinic: appointment.clinic,
      recipient: appointment.patient ? (appointment.patient._id || appointment.patient) : null,
      recipientType: 'Patient',
      message: `Appointment Request Declined: Your requested appointment could not be confirmed.${reason ? ` Reason: ${reason}` : ''}`,
      type: 'Appointment',
      status: 'Unread'
    });

    res.status(200).json({ success: true, data: appointment });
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

// @desc    Get therapist available dates (next 7 days, having >= 1 free slot)
// @route   GET /api/v1/appointments/therapists/:therapistId/available-dates
// @access  Private
exports.getTherapistAvailableDates = async (req, res, next) => {
  const { therapistId } = req.params;

  try {
    const availableDates = [];
    const today = new Date();
    const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));

    // Check next 7 days starting today
    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(todayUTC);
      checkDate.setUTCDate(todayUTC.getUTCDate() + i);

      const dateStr = checkDate.toISOString().split('T')[0];
      const slots = await getSlotsForDate(therapistId, dateStr, true);
      const hasFreeSlot = slots.some(s => s.available);

      if (hasFreeSlot) {
        availableDates.push(dateStr);
      }
    }

    res.status(200).json({ success: true, data: availableDates });
  } catch (err) {
    next(err);
  }
};
