const mongoose = require('mongoose');

const globalExerciseTemplateSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  videoUrl: {
    type: String,
    trim: true
  },
  repetitions: {
    type: String,
    required: true
  },
  frequency: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  instructions: {
    type: String,
    default: ''
  },
  bodyPart: {
    type: String,
    default: 'General'
  },
  category: {
    type: String,
    default: 'Rehabilitation'
  },
  equipment: {
    type: String,
    default: 'None'
  },
  thumbnail: {
    type: String,
    default: ''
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

module.exports = mongoose.model('GlobalExerciseTemplate', globalExerciseTemplateSchema);
