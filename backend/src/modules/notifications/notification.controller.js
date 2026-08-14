const Notification = require('./notification.model');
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

    if (notifications.length === 0 && req.user.userType === 'patient') {
      // Seed default mockup notifications
      const today9AM = new Date(); today9AM.setHours(9, 0, 0, 0);
      const today845AM = new Date(); today845AM.setHours(8, 45, 0, 0);
      const today830AM = new Date(); today830AM.setHours(8, 30, 0, 0);
      const yesterday615PM = new Date(); yesterday615PM.setDate(yesterday615PM.getDate() - 1); yesterday615PM.setHours(18, 15, 0, 0);
      const yesterday1120AM = new Date(); yesterday1120AM.setDate(yesterday1120AM.getDate() - 1); yesterday1120AM.setHours(11, 20, 0, 0);

      const seedData = [
        {
          clinic: req.user.clinic,
          recipient: req.user.id,
          recipientType: 'Patient',
          type: 'Appointment',
          status: 'Unread',
          message: 'You have an appointment with Dr. Rahul Sharma tomorrow at 10:30 AM.',
          createdAt: today9AM
        },
        {
          clinic: req.user.clinic,
          recipient: req.user.id,
          recipientType: 'Patient',
          type: 'Payment',
          status: 'Unread',
          message: 'Your payment of ₹500 for the appointment on 19 Aug 2025 was successful.',
          createdAt: today845AM
        },
        {
          clinic: req.user.clinic,
          recipient: req.user.id,
          recipientType: 'Patient',
          type: 'Exercise',
          status: 'Unread',
          message: "Don't forget to complete your assigned exercises for today.",
          createdAt: today830AM
        },
        {
          clinic: req.user.clinic,
          recipient: req.user.id,
          recipientType: 'Patient',
          type: 'Payment',
          status: 'Read',
          message: 'Your invoice #INV1024 for the appointment on 19 Aug 2025 is ready.',
          createdAt: yesterday615PM
        },
        {
          clinic: req.user.clinic,
          recipient: req.user.id,
          recipientType: 'Patient',
          type: 'Appointment',
          status: 'Read',
          message: 'Your appointment with Dr. Neha Verma on 22 Aug 2025 at 02:00 PM is confirmed.',
          createdAt: yesterday1120AM
        },
        {
          clinic: req.user.clinic,
          recipient: req.user.id,
          recipientType: 'Patient',
          type: 'Payment',
          status: 'Read',
          message: 'We have received your payment of ₹500 for the appointment on 10 Aug 2025.',
          createdAt: new Date('2025-08-10T16:30:00')
        },
        {
          clinic: req.user.clinic,
          recipient: req.user.id,
          recipientType: 'Patient',
          type: 'System',
          status: 'Read',
          message: 'Stay hydrated and keep doing your exercises regularly for better results!',
          createdAt: new Date('2025-08-10T09:00:00')
        }
      ];

      await Notification.insertMany(seedData);
      
      // Fetch again
      notifications = await Notification.find(filter)
        .sort({ createdAt: -1 })
        .limit(50);
    }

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
