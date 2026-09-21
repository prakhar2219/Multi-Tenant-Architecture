const mongoose = require('mongoose');

const LeaveTypeSchema = new mongoose.Schema(
  {
    clinic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      trim: true,
    },
    daysPerYear: {
      type: Number,
      required: true,
      default: 12,
    },
    paid: {
      type: Boolean,
      default: true,
    },
    carryForward: {
      type: Boolean,
      default: false,
    },
    maxCarryForwardDays: {
      type: Number,
      default: 0,
    },
    requiresApproval: {
      type: Boolean,
      default: true,
    },
    appliesTo: {
      type: String,
      enum: ['All Staff', 'Therapists', 'Receptionists', 'Custom'],
      default: 'All Staff',
    },
    color: {
      type: String,
      default: '#3B82F6',
    },
    description: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

LeaveTypeSchema.index({ branch: 1, name: 1 }, { unique: true });

module.exports = mongoose.models.LeaveType || mongoose.model('LeaveType', LeaveTypeSchema);
