const mongoose = require('mongoose');

const receptionistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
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
  employeeId: {
    type: String,
    trim: true,
    default: ''
  },
  name: {
    type: String,
    required: [true, 'Please add receptionist name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  profilePic: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Active', 'On Leave', 'Inactive'],
    default: 'Active'
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: 'Handles front desk operations and patient coordination. Trained in appointment scheduling and payments.'
  },
  workingHours: {
    type: String,
    default: '9:00 AM – 5:00 PM'
  },
  workingDays: {
    type: String,
    default: 'Mon – Sat'
  },
  weeklySchedule: [{
    day: { type: String, required: true },
    isWorking: { type: Boolean, default: true },
    startTime: { type: String, default: '09:00 AM' },
    endTime: { type: String, default: '05:00 PM' },
    breakTime: { type: String, default: '1:00 PM – 2:00 PM' },
    breakStart: { type: String, default: '1:00 PM' },
    breakEnd: { type: String, default: '2:00 PM' },
    breaks: [{
      startTime: { type: String, default: '01:00 PM' },
      endTime: { type: String, default: '02:00 PM' }
    }]
  }],
  activityLogs: [{
    action: { type: String, required: true },
    performedBy: { type: String, default: 'Branch Admin' },
    details: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
  }],
  lastLogin: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for branch scoping and search performance
receptionistSchema.index({ clinic: 1, branch: 1, status: 1 });
receptionistSchema.index({ email: 1 });
receptionistSchema.index({ employeeId: 1 });

module.exports = mongoose.model('Receptionist', receptionistSchema);
