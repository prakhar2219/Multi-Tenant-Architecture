const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema({
  visitId: { type: String, required: true }, // e.g. VIS-1024
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true
  },
  therapist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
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
  treatmentPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TreatmentPlan',
    default: null
  },
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  visitType: { type: String, default: 'Physiotherapy Session' },
  status: { type: String, default: 'Completed' },
  bodyArea: { type: String, default: 'General' },
  clinicalAssessment: { type: String, default: '' },
  treatmentProvided: { type: String, default: '' },
  description: { type: String, default: '' },
  duration: { type: Number, default: 30 }, // in minutes
  exercisesAssignedCount: { type: Number, default: 0 },
  treatmentPlanTitle: { type: String, default: '' },
  followUp: { type: String, default: '' },
  finalNotes: { type: String, default: '' },
  documentUrl: { type: String, default: '' },
  invoiceAmount: { type: Number, default: 0 },
  invoiceStatus: { type: String, enum: ['Unpaid', 'Paid'], default: 'Unpaid' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Visit', visitSchema);
