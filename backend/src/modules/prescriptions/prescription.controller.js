const Prescription = require('./prescription.model');
const Patient = require('../patients/patient.model');

// @desc    Get all prescriptions (scoped by tenant and optionally by patient)
// @route   GET /api/v1/prescriptions
// @access  Private
exports.getPrescriptions = async (req, res, next) => {
  try {
    let query = { ...req.tenantFilter };

    // If patient, restrict to their own prescriptions
    if (req.user.role === 'PATIENT') {
      query.patient = req.user._id;
    } else if (req.query.patient) {
      // If staff queries a specific patient
      query.patient = req.query.patient;
    }

    const prescriptions = await Prescription.find(query)
      .populate('patient', 'name email dob phone patientId')
      .populate('therapist', 'name role')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      data: prescriptions
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get prescriptions for current logged in patient
// @route   GET /api/v1/prescriptions/my-prescriptions
// @access  Private (Patient only)
exports.getMyPrescriptions = async (req, res, next) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.user._id, ...req.tenantFilter })
      .populate('therapist', 'name role')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      data: prescriptions
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create prescription
// @route   POST /api/v1/prescriptions
// @access  Private (Staff only)
exports.createPrescription = async (req, res, next) => {
  try {
    // Generate prescription ID: RXN-YYYY-MM-DD-XXXX
    const todayStr = new Date().toISOString().split('T')[0];
    const rand = Math.floor(1000 + Math.random() * 9000);
    const prescriptionId = `RXN-${todayStr}-${rand}`;

    req.body.prescriptionId = prescriptionId;
    req.body.therapist = req.user._id;
    req.body.clinic = req.user.clinic; // enforceTenant handles this, but to be safe

    const prescription = await Prescription.create(req.body);

    res.status(201).json({
      success: true,
      data: prescription
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update prescription
// @route   PUT /api/v1/prescriptions/:id
// @access  Private (Staff only)
exports.updatePrescription = async (req, res, next) => {
  try {
    let prescription = await Prescription.findOne({ _id: req.params.id, ...req.tenantFilter });

    if (!prescription) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    prescription = await Prescription.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: prescription
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete prescription
// @route   DELETE /api/v1/prescriptions/:id
// @access  Private (Staff only)
exports.deletePrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findOne({ _id: req.params.id, ...req.tenantFilter });

    if (!prescription) {
      return res.status(404).json({ success: false, error: 'Prescription not found' });
    }

    await prescription.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};
