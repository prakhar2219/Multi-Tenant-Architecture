const mongoose = require('mongoose');

const clinicBranchSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a branch name'],
    trim: true
  },
  address: {
    type: String,
    required: [true, 'Please add an address']
  },
  phone: String,
  email: String,
  openingHours: String,
  timezone: {
    type: String,
    default: 'UTC'
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ClinicBranch', clinicBranchSchema);
