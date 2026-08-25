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
