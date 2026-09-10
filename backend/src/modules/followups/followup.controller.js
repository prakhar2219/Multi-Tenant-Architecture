const FollowUp = require('../../models/FollowUp');
const Patient = require('../../models/Patient');
const Appointment = require('../../models/Appointment');
const scopeService = require('../../services/scope.service');

// @desc    Get all follow-ups for clinic/branch
// @route   GET /api/v1/followups
// @access  Private (Staff only)
exports.getFollowUps = async (req, res, next) => {
  try {
    const filter = scopeService.getAppointmentsFilter(req.user);

    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    if (req.query.therapist && req.query.therapist !== 'All') {
      filter.therapist = req.query.therapist;
    }
    if (req.query.type && req.query.type !== 'All') {
      filter.type = req.query.type;
    }
    if (req.query.startDate && req.query.endDate) {
      filter.followUpDate = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    let followUps = await FollowUp.find(filter)
      .populate('patient', 'name phone email profilePic')
      .populate('therapist', 'name specialization domain designation profilePic')
      .populate('previousAppointment')
      .populate('appointment')
      .sort({ followUpDate: -1 });

    // Client/query search filter
    if (req.query.search) {
      const q = req.query.search.toLowerCase();
      followUps = followUps.filter(f => {
        const pName = f.patient?.name?.toLowerCase() || '';
        const pPhone = f.patient?.phone?.toLowerCase() || '';
        const fId = f.followUpId?.toLowerCase() || '';
        const notes = f.notes?.toLowerCase() || '';
        const tName = f.therapist?.name?.toLowerCase() || '';
        return pName.includes(q) || pPhone.includes(q) || fId.includes(q) || notes.includes(q) || tName.includes(q);
      });
    }

    // Auto-compute Overdue status for past pending follow-ups
    const now = new Date();
    followUps = followUps.map(f => {
      const fObj = f.toObject();
      if (fObj.status === 'Pending' && new Date(fObj.followUpDate) < now) {
        fObj.isOverdue = true;
      }
      return fObj;
    });

    res.status(200).json({
      success: true,
      count: followUps.length,
      data: followUps
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a follow-up
// @route   POST /api/v1/followups
// @access  Private (Staff only)
exports.createFollowUp = async (req, res, next) => {
  const { patient, therapist, followUpDate, type, notes, lastSessionDate, lastSessionTitle } = req.body;

  try {
    const timestamp = Date.now().toString().slice(-6);
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const followUpId = `FU-${dateStr}-${timestamp.slice(-3)}`;

    const followUp = await FollowUp.create({
      clinic: req.user.clinic,
      branch: req.user.branch || null,
      followUpId,
      patient,
      therapist,
      followUpDate: new Date(followUpDate),
      type: type || 'Therapy',
      notes: notes || '',
      lastSessionDate: lastSessionDate ? new Date(lastSessionDate) : new Date(),
      lastSessionTitle: lastSessionTitle || 'Follow-up Session',
      status: 'Pending',
      activityLog: [{
        action: 'Follow-up created',
        date: new Date(),
        performedBy: req.user.name || 'Receptionist',
        details: `Created follow-up for ${type || 'Therapy'}`
      }]
    });

    const populated = await FollowUp.findById(followUp._id)
      .populate('patient', 'name phone email profilePic')
      .populate('therapist', 'name specialization domain designation profilePic');

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Reschedule a follow-up
// @route   PATCH /api/v1/followups/:id/reschedule
// @access  Private (Staff only)
exports.rescheduleFollowUp = async (req, res, next) => {
  const { newDate, reason } = req.body;

  try {
    const followUp = await FollowUp.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!followUp) {
      return res.status(404).json({ success: false, error: 'Follow-up not found' });
    }

    const prevDateFormatted = new Date(followUp.followUpDate).toLocaleString();
    followUp.followUpDate = new Date(newDate);
    if (followUp.status === 'Overdue') {
      followUp.status = 'Pending';
    }

    followUp.activityLog.push({
      action: 'Follow-up rescheduled',
      date: new Date(),
      performedBy: req.user.name || 'Receptionist',
      details: `Rescheduled from ${prevDateFormatted} to ${new Date(newDate).toLocaleString()}${reason ? ` (Reason: ${reason})` : ''}`
    });

    await followUp.save();

    const populated = await FollowUp.findById(followUp._id)
      .populate('patient', 'name phone email profilePic')
      .populate('therapist', 'name specialization domain designation profilePic');

    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark follow-up as completed
// @route   PATCH /api/v1/followups/:id/complete
// @access  Private (Staff only)
exports.completeFollowUp = async (req, res, next) => {
  try {
    const followUp = await FollowUp.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!followUp) {
      return res.status(404).json({ success: false, error: 'Follow-up not found' });
    }

    followUp.status = 'Completed';
    followUp.activityLog.push({
      action: 'Follow-up completed',
      date: new Date(),
      performedBy: req.user.name || 'Receptionist',
      details: 'Marked as completed by Receptionist'
    });

    await followUp.save();

    const populated = await FollowUp.findById(followUp._id)
      .populate('patient', 'name phone email profilePic')
      .populate('therapist', 'name specialization domain designation profilePic');

    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel follow-up
// @route   PATCH /api/v1/followups/:id/cancel
// @access  Private (Staff only)
exports.cancelFollowUp = async (req, res, next) => {
  const { reason } = req.body;
  try {
    const followUp = await FollowUp.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!followUp) {
      return res.status(404).json({ success: false, error: 'Follow-up not found' });
    }

    followUp.status = 'Cancelled';
    followUp.activityLog.push({
      action: 'Follow-up cancelled',
      date: new Date(),
      performedBy: req.user.name || 'Receptionist',
      details: `Cancelled by Receptionist${reason ? ` (Reason: ${reason})` : ''}`
    });

    await followUp.save();

    const populated = await FollowUp.findById(followUp._id)
      .populate('patient', 'name phone email profilePic')
      .populate('therapist', 'name specialization domain designation profilePic');

    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};
