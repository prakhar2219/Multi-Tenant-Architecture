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
