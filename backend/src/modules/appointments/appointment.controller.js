const Appointment = require('../../models/Appointment');
const Patient = require('../../models/Patient');
const User = require('../../models/User');
const ClinicBranch = require('../../models/Branch');
const scopeService = require('../../services/scope.service');
const TherapistAvailability = require('../../models/TherapistAvailability');
const Notification = require('../../models/Notification');
const LeaveRequest = require('../../models/LeaveRequest');
const Holiday = require('../../models/Holiday');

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
    if (req.query.startDate && req.query.endDate) {
      filter.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    } else if (req.query.date) {
      const dateStr = req.query.date.split('T')[0];
      const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
      const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const appointments = await Appointment.find(filter)
      .populate('patient')
      .populate('therapist', 'name role appointmentFee profilePic')
      .populate('branch', 'name address')
      .sort({ date: 1, startTime: 1 });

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
  const {
    patient,
    therapist,
    branch,
    date,
    duration,
    notes,
    service,
    startTime,
    endTime,
    appointmentFee,
    paymentStatus,
    paymentMethod,
    status
  } = req.body;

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

    if (therapistObj.therapistStatus === 'Inactive' || therapistObj.status === 'Suspended') {
      return res.status(400).json({ success: false, error: 'Cannot book appointment: Therapist is currently inactive' });
    }

    // Check branch operating hours and holidays
    const apptDate = new Date(date);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const apptDayName = dayNames[apptDate.getUTCDay()];

    if (Array.isArray(branchObj.operatingHoursSchedule) && branchObj.operatingHoursSchedule.length > 0) {
      const daySchedule = branchObj.operatingHoursSchedule.find(s => s.day === apptDayName);
      if (daySchedule && !daySchedule.isOpen) {
        return res.status(400).json({ success: false, error: `Cannot book appointment: Branch is closed on ${apptDayName}s` });
      }
    }

    const startOfApptDay = new Date(apptDate);
    startOfApptDay.setHours(0, 0, 0, 0);
    const endOfApptDay = new Date(apptDate);
    endOfApptDay.setHours(23, 59, 59, 999);

    const branchHoliday = await Holiday.findOne({
      branch: resolvedBranchId,
      date: { $gte: startOfApptDay, $lte: endOfApptDay }
    });

    if (branchHoliday) {
      return res.status(400).json({ success: false, error: `Cannot book appointment: Branch is closed for holiday (${branchHoliday.name})` });
    }

    const approvedLeaveRecord = await LeaveRequest.findOne({
      branch: resolvedBranchId,
      staff: therapist,
      status: 'Approved',
      fromDate: { $lte: endOfApptDay },
      toDate: { $gte: startOfApptDay },
    });

    const isTherapistOnLeave = (therapistObj.therapistStatus === 'On Leave') || !!approvedLeaveRecord || (
      Array.isArray(therapistObj.leaves) && therapistObj.leaves.some(l => {
        if (l.status !== 'Approved' && l.status !== 'On Leave') return false;
        const lStart = new Date(l.startDate);
        const lEnd = new Date(l.endDate);
        lStart.setHours(0, 0, 0, 0);
        lEnd.setHours(23, 59, 59, 999);
        return apptDate >= lStart && apptDate <= lEnd;
      })
    );

    if (isTherapistOnLeave) {
      return res.status(400).json({ success: false, error: 'Cannot book appointment: Therapist is on approved leave for this date' });
    }

    const feeToUse = (appointmentFee !== undefined && appointmentFee !== null && appointmentFee !== '')
      ? Number(appointmentFee)
      : (therapistObj.appointmentFee || 0);

    // 4. Create booking
    const appointment = await Appointment.create({
      clinic: req.user.clinic,
      branch: resolvedBranchId,
      patient,
      therapist,
      date,
      duration: duration || 30,
      service: service || 'General Consultation',
      startTime: startTime || '',
      endTime: endTime || '',
      appointmentFee: feeToUse,
      paymentStatus: paymentStatus || 'Unpaid',
      paymentMethod: paymentMethod || 'none',
      status: status || 'CONFIRMED',
      notes
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patient')
      .populate('therapist', 'name role appointmentFee profilePic')
      .populate('branch', 'name address');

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
      .populate('patient')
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
    appointment.slotKey = undefined; // release slot
    await appointment.save();

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve an appointment request
// @route   PATCH /api/v1/appointments/:id/approve
// @access  Private (Staff only)
exports.approveAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('therapist', 'name')
      .populate('patient', 'name');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    if (!['SUPER_ADMIN', 'CLINIC_ADMIN', 'BRANCH_ADMIN', 'RECEPTIONIST'].includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Unauthorized to approve appointments' });
    }

    appointment.status = 'CONFIRMED';
    appointment.approvedAt = new Date();
    appointment.approvedBy = req.user.id;
    await appointment.save();

    // Create Notification for the Patient
    const formattedDate = appointment.date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    const formattedTime = formatTime12Hour(appointment.startTime);
    
    await Notification.create({
      clinic: appointment.clinic,
      recipient: appointment.patient ? (appointment.patient._id || appointment.patient) : null,
      recipientType: 'Patient',
      message: `Appointment Confirmed: Your appointment with Dr. ${appointment.therapist.name} is confirmed for ${formattedDate} at ${formattedTime}.`,
      type: 'Appointment',
      status: 'Unread'
    });

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Reject an appointment request
// @route   PATCH /api/v1/appointments/:id/reject
// @access  Private (Staff only)
exports.rejectAppointment = async (req, res, next) => {
  const { reason } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('therapist', 'name')
      .populate('patient', 'name');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    if (!['SUPER_ADMIN', 'CLINIC_ADMIN', 'BRANCH_ADMIN', 'RECEPTIONIST'].includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Unauthorized to reject appointments' });
    }

    appointment.status = 'REJECTED';
    appointment.slotKey = undefined; // release slot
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

// @desc    Reschedule an appointment
// @route   PATCH /api/v1/appointments/:id/reschedule
// @access  Private (Staff only)
exports.rescheduleAppointment = async (req, res, next) => {
  const { date, startTime, duration } = req.body; // e.g. YYYY-MM-DD, "10:00"

  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('therapist', 'name weeklyUnavailability')
      .populate('patient', 'name');
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    if (!['SUPER_ADMIN', 'CLINIC_ADMIN', 'BRANCH_ADMIN', 'RECEPTIONIST'].includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Unauthorized to reschedule appointments' });
    }

    const cleanDateStr = date.split('T')[0];
    const apptDate = new Date(`${cleanDateStr}T00:00:00.000Z`);
    const [hours, minutes] = startTime.split(':').map(Number);
    apptDate.setUTCHours(hours, minutes, 0, 0);

    const endApptDate = new Date(apptDate.getTime() + (duration || 30) * 60000);
    const endHour = String(endApptDate.getUTCHours()).padStart(2, '0');
    const endMin = String(endApptDate.getUTCMinutes()).padStart(2, '0');
    const endTime = `${endHour}:${endMin}`;

    const dateOnly = new Date(Date.UTC(apptDate.getUTCFullYear(), apptDate.getUTCMonth(), apptDate.getUTCDate()));
    const dateOnlyStr = dateOnly.toISOString().split('T')[0];

    // Check therapist availability for this slot (reversed: record existence means blocked/unavailable)
    const availability = await TherapistAvailability.findOne({
      therapist: appointment.therapist._id,
      date: dateOnly,
      startTime,
      endTime
    });
    
    // Check repeating weekly schedule (unavailability)
    const dayOfWeek = dateOnly.getUTCDay();
    const isWeeklyBlocked = appointment.therapist.weeklyUnavailability && appointment.therapist.weeklyUnavailability.some(
      w => w.dayOfWeek === dayOfWeek && w.startTime === startTime
    );
    
    if (availability || isWeeklyBlocked) {
      return res.status(400).json({ success: false, error: 'Therapist is not available at the selected slot' });
    }

    const newSlotKey = `${appointment.therapist._id}_${dateOnlyStr}_${startTime}`;

    // Atomically check and reserve the new slot by updating the record
    appointment.date = apptDate;
    appointment.startTime = startTime;
    appointment.endTime = endTime;
    appointment.duration = duration || 30;
    appointment.status = 'Scheduled';
    appointment.slotKey = newSlotKey;

    try {
      await appointment.save();
    } catch (dbErr) {
      if (dbErr.code === 11000 || dbErr.message.includes('E11000')) {
        return res.status(400).json({ success: false, error: 'This time slot is no longer available.' });
      }
      throw dbErr;
    }

    // Create Notification for the Patient
    const formattedDate = apptDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    const formattedTime = formatTime12Hour(startTime);

    await Notification.create({
      clinic: appointment.clinic,
      recipient: appointment.patient ? (appointment.patient._id || appointment.patient) : null,
      recipientType: 'Patient',
      message: `Appointment Rescheduled: Your appointment has been rescheduled to ${formattedDate} at ${formattedTime}.`,
      type: 'Appointment',
      status: 'Unread'
    });

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Check in an appointment
// @route   POST /api/v1/appointments/:id/check-in
// @access  Private (Receptionist/Admin)
exports.checkInAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name')
      .populate('therapist', 'name')
      .populate('branch', 'name');

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    // Verify appointment belongs to receptionist's branch (if role is not SUPER_ADMIN/CLINIC_ADMIN)
    if (['RECEPTIONIST', 'BRANCH_ADMIN'].includes(req.user.role)) {
      const userBranchId = req.user.branch ? (req.user.branch._id || req.user.branch.id || req.user.branch).toString() : '';
      const apptBranchId = appointment.branch ? appointment.branch._id.toString() : '';
      if (userBranchId !== apptBranchId) {
        return res.status(403).json({ success: false, error: 'Unauthorized: Appointment belongs to another branch' });
      }
    }

    // Verify date is today (or allow in dev/demo)
    const apptDate = new Date(appointment.date);
    const now = new Date();
    const isSameLocalDate = (
      apptDate.getFullYear() === now.getFullYear() &&
      apptDate.getMonth() === now.getMonth() &&
      apptDate.getDate() === now.getDate()
    );
    const apptDateStr = apptDate.toISOString().split('T')[0];
    const todayStr = now.toISOString().split('T')[0];
    if (process.env.NODE_ENV === 'production' && !isSameLocalDate && apptDateStr !== todayStr && !req.query.force) {
      return res.status(400).json({ success: false, error: 'Check-in is only allowed on the scheduled date' });
    }

    // Verify appointment isn't cancelled/rejected
    if (['Cancelled', 'REJECTED'].includes(appointment.status)) {
      return res.status(400).json({ success: false, error: 'Cannot check in a cancelled or rejected appointment' });
    }

    // Verify payment requirement is satisfied (Paid, or override approved)
    const isPaid = appointment.paymentStatus === 'Paid';
    const isOverride = appointment.checkInApprovedWithoutPayment === true;
    if (!isPaid && !isOverride) {
      return res.status(400).json({ success: false, error: 'Cannot check in unpaid appointment. Please collect payment first.' });
    }

    // Verify patient has not already checked in
    if (appointment.checkInStatus === 'CHECKED_IN') {
      return res.status(400).json({ success: false, error: 'Patient is already checked in' });
    }

    // Update check-in fields
    appointment.checkInStatus = 'CHECKED_IN';
    appointment.checkedInAt = new Date();
    appointment.checkedInBy = req.user.id;
    appointment.status = 'Checked In'; // Update main status to Checked In
    
    await appointment.save();

    // Create Notification for the Patient
    try {
      await Notification.create({
        clinic: appointment.clinic,
        recipient: appointment.patient ? (appointment.patient._id || appointment.patient) : null,
        recipientType: 'Patient',
        message: 'You have been checked in successfully.',
        type: 'Appointment',
        status: 'Unread'
      });
    } catch (notifErr) {
      console.error('Failed to create check-in notification:', notifErr.message);
    }

    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    next(err);
  }
};

// @desc    Get therapist's upcoming appointments
// @route   GET /api/v1/appointments/therapist/upcoming
// @access  Private (Therapist only)
exports.getTherapistUpcomingAppointments = async (req, res, next) => {
  try {
    const therapistId = req.user.id;
    
    // Upcoming appointments are those scheduled for today or in the future
    // and whose status is NOT completed, cancelled, or rejected.
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const filter = {
      clinic: req.user.clinic,
      therapist: therapistId,
      date: { $gte: startOfToday },
      status: { $in: ['Scheduled', 'Checked In', 'In Session', 'CONFIRMED', 'REQUESTED'] }
    };

    // If therapist has branch filter
    if (req.user.branch) {
      filter.branch = req.user.branch;
    }

    const appointments = await Appointment.find(filter)
      .populate('patient')
      .populate('therapist', 'name role')
      .populate('branch', 'name')
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};

// @desc    Get therapist's completed appointments
// @route   GET /api/v1/appointments/therapist/completed
// @access  Private (Therapist only)
exports.getTherapistCompletedAppointments = async (req, res, next) => {
  try {
    const therapistId = req.user.id;

    const filter = {
      clinic: req.user.clinic,
      therapist: therapistId,
      status: { $in: ['Completed', 'Cancelled', 'Missed', 'REJECTED'] }
    };

    if (req.user.branch) {
      filter.branch = req.user.branch;
    }

    const appointments = await Appointment.find(filter)
      .populate('patient')
      .populate('therapist', 'name role')
      .populate('branch', 'name')
      .sort({ date: -1, startTime: -1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};
