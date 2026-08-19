const mongoose = require('mongoose');

const treatmentPlanSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  timeline: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    }
  },
  diagnosis: {
    type: String,
    required: [true, 'Please add a diagnosis/condition']
  },
  goals: {
    type: [String],
    default: []
  },
  treatmentApproach: {
    type: [String],
    default: []
  },
  plannedSessions: {
    type: Number,
    required: [true, 'Please add total planned sessions'],
    default: 12
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'COMPLETED', 'NONE'],
    default: 'ACTIVE'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  exercises: [{
    title: { type: String, required: true },
    description: { type: String },
    sets: { type: Number, default: 3 },
    repetitions: { type: String, default: '10' },
    restTime: { type: String, default: '30 sec' },
    equipment: { type: String, default: 'None' },
    difficulty: { type: String, default: 'Medium' },
    frequency: { type: String, default: 'Daily' },
    duration: { type: Number, default: 5 },
    videoUrl: String
  }]
});

// Indexing for quick lookups and isolation scoping
treatmentPlanSchema.index({ clinic: 1, patientId: 1, status: 1 });

module.exports = mongoose.model('TreatmentPlan', treatmentPlanSchema);
