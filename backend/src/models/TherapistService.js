const mongoose = require('mongoose');

const therapistServiceSchema = new mongoose.Schema(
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
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true
    },
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    customFee: {
      type: Number,
      default: 1000
    },
    useDefaultFee: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    }
  },
  {
    timestamps: true
  }
);

therapistServiceSchema.index({ service: 1, therapist: 1 }, { unique: true });
therapistServiceSchema.index({ branch: 1, therapist: 1 });

module.exports = mongoose.model('TherapistService', therapistServiceSchema);
