const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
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
  date: {
    type: Date,
    default: Date.now
  },
  painLevel: {
    type: Number,
    min: 0,
    max: 10,
    required: [true, 'Please add a pain level (0-10)']
  },
  mobilityScore: {
    type: Number,
    min: 0,
    max: 10,
    required: [true, 'Please add a mobility score (0-10)']
  },
  recoveryPercentage: {
    type: Number,
    min: 0,
    max: 100,
    required: [true, 'Please add recovery percentage']
  },
  therapistNotes: String,
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Progress', progressSchema);
