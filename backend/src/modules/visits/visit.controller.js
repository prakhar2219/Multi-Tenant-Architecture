const Visit = require('./visit.model');
const Appointment = require('../appointments/appointment.model');
const Patient = require('../patients/patient.model');
const Exercise = require('../exercises/exercise.model');

// @desc    Get all visits (scoped by tenant and optionally by patient)
// @route   GET /api/v1/visits
// @access  Private
exports.getVisits = async (req, res, next) => {
  try {
    let query = { ...req.tenantFilter };

    if (req.user.role === 'PATIENT') {
      query.patient = req.user._id;
    } else if (req.query.patient) {
      query.patient = req.query.patient;
    }

    const visits = await Visit.find(query)
      .populate('patient', 'name patientId')
      .populate('therapist', 'name role')
      .populate('branch', 'name')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: visits.length,
      data: visits
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current patient's visits
// @route   GET /api/v1/visits/my-visits
// @access  Private (Patient only)
exports.getMyVisits = async (req, res, next) => {
  try {
    const visits = await Visit.find({ patient: req.user._id, ...req.tenantFilter })
      .populate('therapist', 'name role')
      .populate('branch', 'name')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: visits.length,
      data: visits
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a Visit (called from therapist workflow on complete session)
// @route   POST /api/v1/visits
// @access  Private (Therapist/Staff only)
exports.createVisit = async (req, res, next) => {
  try {
    const { appointmentId, bodyArea, clinicalAssessment, treatmentProvided, followUp, finalNotes } = req.body;

    const appointment = await Appointment.findById(appointmentId)
      .populate('patient')
      .populate('therapist')
      .populate('branch');

    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    // Generate random VIS-XXXX
    const rand = Math.floor(1000 + Math.random() * 9000);
    const visitId = `VIS-${rand}`;

    const patient = appointment.patient;
    const exercisesCount = await Exercise.countDocuments({ patient: patient._id });
    
    // Parse times
    const apptDate = new Date(appointment.date);
    const startStr = apptDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const endApptDate = new Date(apptDate.getTime() + (appointment.duration || 30) * 60000);
    const endStr = endApptDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Determine type: Chiropractic or Physiotherapy
    const isChiro = appointment.therapist?.role?.toLowerCase().includes('chiro');
    const visitType = isChiro ? 'Chiropractic Adjustment' : 'Physiotherapy Session';

    const visit = await Visit.create({
      visitId,
      patient: appointment.patient._id,
      appointment: appointment._id,
      therapist: appointment.therapist._id,
      clinic: appointment.clinic,
      branch: appointment.branch._id,
      date: appointment.date,
      startTime: startStr,
      endTime: endStr,
      visitType,
      status: 'Completed',
      bodyArea: bodyArea || 'Lower Back',
      clinicalAssessment: clinicalAssessment || 'Limited mobility',
      treatmentProvided: treatmentProvided || 'Manual therapy & strengthening',
      exercisesAssignedCount: exercisesCount || 0,
      treatmentPlanTitle: (patient.treatmentPlan && patient.treatmentPlan.condition) || 'Rehabilitation Care',
      followUp: followUp || 'Continue exercises',
      finalNotes: finalNotes || 'Patient tolerated treatment well.',
      documentUrl: patient.medicalDocuments && patient.medicalDocuments.length > 0 ? patient.medicalDocuments[0].url : '',
      invoiceAmount: appointment.appointmentFee || 500,
      invoiceStatus: appointment.paymentStatus || 'Paid'
    });

    res.status(201).json({
      success: true,
      data: visit
    });
  } catch (err) {
    next(err);
  }
};
