const mongoose = require('mongoose');

const clinicBranchSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a branch name'],
    trim: true
  },
  code: {
    type: String,
    trim: true,
    default: 'VAR-001'
  },
  address: {
    type: String,
    required: [true, 'Please add an address']
  },
  city: {
    type: String,
    default: 'Varanasi'
  },
  state: {
    type: String,
    default: 'Uttar Pradesh'
  },
  pincode: {
    type: String,
    default: '221001'
  },
  country: {
    type: String,
    default: 'India'
  },
  branchAdmin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  deactivationReason: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: '+91 87654 32109'
  },
  email: {
    type: String,
    default: 'varanasi@carestack.com'
  },
  website: {
    type: String,
    default: 'https://carestack.com'
  },
  description: {
    type: String,
    default: 'A modern physiotherapy and rehabilitation centre focused on personalized care and faster recovery.'
  },
  logo: {
    type: String,
    default: '/sidebar_logo.png'
  },
  coverImage: {
    type: String,
    default: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80'
  },
  openingHours: {
    type: String,
    default: 'Mon-Fri: 09:00 AM - 06:00 PM, Sat: 09:00 AM - 02:00 PM'
  },
  operatingHoursSchedule: [
    {
      day: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: true
      },
      isOpen: {
        type: Boolean,
        default: true
      },
      openingTime: {
        type: String,
        default: '09:00 AM'
      },
      closingTime: {
        type: String,
        default: '06:00 PM'
      },
      breaks: [
        {
          startTime: String,
          endTime: String
        }
      ]
    }
  ],
  settings: {
    appointmentDuration: { type: Number, default: 60 },
    bookingWindowDays: { type: Number, default: 30 },
    cancellationPolicyHours: { type: Number, default: 24 },
    emergencyBufferMinutes: { type: Number, default: 15 },
    currency: { type: String, default: 'INR' },
    taxRate: { type: Number, default: 18 },
    invoicePrefix: { type: String, default: 'INV-VAR' },
    emailNotifications: { type: Boolean, default: true },
    smsNotifications: { type: Boolean, default: true },
    whatsappNotifications: { type: Boolean, default: true }
  },
  timezone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ClinicBranch', clinicBranchSchema);

