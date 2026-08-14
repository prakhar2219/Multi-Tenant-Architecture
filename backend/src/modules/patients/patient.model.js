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
  profileImage: {
    type: String,
    default: ''
  },
  dob: {
    type: String,
    default: '22 Nov 2003'
  },
  gender: {
    type: String,
    default: 'Male'
  },
  bloodGroup: {
    type: String,
    default: 'O+'
  },
  location: {
    type: String,
    default: 'Gurugram, Haryana'
  },
  address: {
    type: String,
    default: 'MG Road, Gurugram, Haryana'
  },
  city: {
    type: String,
    default: 'Gurugram'
  },
  stateVal: {
    type: String,
    default: 'Haryana'
  },
  pinCode: {
    type: String,
    default: '122001'
  },
  country: {
    type: String,
    default: 'India'
  },
  patientId: String,
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  emergencyContacts: {
    type: [{
      name: String,
      phone: String,
      relationship: String,
      email: String,
      address: String,
      isPrimary: { type: Boolean, default: false }
    }],
    default: []
  },
  notificationPreferences: {
    apptReminders: { type: Boolean, default: true },
    medicalUpdates: { type: Boolean, default: true },
    invoices: { type: Boolean, default: true },
    reminders: { type: Boolean, default: true },
    promotions: { type: Boolean, default: false },
    systemUpdates: { type: Boolean, default: true },
    smsAlerts: { type: Boolean, default: true },
    emailAlerts: { type: Boolean, default: true },
    pushAlerts: { type: Boolean, default: true }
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
  smoking: {
    type: String,
    default: 'Non-smoker'
  },
  alcohol: {
    type: String,
    default: 'Occasionally'
  },
  height: {
    type: String,
    default: '175 cm'
  },
  weight: {
    type: String,
    default: '78 kg'
  },
  pastSurgeries: {
    type: String,
    default: 'None'
  },
  medicalConditions: {
    type: String,
    default: 'Hypertension, Type 2 Diabetes'
  },
  medicalDocuments: [{
    title: { type: String, required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
  }],
  treatmentPlan: {
    condition: { type: String, default: '' },
    goals: { type: String, default: '' },
    approach: { type: String, default: '' },
    frequency: { type: String, default: '' },
    duration: { type: String, default: '' },
    plannedSessions: { type: Number, default: 12 },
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
  if (!this.patientId) {
    this.patientId = 'PT' + Math.floor(100000 + Math.random() * 900000);
  }
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
patientSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Patient', patientSchema);
