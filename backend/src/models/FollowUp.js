const mongoose = require('mongoose');

const followUpSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClinicBranch'
  },
  followUpId: {
    type: String,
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
  previousAppointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  lastSessionDate: {
    type: Date
  },
  lastSessionTitle: {
    type: String,
    default: 'Follow-up Session'
  },
  followUpDate: {
    type: Date,
    required: true
  },
  type: {
    type: String,
    enum: ['Therapy', 'Consultation', 'Assessment', 'Follow-up Call'],
    default: 'Therapy'
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Overdue', 'Cancelled'],
    default: 'Pending'
  },
  notes: {
    type: String,
    default: ''
  },
  activityLog: [{
    action: { type: String, required: true },
    date: { type: Date, default: Date.now },
    performedBy: { type: String, default: 'Receptionist' },
    details: { type: String, default: '' }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

followUpSchema.index({ clinic: 1, branch: 1, status: 1 });
followUpSchema.index({ followUpId: 1 });

module.exports = mongoose.model('FollowUp', followUpSchema);
