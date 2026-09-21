const TherapistAvailability = require('../../models/TherapistAvailability');

// @desc    Get all availability slots for the logged-in therapist
// @route   GET /api/v1/therapist/availability
// @access  Private (Therapist only)
exports.getMyAvailability = async (req, res, next) => {
  try {
    if (req.user.role !== 'THERAPIST') {
      return res.status(403).json({ success: false, error: 'Only therapists can manage their availability' });
    }

    const { date } = req.query; // Optional YYYY-MM-DD
    const filter = { therapist: req.user.id };

    if (date) {
      const dateStr = date.split('T')[0];
      const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
      const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);
      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const availability = await TherapistAvailability.find(filter).sort({ date: 1, startTime: 1 });
    res.status(200).json({ success: true, count: availability.length, data: availability });
  } catch (err) {
    next(err);
  }
};

// @desc    Save therapist availability slots (supports single date or bulk weekly slots)
// @route   POST /api/v1/therapist/availability
// @access  Private (Therapist only)
exports.saveAvailability = async (req, res, next) => {
  try {
    if (req.user.role !== 'THERAPIST') {
      return res.status(403).json({ success: false, error: 'Only therapists can manage their availability' });
    }

    const { date, slots, availability, clearDates } = req.body;
    const therapistId = req.user.id;
    const clinicId = req.user.clinic;
    const branchId = req.user.branch;

    if (!branchId) {
      return res.status(400).json({ success: false, error: 'Therapist must be assigned to a branch office' });
    }

    let recordsToCreate = [];
    let datesToClear = new Set();

    if (Array.isArray(clearDates) && clearDates.length > 0) {
      clearDates.forEach(dStr => {
        const dateStr = dStr.split('T')[0];
        const d = new Date(`${dateStr}T00:00:00.000Z`);
        datesToClear.add(d.getTime());
      });
    }

    if (date && Array.isArray(slots)) {
      // Day-by-day save
      const dateStr = date.split('T')[0];
      const targetDate = new Date(`${dateStr}T00:00:00.000Z`);
      datesToClear.add(targetDate.getTime());

      slots.forEach(slot => {
        recordsToCreate.push({
          therapist: therapistId,
          clinic: clinicId,
          branch: branchId,
          date: targetDate,
          startTime: slot.startTime,
          endTime: slot.endTime
        });
      });
    } else if (Array.isArray(availability)) {
      // Bulk weekly save
      availability.forEach(item => {
        const dateStr = item.date.split('T')[0];
        const itemDate = new Date(`${dateStr}T00:00:00.000Z`);
        datesToClear.add(itemDate.getTime());

        recordsToCreate.push({
          therapist: therapistId,
          clinic: clinicId,
          branch: branchId,
          date: itemDate,
          startTime: item.startTime,
          endTime: item.endTime
        });
      });
    } else {
      return res.status(400).json({ success: false, error: 'Invalid payload: Specify date & slots, or availability array' });
    }

    // Clear existing slots for all unique dates in the list
    for (const timeVal of datesToClear) {
      const clearDate = new Date(timeVal);
      const startOfDay = new Date(clearDate);
      startOfDay.setUTCHours(0, 0, 0, 0);
      const endOfDay = new Date(clearDate);
      endOfDay.setUTCHours(23, 59, 59, 999);

      await TherapistAvailability.deleteMany({
        therapist: therapistId,
        date: { $gte: startOfDay, $lte: endOfDay }
      });
    }

    // Insert new availability slots
    let created = [];
    if (recordsToCreate.length > 0) {
      created = await TherapistAvailability.insertMany(recordsToCreate);
    }

    res.status(200).json({ success: true, count: created.length, data: created });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a single availability slot
// @route   DELETE /api/v1/therapist/availability/:id
// @access  Private (Therapist only)
exports.deleteAvailability = async (req, res, next) => {
  try {
    if (req.user.role !== 'THERAPIST') {
      return res.status(403).json({ success: false, error: 'Only therapists can manage their availability' });
    }

    const slot = await TherapistAvailability.findById(req.params.id);
    if (!slot) {
      return res.status(404).json({ success: false, error: 'Availability slot not found' });
    }

    // Verify ownership
    if (slot.therapist.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to delete this slot' });
    }

    await slot.deleteOne();
    res.status(200).json({ success: true, message: 'Availability slot deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get therapist's repeating weekly schedule (unavailability)
// @route   GET /api/v1/therapist/availability/weekly-schedule
// @access  Private (Therapist only)
exports.getWeeklySchedule = async (req, res, next) => {
  try {
    if (req.user.role !== 'THERAPIST') {
      return res.status(403).json({ success: false, error: 'Only therapists can manage their schedule' });
    }

    const User = require('../../models/User');
    const user = await User.findById(req.user.id).select('weeklyUnavailability');
    if (!user) {
      return res.status(404).json({ success: false, error: 'Therapist not found' });
    }

    res.status(200).json({ success: true, data: user.weeklyUnavailability || [] });
  } catch (err) {
    next(err);
  }
};

// @desc    Save/update therapist's repeating weekly schedule (unavailability)
// @route   POST /api/v1/therapist/availability/weekly-schedule
// @access  Private (Therapist only)
exports.saveWeeklySchedule = async (req, res, next) => {
  try {
    if (req.user.role !== 'THERAPIST') {
      return res.status(403).json({ success: false, error: 'Only therapists can manage their schedule' });
    }

    const { weeklyUnavailability } = req.body;
    if (!Array.isArray(weeklyUnavailability)) {
      return res.status(400).json({ success: false, error: 'weeklyUnavailability array is required' });
    }

    const User = require('../../models/User');
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Therapist not found' });
    }

    user.weeklyUnavailability = weeklyUnavailability;
    await user.save();

    res.status(200).json({ success: true, data: user.weeklyUnavailability });
  } catch (err) {
    next(err);
  }
};

// @desc    Check real-time slot availability for Branch, Therapist, Service, and Date
// @route   GET /api/v1/availability
// @access  Private (Staff & Patients)
exports.checkSlotAvailability = async (req, res, next) => {
  try {
    const { branchId, therapistId, serviceId, date, duration = 60 } = req.query;

    if (!branchId || !date) {
      return res.status(400).json({ success: false, error: 'branchId and date are required' });
    }

    const ClinicBranch = require('../../models/Branch');
    const Holiday = require('../../models/Holiday');
    const User = require('../../models/User');
    const LeaveRequest = require('../../models/LeaveRequest');
    const Appointment = require('../../models/Appointment');
    const Service = require('../../models/Service');

    const branch = await ClinicBranch.findById(branchId);
    if (!branch) {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }

    const targetDate = new Date(date);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayName = dayNames[targetDate.getUTCDay()];

    // 1. Check Branch Operating Hours
    let branchOpen = true;
    let openingTimeStr = '09:00 AM';
    let closingTimeStr = '06:00 PM';

    if (Array.isArray(branch.operatingHoursSchedule) && branch.operatingHoursSchedule.length > 0) {
      const schedule = branch.operatingHoursSchedule.find(s => s.day === dayName);
      if (schedule) {
        branchOpen = schedule.isOpen;
        openingTimeStr = schedule.openingTime || '09:00 AM';
        closingTimeStr = schedule.closingTime || '06:00 PM';
      }
    } else if (dayName === 'Sunday') {
      branchOpen = false;
    }

    if (!branchOpen) {
      return res.status(200).json({
        success: true,
        data: {
          isOpen: false,
          isHoliday: false,
          reason: `Branch is closed on ${dayName}s`,
          slots: []
        }
      });
    }

    // 2. Check Branch Holiday
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const holiday = await Holiday.findOne({
      branch: branchId,
      date: { $gte: startOfDay, $lte: endOfDay }
    });

    if (holiday) {
      return res.status(200).json({
        success: true,
        data: {
          isOpen: false,
          isHoliday: true,
          holidayName: holiday.name,
          reason: `Branch is closed for holiday: ${holiday.name}`,
          slots: []
        }
      });
    }

    // 3. Check Therapist Working Hours & Leaves
    let therapistLeaves = [];
    let isTherapistOnLeave = false;
    let therapistObj = null;

    if (therapistId) {
      therapistObj = await User.findById(therapistId);
      if (therapistObj) {
        if (therapistObj.therapistStatus === 'Inactive' || therapistObj.status === 'Suspended') {
          return res.status(200).json({
            success: true,
            data: {
              isOpen: false,
              isHoliday: false,
              reason: 'Therapist is currently inactive',
              slots: []
            }
          });
        }

        const approvedLeave = await LeaveRequest.findOne({
          branch: branchId,
          staff: therapistId,
          status: 'Approved',
          fromDate: { $lte: endOfDay },
          toDate: { $gte: startOfDay }
        });

        if (approvedLeave || therapistObj.therapistStatus === 'On Leave') {
          isTherapistOnLeave = true;
        }
      }
    }

    if (isTherapistOnLeave) {
      return res.status(200).json({
        success: true,
        data: {
          isOpen: false,
          isHoliday: false,
          isTherapistOnLeave: true,
          reason: 'Therapist is on approved leave for this date',
          slots: []
        }
      });
    }

    // 4. Existing Appointments on this date
    const appointmentFilter = {
      branch: branchId,
      date: { $gte: startOfDay, $lte: endOfDay },
      status: { $nin: ['Cancelled', 'CANCELLED'] }
    };
    if (therapistId) {
      appointmentFilter.therapist = therapistId;
    }

    const existingAppointments = await Appointment.find(appointmentFilter);
    const bookedTimeSlots = new Set(existingAppointments.map(a => a.startTime));

    // 5. Generate Time Slots Grid
    const standardSlots = [
      '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
      '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
    ];

    const slots = standardSlots.map(time => {
      const isBooked = bookedTimeSlots.has(time);
      return {
        time,
        available: !isBooked,
        reason: isBooked ? 'Booked' : 'Available'
      };
    });

    res.status(200).json({
      success: true,
      data: {
        isOpen: true,
        isHoliday: false,
        branch: branch.name,
        date: date,
        day: dayName,
        openingTime: openingTimeStr,
        closingTime: closingTimeStr,
        slots
      }
    });
  } catch (err) {
    next(err);
  }
};

