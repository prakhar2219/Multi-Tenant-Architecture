const mongoose = require('mongoose');

const appointmentRequestSchema = new mongoose.Schema({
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
    required: true
  },
  therapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requestedDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Scheduled', 'Rejected'],
    default: 'Pending'
  },
  rejectionReason: {
    type: String
  },
  suggestedDates: {
    type: [Date],
    default: []
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexing for faster lookup
appointmentRequestSchema.index({ clinic: 1, branch: 1, status: 1 });
appointmentRequestSchema.index({ patient: 1 });

module.exports = mongoose.model('AppointmentRequest', appointmentRequestSchema);
