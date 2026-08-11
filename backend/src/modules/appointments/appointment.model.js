const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClinicBranch',
    required: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Please add a patient']
  },
  therapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please assign a therapist']
  },
  date: {
    type: Date,
    required: [true, 'Please select appointment date and time']
  },
  duration: {
    type: Number, // in minutes
    default: 30
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Cancelled', 'Missed'],
    default: 'Scheduled'
  },
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for calendar queries
appointmentSchema.index({ clinic: 1, branch: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
