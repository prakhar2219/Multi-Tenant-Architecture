const mongoose = require('mongoose');

const completionLogSchema = new mongoose.Schema({
  date: {
    type: Date,
    default: Date.now
  },
  repsCompleted: Number,
  painLevel: {
    type: Number, // 1 to 10
    min: 1,
    max: 10
  },
  notes: String
});

const exerciseSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: [true, 'Please assign a patient']
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Must specify assigning therapist']
  },
  title: {
    type: String,
    required: [true, 'Please add an exercise title']
  },
  description: {
    type: String,
    required: [true, 'Please add description']
  },
  videoUrl: String,
  duration: {
    type: Number, // in minutes
    default: 10
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  repetitions: {
    type: String, // e.g. "3 sets of 12 reps"
    required: true
  },
  sets: {
    type: Number,
    default: 3
  },
  restTime: {
    type: String,
    default: '30 sec'
  },
  equipment: {
    type: String,
    default: 'None'
  },
  frequency: {
    type: String, // e.g. "Daily", "2x per day"
    required: true
  },
  completionHistory: [completionLogSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Exercise', exerciseSchema);
