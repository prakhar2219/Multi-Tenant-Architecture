const ClinicExerciseTemplate = require('./clinicExerciseTemplate.model');
const GlobalExerciseTemplate = require('../superadmin/globalExerciseTemplate.model');
const auditHelper = require('../superadmin/audit.helper');

// @desc    Get all clinic exercise templates
// @route   GET /api/v1/exercises/templates
// @access  Private
exports.getTemplates = async (req, res, next) => {
  try {
    const templates = await ClinicExerciseTemplate.find({ clinic: req.user.clinic });
    res.status(200).json({ success: true, count: templates.length, data: templates });
  } catch (err) {
    next(err);
  }
};

// @desc    Create clinic exercise template
// @route   POST /api/v1/exercises/templates
// @access  Private/ClinicAdmin
exports.createTemplate = async (req, res, next) => {
  const { title, description, videoUrl, repetitions, frequency, duration, difficulty } = req.body;

  try {
    const template = await ClinicExerciseTemplate.create({
      clinic: req.user.clinic,
      title,
      description,
      videoUrl,
      repetitions,
      frequency,
      duration,
      difficulty
    });

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Created Clinic Exercise Template',
      title,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: template });
  } catch (err) {
    next(err);
  }
};

// @desc    Update clinic exercise template
// @route   PUT /api/v1/exercises/templates/:id
// @access  Private/ClinicAdmin
exports.updateTemplate = async (req, res, next) => {
  try {
    const template = await ClinicExerciseTemplate.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    Object.assign(template, req.body);
    await template.save();

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Updated Clinic Exercise Template',
      template.title,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: template });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle template status (Active/Deactivated)
// @route   PUT /api/v1/exercises/templates/:id/status
// @access  Private/ClinicAdmin
exports.toggleTemplateStatus = async (req, res, next) => {
  const { status } = req.body;
  if (!status || !['Active', 'Deactivated'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Please specify status: Active or Deactivated' });
  }

  try {
    const template = await ClinicExerciseTemplate.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!template) {
      return res.status(404).json({ success: false, error: 'Template not found' });
    }

    template.status = status;
    await template.save();

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      `${status === 'Active' ? 'Activated' : 'Deactivated'} Exercise Template`,
      template.title,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: template });
  } catch (err) {
    next(err);
  }
};

// @desc    Import/Clone Platform global exercise template
// @route   POST /api/v1/exercises/templates/import/:globalId
// @access  Private/ClinicAdmin
exports.importGlobalTemplate = async (req, res, next) => {
  try {
    const globalTemplate = await GlobalExerciseTemplate.findById(req.params.globalId);
    if (!globalTemplate) {
      return res.status(404).json({ success: false, error: 'Global exercise template not found' });
    }

    // Check if already cloned
    const duplicate = await ClinicExerciseTemplate.findOne({
      clinic: req.user.clinic,
      title: globalTemplate.title
    });

    if (duplicate) {
      return res.status(400).json({ success: false, error: 'Exercise template already exists in your library' });
    }

    const template = await ClinicExerciseTemplate.create({
      clinic: req.user.clinic,
      title: globalTemplate.title,
      description: globalTemplate.description,
      videoUrl: globalTemplate.videoUrl,
      repetitions: globalTemplate.repetitions,
      frequency: globalTemplate.frequency,
      duration: globalTemplate.duration,
      difficulty: globalTemplate.difficulty
    });

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Imported Global Exercise Template',
      template.title,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: template });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all platform global exercise templates (read-only for clinic staff)
// @route   GET /api/v1/exercises/global
// @access  Private
exports.getGlobalTemplates = async (req, res, next) => {
  try {
    const templates = await GlobalExerciseTemplate.find();
    res.status(200).json({ success: true, count: templates.length, data: templates });
  } catch (err) {
    next(err);
  }
};
