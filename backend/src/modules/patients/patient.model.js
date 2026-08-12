const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const medicalConditionSchema = new mongoose.Schema({
  condition: String,
  notes: String,
  dateOfOnset: Date
});

const patientSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  primaryBranch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClinicBranch'
  },
  assignedTherapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Must be a Therapist
  },
  name: {
    type: String,
    required: [true, 'Please add a patient name']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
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
  phone: String,
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  medicalHistory: [medicalConditionSchema],
  injuryNotes: String,
  allergies: {
    type: String,
    default: ''
  },
  currentMedications: {
    type: String,
    default: ''
  },
  previousInjuries: {
    type: String,
    default: ''
  },
  relevantClinicalInfo: {
    type: String,
    default: ''
  },
  medicalDocuments: [{
    title: { type: String, required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  }],
  treatmentPlan: {
    condition: { type: String, default: '' },
    goals: { type: String, default: '' },
    frequency: { type: String, default: '' },
    duration: { type: String, default: '' },
    status: { type: String, enum: ['Active', 'Completed', 'None'], default: 'None' }
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Completed'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Enforce unique email per clinic tenant
patientSchema.index({ clinic: 1, email: 1 }, { unique: true });
patientSchema.index({ clinic: 1, primaryBranch: 1 });

// Encrypt password using bcrypt
patientSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
patientSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Patient', patientSchema);
