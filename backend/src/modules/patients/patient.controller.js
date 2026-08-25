const Patient = require('../../models/Patient');
const Progress = require('../../models/Progress');
const ClinicBranch = require('../../models/Branch');
const TreatmentPlan = require('../../models/TreatmentPlan');
const ClinicalSession = require('../../models/ClinicalSession');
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
  const { 
    name, email, password, phone, branch, primaryBranch, assignedTherapist, 
    emergencyContact, medicalHistory, injuryNotes,
    dob, gender, address, city, stateVal, pinCode, country, status
  } = req.body;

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
      injuryNotes,
      dob,
      gender,
      address,
      city,
      stateVal,
      pinCode,
      country,
      status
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
    const existingPatient = await Patient.findOne(filter);
    if (!existingPatient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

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

    // Auto-archive existing plan if a new treatmentPlan is specified and is different
    if (req.body.treatmentPlan && existingPatient.treatmentPlan && existingPatient.treatmentPlan.condition) {
      const oldPlan = existingPatient.treatmentPlan;
      const Visit = require('../../models/Visit');
      const completedSessionsCount = await Visit.countDocuments({ patient: existingPatient._id, status: 'Completed' });
      
      const isStatusCompleting = req.body.treatmentPlan.status === 'Completed' && oldPlan.status !== 'Completed';
      const isConditionChanging = req.body.treatmentPlan.condition !== oldPlan.condition;
      
      if (isConditionChanging || isStatusCompleting) {
        req.body.treatmentPlanHistory = [
          ...(existingPatient.treatmentPlanHistory || []),
          {
            condition: oldPlan.condition,
            goals: oldPlan.goals,
            approach: oldPlan.approach,
            frequency: oldPlan.frequency,
            duration: oldPlan.duration,
            plannedSessions: oldPlan.plannedSessions,
            completedSessions: completedSessionsCount,
            status: oldPlan.status === 'None' ? 'Completed' : oldPlan.status,
            startDate: oldPlan.startDate || existingPatient.createdAt,
            endDate: new Date()
          }
        ];
      }
    }

    const patient = await Patient.findOneAndUpdate(filter, req.body, {
      new: true,
      runValidators: true
    });

    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

    // Auto-create a notification if the treatmentPlan was updated
    if (req.body.treatmentPlan) {
      const Notification = require('../../models/Notification');
      try {
        await Notification.create({
          clinic: patient.clinic,
          recipient: patient._id,
          recipientType: 'Patient',
          message: `Your active Treatment Plan has been updated for: ${patient.treatmentPlan?.condition || 'General Care Recovery'}.`,
          type: 'System',
          status: 'Unread'
        });
      } catch (notifErr) {
        console.error('Failed to create treatment plan update notification:', notifErr);
      }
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

// @desc    Get active treatment plan for a patient
// @route   GET /api/v1/patients/:patientId/treatment-plans/active
// @access  Private (Staff only)
exports.getActiveTreatmentPlan = async (req, res, next) => {
  const { patientId } = req.params;

  try {
    const plan = await TreatmentPlan.findOne({
      clinic: req.user.clinic,
      patientId,
      status: 'ACTIVE'
    });

    if (!plan) {
      return res.status(200).json({ success: true, data: null });
    }

    // Dynamic progress calculation: count completed clinical sessions linked to this treatment plan ID
    const completedCount = await ClinicalSession.countDocuments({
      treatmentPlanId: plan._id,
      status: 'COMPLETED'
    });

    const progressPercent = plan.plannedSessions > 0
      ? Math.min(100, Math.round((completedCount / plan.plannedSessions) * 100))
      : 0;

    res.status(200).json({
      success: true,
      data: {
        _id: plan._id,
        planId: plan._id,
        patientId: plan.patientId,
        timeline: plan.timeline,
        diagnosis: plan.diagnosis,
        goals: plan.goals,
        treatmentApproach: plan.treatmentApproach,
        plannedSessions: plan.plannedSessions,
        sessionProgress: {
          completed: completedCount,
          total: plan.plannedSessions
        },
        progressPercent,
        status: plan.status
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create persistent treatment plan for a patient
// @route   POST /api/v1/patients/:patientId/treatment-plans
// @access  Private (Staff only)
exports.createTreatmentPlan = async (req, res, next) => {
  const { patientId } = req.params;
  const { timeline, diagnosis, goals, treatmentApproach, plannedSessions } = req.body;

  try {
    // 1. Verify patient exists and clinic tenant matching
    const patient = await Patient.findOne({ _id: patientId, clinic: req.user.clinic });
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found in your clinic office' });
    }

    // 2. Check if there is already an active plan
    const activeExists = await TreatmentPlan.findOne({
      clinic: req.user.clinic,
      patientId,
      status: 'ACTIVE'
    });
    if (activeExists) {
      return res.status(400).json({ success: false, error: 'Patient already has an active treatment plan course' });
    }

    // 3. Create persistent plan
    const plan = await TreatmentPlan.create({
      clinic: req.user.clinic,
      patientId,
      timeline,
      diagnosis,
      goals,
      treatmentApproach,
      plannedSessions,
      status: 'ACTIVE'
    });

    // 4. Calculate duration in weeks
    const start = new Date(timeline.startDate);
    const end = new Date(timeline.endDate);
    const weeksDiff = Math.max(1, Math.round((end - start) / (7 * 24 * 60 * 60 * 1000)));

    // 5. Update patient nested profile state for backward compatibility with mobile app
    patient.treatmentPlan = {
      condition: diagnosis,
      goals: goals ? goals.join(', ') : '',
      approach: treatmentApproach ? treatmentApproach.join(', ') : '',
      frequency: '2 sessions per week',
      duration: `${weeksDiff} weeks`,
      plannedSessions: Number(plannedSessions),
      status: 'Active'
    };
    await patient.save();

    res.status(201).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
};

// @desc    Update persistent treatment plan for a patient
// @route   PUT /api/v1/patients/:patientId/treatment-plans/:planId
// @access  Private (Staff only)
exports.updateTreatmentPlan = async (req, res, next) => {
  const { patientId, planId } = req.params;
  const { timeline, diagnosis, goals, treatmentApproach, plannedSessions } = req.body;

  try {
    // 1. Verify patient exists
    const patient = await Patient.findOne({ _id: patientId, clinic: req.user.clinic });
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
    }

    // 2. Find and update plan
    const plan = await TreatmentPlan.findOneAndUpdate(
      { _id: planId, patientId, clinic: req.user.clinic },
      { timeline, diagnosis, goals, treatmentApproach, plannedSessions },
      { new: true, runValidators: true }
    );
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Treatment plan not found' });
    }

    // 3. Calculate duration in weeks
    const start = new Date(timeline.startDate);
    const end = new Date(timeline.endDate);
    const weeksDiff = Math.max(1, Math.round((end - start) / (7 * 24 * 60 * 60 * 1000)));

    // 4. Update patient nested profile
    patient.treatmentPlan = {
      condition: diagnosis,
      goals: goals ? goals.join(', ') : '',
      approach: treatmentApproach ? treatmentApproach.join(', ') : '',
      frequency: '2 sessions per week',
      duration: `${weeksDiff} weeks`,
      plannedSessions: Number(plannedSessions),
      status: 'Active'
    };
    await patient.save();

    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
};

// @desc    End/Complete persistent treatment plan for a patient
// @route   POST /api/v1/patients/:patientId/treatment-plans/:planId/end
// @access  Private (Staff only)
exports.endTreatmentPlan = async (req, res, next) => {
  const { patientId, planId } = req.params;

  try {
    // 1. Verify patient exists
    const patient = await Patient.findOne({ _id: patientId, clinic: req.user.clinic });
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
    }

    // 2. Find and update plan
    const plan = await TreatmentPlan.findOneAndUpdate(
      { _id: planId, patientId, clinic: req.user.clinic },
      { status: 'COMPLETED' },
      { new: true }
    );
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Treatment plan not found' });
    }

    // 3. Update patient nested profile to Completed / None
    patient.treatmentPlan.status = 'Completed';
    await patient.save();

    res.status(200).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
};

