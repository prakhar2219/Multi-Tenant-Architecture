const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  name: { type: String, required: true }, // e.g. Ibuprofen 400mg / Ice pack
  dosage: { type: String, default: '' }, // e.g. 1 tablet / Apply for 15 mins
  frequency: { type: String, default: '' }, // e.g. Twice daily
  duration: { type: String, default: '' }, // e.g. 7 days
  instructions: { type: String, default: '' } // e.g. After food
});

const prescriptionSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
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
  prescriptionId: { type: String, required: true }, // e.g. RXN-2026-08-19
  title: { type: String, required: true }, // e.g. Lower Back Pain Management
  date: { type: Date, default: Date.now },
  duration: { type: String, default: '' }, // e.g. 7 days
  status: { type: String, enum: ['Active', 'Completed'], default: 'Active' },
  medications: [medicationSchema],
  homeCare: { type: String, default: '' },
  lifestyle: { type: String, default: '' },
  restrictions: { type: String, default: '' },
  recommendations: [{
    type: { type: String },
    details: String
  }],
  notes: { type: String, default: '' },
  documentUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prescription', prescriptionSchema);
