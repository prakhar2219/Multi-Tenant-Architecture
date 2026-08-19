const mongoose = require('mongoose');

const therapistAvailabilitySchema = new mongoose.Schema({
  therapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClinicBranch',
    required: true
  },
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for query performance
therapistAvailabilitySchema.index({ clinic: 1, branch: 1, date: 1 });
therapistAvailabilitySchema.index({ therapist: 1, date: 1 });

module.exports = mongoose.model('TherapistAvailability', therapistAvailabilitySchema);
