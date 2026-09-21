const mongoose = require('mongoose');

const HolidaySchema = new mongoose.Schema(
  {
    clinic: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clinic',
      required: true,
      index: true,
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClinicBranch',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    day: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['National Holiday', 'Regional Holiday', 'Clinic Holiday', 'Optional Holiday'],
      default: 'National Holiday',
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Passed'],
      default: 'Upcoming',
    },
    description: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

HolidaySchema.index({ branch: 1, date: 1 });

module.exports = mongoose.models.Holiday || mongoose.model('Holiday', HolidaySchema);
