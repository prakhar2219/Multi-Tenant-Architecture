const Exercise = require('./exercise.model');
const Patient = require('../patients/patient.model');

// @desc    Get all exercises in clinic tenant (optionally filter by patient)
// @route   GET /api/v1/exercises
// @access  Private
exports.getExercises = async (req, res, next) => {
  try {
    const filter = { ...req.tenantFilter };
    if (req.query.patient) {
      filter.patient = req.query.patient;
    }

    const exercises = await Exercise.find(filter)
      .populate('patient', 'name email')
      .populate('assignedBy', 'name');

    res.status(200).json({ success: true, count: exercises.length, data: exercises });
  } catch (err) {
    next(err);
  }
};

// @desc    Get exercises assigned to logged-in patient
// @route   GET /api/v1/exercises/my-exercises
// @access  Private (Patient only)
exports.getMyExercises = async (req, res, next) => {
  try {
    if (req.user.userType !== 'patient') {
      return res.status(403).json({ success: false, error: 'Only patients can fetch patient-specific exercises' });
    }

    const exercises = await Exercise.find({ patient: req.user.id })
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: exercises.length, data: exercises });
  } catch (err) {
    next(err);
  }
};

// @desc    Assign an exercise to a patient
// @route   POST /api/v1/exercises
// @access  Private (Therapist or Clinic Admin only)
exports.assignExercise = async (req, res, next) => {
  const { patient, title, description, videoUrl, duration, difficulty, repetitions, frequency } = req.body;

  try {
    // 1. Check if patient exists and belongs to user's clinic
    const patientObj = await Patient.findOne({ _id: patient, clinic: req.user.clinic });
    if (!patientObj) {
      return res.status(404).json({ success: false, error: 'Patient not found in your clinic' });
    }

    // 2. Create exercise (clinic is injected in req.body by tenant middleware)
    const exercise = await Exercise.create({
      clinic: req.user.clinic,
      patient,
      assignedBy: req.user.id,
      title,
      description,
      videoUrl,
      duration,
      difficulty,
      repetitions,
      frequency
    });

    res.status(201).json({ success: true, data: exercise });
  } catch (err) {
    next(err);
  }
};

// @desc    Log completion/repetitions of an exercise
// @route   POST /api/v1/exercises/:id/complete
// @access  Private (Patient only)
exports.logExerciseCompletion = async (req, res, next) => {
  const { repsCompleted, painLevel, notes } = req.body;

  try {
    const exercise = await Exercise.findById(req.params.id);
    if (!exercise) {
      return res.status(404).json({ success: false, error: 'Exercise assignment not found' });
    }

    // Verify patient owns this exercise
    if (exercise.patient.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to update this exercise assignment' });
    }

    // Append log to completion history
    exercise.completionHistory.push({
      date: new Date(),
      repsCompleted,
      painLevel,
      notes
    });

    await exercise.save();
    res.status(200).json({ success: true, data: exercise });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete/Remove exercise assignment
// @route   DELETE /api/v1/exercises/:id
// @access  Private (Therapist or Clinic Admin only)
exports.deleteExercise = async (req, res, next) => {
  try {
    const exercise = await Exercise.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!exercise) {
      return res.status(404).json({ success: false, error: 'Exercise assignment not found in your clinic' });
    }

    await Exercise.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
