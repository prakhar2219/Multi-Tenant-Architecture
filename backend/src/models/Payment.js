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
    enum: ['Paid', 'Pending', 'Failed', 'Refunded'],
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
  paymentId: {
    type: String,
    default: ''
  },
  method: {
    type: String,
    enum: ['Online', 'Cash', 'online', 'cash', 'card', 'upi'],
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
  refundReason: {
    type: String,
    default: ''
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  refundedAt: {
    type: Date
  },
  description: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Unique invoice number per clinic tenant
paymentSchema.index({ clinic: 1, invoiceNumber: 1 }, { unique: true });

module.exports = mongoose.model('Payment', paymentSchema);
