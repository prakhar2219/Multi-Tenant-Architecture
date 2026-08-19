const Notification = require('../../models/Notification');
const jobsService = require('../../services/jobs.service');

// @desc    Get all notifications for logged-in user (Staff gets clinic-wide, Patients get patient-specific)
// @route   GET /api/v1/notifications
// @access  Private
exports.getNotifications = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.userType === 'patient') {
      // Patient gets their own notifications
      filter = { recipient: req.user.id, clinic: req.user.clinic };
    } else {
      // Staff gets all notifications for their clinic
      filter = { clinic: req.user.clinic };
    }

    let notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);



    res.status(200).json({ success: true, count: notifications.length, data: notifications });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
exports.markRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    // Verify tenant
    if (notification.clinic.toString() !== req.user.clinic.toString()) {
      return res.status(403).json({ success: false, error: 'Unauthorized' });
    }

    notification.status = 'Read';
    notification.sentAt = new Date();
    await notification.save();

    res.status(200).json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark all notifications as read for logged-in user
// @route   PUT /api/v1/notifications/mark-all-read
// @access  Private
exports.markAllRead = async (req, res, next) => {
  try {
    let query = { clinic: req.user.clinic, status: 'Unread' };
    if (req.user.userType === 'patient') {
      query.recipient = req.user.id;
    } else {
      query.recipientType = 'Staff';
    }

    await Notification.updateMany(query, { $set: { status: 'Read', sentAt: new Date() } });

    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};

// @desc    Simulate reminder jobs manually (Trigger notification rules immediately for testing)
// @route   POST /api/v1/notifications/simulate-jobs
// @access  Private/ClinicAdmin, SuperAdmin
exports.simulateJobs = async (req, res, next) => {
  try {
    const apptLogs = await jobsService.checkAppointmentReminders();
    const exLogs = await jobsService.checkDailyExerciseReminders();
    const missedLogs = await jobsService.checkMissedSessionFollowups();

    res.status(200).json({
      success: true,
      message: 'Notification simulation jobs completed successfully',
      logs: {
        appointmentReminders: apptLogs,
        dailyExerciseReminders: exLogs,
        missedSessionFollowups: missedLogs
      }
    });
  } catch (err) {
    next(err);
  }
};
