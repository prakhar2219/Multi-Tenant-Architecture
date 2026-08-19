const mongoose = require('mongoose');

const subscriptionInvoiceSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  planName: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['Paid', 'Pending', 'Failed'],
    default: 'Pending'
  },
  billingDate: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  transactionId: {
    type: String,
    trim: true
  },
  invoiceNumber: {
    type: String,
    unique: true,
    required: true
  }
});

module.exports = mongoose.model('SubscriptionInvoice', subscriptionInvoiceSchema);
