const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['SUPER_ADMIN', 'CLINIC_ADMIN', 'BRANCH_ADMIN', 'THERAPIST', 'RECEPTIONIST'],
    required: [true, 'Please specify a role']
  },
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    // Not required for Super Admin
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClinicBranch'
  },
  phone: String,
  domain: {
    type: String,
    default: ''
  },
  aboutMe: {
    type: String,
    default: ''
  },
  qualification: {
    type: String,
    default: ''
  },
  licenseNumber: {
    type: String,
    default: ''
  },
  experience: {
    type: String,
    default: ''
  },
  website: {
    type: String,
    default: ''
  },
  profilePic: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended'],
    default: 'Active'
  },
  designation: {
    type: String,
    default: 'Physiotherapist'
  },
  specialization: {
    type: String,
    default: 'Orthopedic'
  },
  workingHours: {
    type: String,
    default: '9:00 AM – 5:00 PM'
  },
  workingDays: {
    type: String,
    default: 'Mon – Sat'
  },
  therapistStatus: {
    type: String,
    enum: ['Active', 'On Leave', 'Inactive'],
    default: 'Active'
  },
  appointmentFee: {
    type: Number,
    default: 0
  },
  title: {
    type: String,
    default: 'Dr.'
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: 'Female'
  },
  sessionDuration: {
    type: Number,
    default: 60
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  languages: {
    type: [String],
    default: ['English', 'Hindi']
  },
  servicesOffered: [{
    name: { type: String, required: true },
    duration: { type: Number, default: 60 },
    fee: { type: Number, default: 1000 },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
  }],
  weeklySchedule: [{
    day: { type: String, required: true },
    startTime: { type: String, default: '9:00 AM' },
    endTime: { type: String, default: '5:00 PM' },
    breakTime: { type: String, default: '1:00 PM – 2:00 PM' },
    breakStart: { type: String, default: '1:00 PM' },
    breakEnd: { type: String, default: '2:00 PM' },
    isWorking: { type: Boolean, default: true }
  }],
  leaves: [{
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: { type: String, default: 'Personal' },
    leaveType: { type: String, default: 'Personal' },
    status: { type: String, enum: ['Pending', 'Approved', 'On Leave', 'Rejected', 'Cancelled'], default: 'Approved' },
    appliedAt: { type: Date, default: Date.now }
  }],
  activityLogs: [{
    action: { type: String, required: true },
    performedBy: { type: String, default: 'Branch Admin' },
    details: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
  }],
  weeklyUnavailability: {
    type: [{
      dayOfWeek: {
        type: Number,
        required: true
      },
      startTime: {
        type: String,
        required: true
      },
      endTime: {
        type: String,
        required: true
      }
    }],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for multi-tenancy performance
userSchema.index({ clinic: 1, branch: 1, role: 1 });

// Encrypt password using bcrypt
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
