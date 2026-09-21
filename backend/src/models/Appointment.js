const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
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
    required: [true, 'Please add a patient']
  },
  therapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please assign a therapist']
  },
  date: {
    type: Date,
    required: [true, 'Please select appointment date and time']
  },
  duration: {
    type: Number, // in minutes
    default: 30
  },
  service: {
    type: String,
    default: 'General Consultation'
  },
  paymentMethod: {
    type: String,
    enum: ['online', 'cash', 'card', 'none', 'Online', 'Cash'],
    default: 'none'
  },
  status: {
    type: String,
    enum: ['REQUESTED', 'CONFIRMED', 'Confirmed', 'REJECTED', 'RESCHEDULED', 'Scheduled', 'Checked In', 'In Session', 'Completed', 'Cancelled', 'Missed', 'Paid'],
    default: 'Scheduled'
  },
  startTime: String,
  endTime: String,
  requestedAt: {
    type: Date,
    default: Date.now
  },
  approvedAt: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  slotKey: {
    type: String,
    sparse: true,
    unique: true
  },
  appointmentFee: {
    type: Number,
    default: 0,
    get: function(v) {
      if (v !== undefined && v !== null && v > 0) {
        return v;
      }
      if (this.therapist && typeof this.therapist === 'object' && this.therapist.appointmentFee !== undefined) {
        return this.therapist.appointmentFee;
      }
      return v || 0;
    }
  },
  paymentStatus: {
    type: String,
    enum: ['Unpaid', 'Paid', 'Refunded', 'Pending'],
    default: 'Unpaid'
  },
  checkInApprovedWithoutPayment: {
    type: Boolean,
    default: false
  },
  checkInStatus: {
    type: String,
    enum: ['NOT_CHECKED_IN', 'CHECKED_IN'],
    default: 'NOT_CHECKED_IN'
  },
  checkedInAt: {
    type: Date,
    default: null
  },
  checkedInBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  sessionStatus: {
    type: String,
    enum: ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'],
    default: 'NOT_STARTED'
  },
  notes: String,
  rejectionReason: String,
  suggestedDates: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { getters: true },
  toObject: { getters: true }
});

// Index for calendar queries
appointmentSchema.index({ clinic: 1, branch: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
