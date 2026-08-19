const Appointment = require('../models/Appointment');
const Exercise = require('../models/Exercise');
const Patient = require('../models/Patient');
const Notification = require('../models/Notification');

// Helper to check if a date is today
const isToday = (someDate) => {
  const today = new Date();
  return someDate.getDate() === today.getDate() &&
    someDate.getMonth() === today.getMonth() &&
    someDate.getFullYear() === today.getFullYear();
};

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

// 1. Appointment Reminder (scheduled 1 day from now)
exports.checkAppointmentReminders = async () => {
  console.log('Running Appointment Reminders Job...');
  const logs = [];

  const tomorrowStart = new Date();
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  tomorrowStart.setHours(0, 0, 0, 0);

  const tomorrowEnd = new Date();
  tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
  tomorrowEnd.setHours(23, 59, 59, 999);

  try {
    const tomorrowsAppts = await Appointment.find({
      date: { $gte: tomorrowStart, $lte: tomorrowEnd },
      status: 'Scheduled'
    }).populate('patient');

    for (const appt of tomorrowsAppts) {
      if (!appt.patient) continue;

      // Check if reminder already created
      const existing = await Notification.findOne({
        clinic: appt.clinic,
        recipient: appt.patient._id,
        type: 'Appointment',
        message: { $regex: appt.date.toLocaleDateString() }
      });

      if (!existing) {
        const msg = `Friendly reminder: You have an appointment scheduled with your therapist tomorrow at ${formatTime12Hour(appt.startTime)}.`;
        
        const notif = await Notification.create({
          clinic: appt.clinic,
          recipient: appt.patient._id,
          recipientType: 'Patient',
          message: msg,
          type: 'Appointment',
          scheduledTime: new Date()
        });
        
        logs.push(`Created appointment reminder for patient: ${appt.patient.name}`);
      }
    }
  } catch (err) {
    console.error('Error running appointment reminder job:', err);
  }

  return logs;
};

// 2. Daily Exercise Reminders (for patients who haven't completed their exercise today)
exports.checkDailyExerciseReminders = async () => {
  console.log('Running Daily Exercise Reminders Job...');
  const logs = [];

  try {
    // Find active exercises
    const activeExercises = await Exercise.find().populate('patient');

    for (const ex of activeExercises) {
      if (!ex.patient) continue;

      // Check if patient completed this exercise today
      const completedToday = ex.completionHistory.some(log => isToday(new Date(log.date)));

      if (!completedToday) {
        // Check if reminder already sent today
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        
        const existing = await Notification.findOne({
          clinic: ex.clinic,
          recipient: ex.patient._id,
          type: 'Exercise',
          createdAt: { $gte: startOfDay }
        });

        if (!existing) {
          const msg = `Daily Rehabilitation Reminder: Please don't forget to complete your assigned exercise: "${ex.title}" (${ex.repetitions}) today.`;
          
          await Notification.create({
            clinic: ex.clinic,
            recipient: ex.patient._id,
            recipientType: 'Patient',
            message: msg,
            type: 'Exercise'
          });

          logs.push(`Created daily exercise reminder for patient: ${ex.patient.name} (${ex.title})`);
        }
      }
    }
  } catch (err) {
    console.error('Error running daily exercise reminder job:', err);
  }

  return logs;
};

// 3. Missed Session Follow-up Reminders
exports.checkMissedSessionFollowups = async () => {
  console.log('Running Missed Session Follow-ups Job...');
  const logs = [];

  const checkThreshold = new Date();
  checkThreshold.setHours(checkThreshold.getHours() - 2); // sessions scheduled over 2 hours ago

  try {
    // Find appointments that are past scheduled time, but still marked as 'Scheduled' (or marked 'Missed')
    const missedAppointments = await Appointment.find({
      date: { $lte: checkThreshold },
      status: { $in: ['Scheduled', 'Missed'] }
    }).populate('patient');

    for (const appt of missedAppointments) {
      if (!appt.patient) continue;

      // Update status to Missed if still Scheduled
      if (appt.status === 'Scheduled') {
        appt.status = 'Missed';
        await appt.save();
      }

      // Check if follow-up reminder already created
      const existing = await Notification.findOne({
        clinic: appt.clinic,
        recipient: appt.patient._id,
        type: 'FollowUp'
      });

      if (!existing) {
        const msg = `We missed you! It looks like you missed your scheduled session on ${appt.date.toLocaleDateString()}. Please contact the clinic or use the portal to reschedule your treatment.`;
        
        await Notification.create({
          clinic: appt.clinic,
          recipient: appt.patient._id,
          recipientType: 'Patient',
          message: msg,
          type: 'FollowUp'
        });

        logs.push(`Created missed session follow-up for patient: ${appt.patient.name}`);
      }
    }
  } catch (err) {
    console.error('Error running missed session job:', err);
  }

  return logs;
};
