const express = require('express');
const { getExercises, getMyExercises, assignExercise, logExerciseCompletion, deleteExercise } = require('./exercise.controller');
const {
  getTemplates,
  createTemplate,
  updateTemplate,
  toggleTemplateStatus,
  importGlobalTemplate,
  getGlobalTemplates
} = require('./clinicExerciseTemplate.controller');
const { protect, authorize } = require('../../middleware/auth.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/my-exercises')
  .get(getMyExercises);

router.get('/global', getGlobalTemplates);

router.route('/templates')
  .get(enforceTenant, getTemplates)
  .post(authorize('Clinic Admin'), enforceTenant, createTemplate);

router.route('/templates/import/:globalId')
  .post(authorize('Clinic Admin'), enforceTenant, importGlobalTemplate);

router.route('/templates/:id')
  .put(authorize('Clinic Admin'), enforceTenant, updateTemplate);

router.route('/templates/:id/status')
  .put(authorize('Clinic Admin'), enforceTenant, toggleTemplateStatus);

router.route('/')
  .get(enforceTenant, getExercises)
  .post(authorize('Clinic Admin', 'Therapist'), enforceTenant, assignExercise);

router.route('/:id/complete')
  .post(logExerciseCompletion);

router.route('/:id')
  .delete(authorize('Clinic Admin', 'Therapist'), enforceTenant, deleteExercise);

module.exports = router;
