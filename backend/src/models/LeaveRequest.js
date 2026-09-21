const mongoose = require('mongoose');

const LeaveRequestSchema = new mongoose.Schema(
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
    staffSnapshot: {
      name: { type: String, required: true },
      email: { type: String },
      phone: { type: String },
      role: { type: String, required: true },
      avatar: { type: String },
      specialty: { type: String },
    },
    leaveType: {
      type: String,
      required: true,
      enum: [
        'Casual Leave',
        'Sick Leave',
        'Annual Leave',
        'Maternity Leave',
        'Paternity Leave',
        'Unpaid Leave',
        'Comp Off',
        'Privilege Leave',
        'Other',
      ],
      default: 'Casual Leave',
    },
    fromDate: {
      type: Date,
      required: true,
    },
    toDate: {
      type: Date,
      required: true,
    },
    totalDays: {
      type: Number,
      required: true,
      default: 1,
    },
    isHalfDay: {
      type: Boolean,
      default: false,
    },
    halfDayPeriod: {
      type: String,
      enum: ['First Half', 'Second Half', 'None'],
      default: 'None',
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    documentUrl: {
      type: String,
      default: '',
    },
    documentName: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
      default: 'Pending',
      index: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    approvalNotes: {
      type: String,
      default: '',
    },
    rejectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rejectedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    rejectionNotes: {
      type: String,
      default: '',
    },
    appliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

LeaveRequestSchema.index({ branch: 1, status: 1 });
LeaveRequestSchema.index({ branch: 1, fromDate: 1, toDate: 1 });
LeaveRequestSchema.index({ staff: 1, fromDate: 1, toDate: 1 });

module.exports = mongoose.models.LeaveRequest || mongoose.model('LeaveRequest', LeaveRequestSchema);
