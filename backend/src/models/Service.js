const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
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
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      default: 'Physiotherapy'
    },
    description: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: ''
    },
    duration: {
      type: Number,
      required: [true, 'Duration in minutes is required'],
      default: 60
    },
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      default: 1000
    },
    defaultTherapistFee: {
      type: Number,
      default: 1000
    },
    tax: {
      type: String,
      default: '5% GST'
    },
    onlineBooking: {
      type: Boolean,
      default: true
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Coming Soon'],
      default: 'Active'
    },
    activityLog: [
      {
        action: { type: String, required: true },
        performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        performedByName: { type: String, default: 'Admin' },
        date: { type: Date, default: Date.now },
        details: { type: String, default: '' }
      }
    ]
  },
  {
    timestamps: true
  }
);

serviceSchema.index({ clinic: 1, branch: 1, name: 1 });
serviceSchema.index({ branch: 1, status: 1 });

module.exports = mongoose.model('Service', serviceSchema);
