const mongoose = require('mongoose');

const clinicalSessionSchema = new mongoose.Schema({
  clinic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clinic',
    required: true
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  therapistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  branchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ClinicBranch',
    required: true
  },
  treatmentPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TreatmentPlan',
    default: null
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  },
  assessment: {
    symptoms: String,
    painLevel: { type: Number, min: 0, max: 10, default: 5 },
    mobilityScore: { type: Number, min: 0, max: 10, default: 5 },
    observations: String,
    notes: String
  },
  treatment: [{
    name: { type: String, required: true },
    category: { type: String, required: true },
    duration: { type: Number, required: true }, // in minutes
    intensity: { type: String, default: 'Moderate' },
    patientResponse: { type: String, default: 'Good' }
  }],
  treatmentNotes: { type: String, default: '' },
  treatmentSummary: {
    overallResponse: { type: String, default: 'Good' }
  },
  exercises: [{
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExerciseTemplate'
    },
    title: String,
    description: String,
    sets: { type: Number, default: 3 },
    repetitions: { type: String, default: '10' },
    restTime: { type: String, default: '30 sec' },
    equipment: { type: String, default: 'None' },
    frequency: { type: String, default: 'Daily' },
    duration: { type: Number, default: 5 }, // in minutes
    difficulty: { type: String, default: 'Medium' },
    instructions: String,
    videoUrl: String
  }],
  notes: String,
  prescription: {
    title: String,
    notes: String,
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      duration: String,
      instructions: String
    }],
    documentUrl: String
  },
  prescriptions: [{
    medicine: String,
    dosage: String,
    frequency: String,
    duration: String,
    instructions: String
  }],
  recommendations: [{
    type: { type: String },
    details: String
  }],
  followUp: {
    required: { type: String, enum: ['Yes', 'No'], default: 'No' },
    recommended: String,
    nextVisit: Date
  },
  status: {
    type: String,
    enum: ['IN_PROGRESS', 'COMPLETED'],
    default: 'IN_PROGRESS'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ClinicalSession', clinicalSessionSchema);
