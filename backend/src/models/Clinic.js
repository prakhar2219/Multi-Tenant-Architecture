const mongoose = require('mongoose');

const clinicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a clinic name'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Please add a unique clinic code'],
    unique: true,
    uppercase: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended'],
    default: 'Active'
  },
  subscription: {
    type: String,
    enum: ['Free', 'Basic', 'Premium'],
    default: 'Basic'
  },
  email: {
    type: String,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  phone: String,
  address: String,
  website: String,
  timezone: {
    type: String,
    default: 'UTC'
  },
  businessHours: {
    type: mongoose.Schema.Types.Mixed,
    default: {
      monFri: '8 AM - 6 PM',
      sat: '9 AM - 2 PM',
      sun: 'Closed'
    }
  },
  settings: {
    type: mongoose.Schema.Types.Mixed,
    default: {
      defaultApptDuration: 30,
      cancellationPolicy: '24 hours notice',
      bookingWindow: 30,
      requiredEmergencyContact: false
    }
  },
  subscriptionStartDate: {
    type: Date,
    default: Date.now
  },
  subscriptionExpiryDate: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // Default 30 days
  },
  subscriptionBillingCycle: {
    type: String,
    enum: ['Monthly', 'Annual'],
    default: 'Monthly'
  },
  subscriptionStatus: {
    type: String,
    enum: ['Active', 'Cancelled', 'Expired'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Clinic', clinicSchema);
