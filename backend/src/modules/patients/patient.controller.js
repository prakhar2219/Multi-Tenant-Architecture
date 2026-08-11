const Patient = require('./patient.model');
const Progress = require('./progress.model');
const ClinicBranch = require('../clinics/branch.model');
const scopeService = require('../../services/scope.service');

// @desc    Get all patients for current clinic tenant
// @route   GET /api/v1/patients
// @access  Private (Staff only)
exports.getPatients = async (req, res, next) => {
  try {
    const filter = scopeService.getPatientFilter(req.user);

    // Allow overriding branch from query parameter if user is clinic admin or super admin
    if (req.query.branch && (req.user.role === 'SUPER_ADMIN' || req.user.role === 'CLINIC_ADMIN')) {
      filter.primaryBranch = req.query.branch;
    }

    const patients = await Patient.find(filter)
      .populate('primaryBranch')
      .populate('assignedTherapist', 'name email');
    res.status(200).json({ success: true, count: patients.length, data: patients });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single patient details
// @route   GET /api/v1/patients/:id
// @access  Private (Staff, or Patient self)
exports.getPatient = async (req, res, next) => {
  try {
    const filter = scopeService.getPatientFilter(req.user, { _id: req.params.id });

    const patient = await Patient.findOne(filter)
      .populate('primaryBranch')
      .populate('assignedTherapist', 'name email phone');

    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a patient record
// @route   POST /api/v1/patients
// @access  Private (Staff only)
exports.createPatient = async (req, res, next) => {
  const { name, email, password, phone, branch, primaryBranch, assignedTherapist, emergencyContact, medicalHistory, injuryNotes } = req.body;

  try {
    let resolvedBranchId = primaryBranch || branch;

    // Enforce branch assignment mapping for branch-level roles
    if (['BRANCH_ADMIN', 'THERAPIST', 'RECEPTIONIST'].includes(req.user.role)) {
      resolvedBranchId = req.user.branch;
    }

    // Validate that the assigned branch belongs to the same clinic
    if (resolvedBranchId) {
      const branchObj = await ClinicBranch.findOne({ _id: resolvedBranchId, clinic: req.user.clinic });
      if (!branchObj) {
        return res.status(400).json({ success: false, error: 'Invalid branch' });
      }
    }

    // Validate unique email within the clinic
    const existingPatient = await Patient.findOne({ clinic: req.user.clinic, email });
    if (existingPatient) {
      return res.status(400).json({ success: false, error: 'A patient with this email already exists in this clinic' });
    }

    const patient = await Patient.create({
      clinic: req.user.clinic,
      primaryBranch: resolvedBranchId,
      assignedTherapist,
      name,
      email,
      password: password || 'Welcome123', // default password if not provided
      phone,
      emergencyContact,
      medicalHistory,
      injuryNotes
    });

    res.status(201).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};

// @desc    Update patient profile
// @route   PUT /api/v1/patients/:id
// @access  Private (Staff, or Patient self)
exports.updatePatient = async (req, res, next) => {
  try {
    const filter = scopeService.getPatientFilter(req.user, { _id: req.params.id });

    if (req.body.branch) {
      req.body.primaryBranch = req.body.branch;
      delete req.body.branch;
    }

    if (req.body.primaryBranch) {
      const branchObj = await ClinicBranch.findOne({ _id: req.body.primaryBranch, clinic: req.user.clinic });
      if (!branchObj) {
        return res.status(400).json({ success: false, error: 'Invalid branch' });
      }
    }

    const patient = await Patient.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true
    });

    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

    res.status(200).json({ success: true, data: patient });
  } catch (err) {
    next(err);
  }
};

// @desc    Get progress logs for a patient
// @route   GET /api/v1/patients/:id/progress
// @access  Private (Staff, or Patient self)
exports.getRecoveryProgress = async (req, res, next) => {
  try {
    const patientId = req.params.id;

    if (req.user.userType === 'patient' && req.user.id !== patientId) {
      return res.status(403).json({ success: false, error: 'Unauthorized to view this progress history' });
    }

    // Verify patient belongs to user's clinic
    if (req.user.role !== 'Super Admin') {
      const patient = await Patient.findOne({ _id: patientId, clinic: req.user.clinic });
      if (!patient) {
        return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
      }
    }

    const progressLogs = await Progress.find({ patient: patientId })
      .sort({ date: 1 })
      .populate('recordedBy', 'name');

    res.status(200).json({ success: true, count: progressLogs.length, data: progressLogs });
  } catch (err) {
    next(err);
  }
};

// @desc    Add a recovery progress log for a patient
// @route   POST /api/v1/patients/:id/progress
// @access  Private (Therapist or Admin only)
exports.addRecoveryProgress = async (req, res, next) => {
  const { painLevel, mobilityScore, recoveryPercentage, therapistNotes } = req.body;
  const patientId = req.params.id;

  try {
    // 1. Check patient access and clinic tenancy
    const patient = await Patient.findOne({ _id: patientId, clinic: req.user.clinic });
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
    }

    // 2. Create progress entry
    const progress = await Progress.create({
      clinic: req.user.clinic,
      patient: patientId,
      painLevel,
      mobilityScore,
      recoveryPercentage,
      therapistNotes,
      recordedBy: req.user.id
    });

    res.status(201).json({ success: true, data: progress });
  } catch (err) {
    next(err);
  }
};
