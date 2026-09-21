const mongoose = require('mongoose');

const LeaveBalanceSchema = new mongoose.Schema(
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
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    year: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    casualLeave: {
      total: { type: Number, default: 12 },
      used: { type: Number, default: 0 },
    },
    sickLeave: {
      total: { type: Number, default: 8 },
      used: { type: Number, default: 0 },
    },
    annualLeave: {
      total: { type: Number, default: 15 },
      used: { type: Number, default: 0 },
    },
    maternityLeave: {
      total: { type: Number, default: 90 },
      used: { type: Number, default: 0 },
    },
    paternityLeave: {
      total: { type: Number, default: 15 },
      used: { type: Number, default: 0 },
    },
    unpaidLeave: {
      used: { type: Number, default: 0 },
    },
    compOff: {
      total: { type: Number, default: 0 },
      used: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

LeaveBalanceSchema.index({ branch: 1, staff: 1, year: 1 }, { unique: true });

module.exports = mongoose.models.LeaveBalance || mongoose.model('LeaveBalance', LeaveBalanceSchema);
