const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Please specify payment amount']
  },
  status: {
    type: String,
    enum: ['Completed', 'Paid', 'Pending', 'Failed', 'Refunded'],
    default: 'Pending'
  },
  invoiceNumber: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  branch: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClinicBranch'
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  therapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service'
  },
  paymentId: {
    type: String,
    default: ''
  },
  method: {
    type: String,
    default: 'Cash'
  },
  transactionId: {
    type: String,
    default: ''
  },
  recordedBy: {
    type: String,
    default: 'Receptionist'
  },
  // Financial breakdown & snapshots
  subtotal: {
    type: Number,
    default: 0
  },
  taxAmount: {
    type: Number,
    default: 0
  },
  taxRate: {
    type: String,
    default: '5% GST'
  },
  serviceNameSnapshot: {
    type: String,
    default: ''
  },
  durationSnapshot: {
    type: Number,
    default: 60
  },
  therapistNameSnapshot: {
    type: String,
    default: ''
  },
  patientNameSnapshot: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  },
  // Refund metadata
  refundReason: {
    type: String,
    default: ''
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  refundNotes: {
    type: String,
    default: ''
  },
  refundedAt: {
    type: Date
  },
  refundedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  description: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for fast multi-tenant query & unique invoice per clinic
paymentSchema.index({ clinic: 1, branch: 1, date: -1 });
paymentSchema.index({ clinic: 1, invoiceNumber: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
