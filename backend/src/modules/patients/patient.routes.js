const express = require('express');
const { getPatients, getPatient, createPatient, updatePatient, getRecoveryProgress, addRecoveryProgress } = require('./patient.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(authorize('patient.read'), enforceTenant, getPatients)
  .post(authorize('patient.create'), enforceTenant, createPatient);

router.route('/:id')
  .get(authorize('patient.read'), getPatient)
  .put(authorize('patient.update'), updatePatient);

router.route('/:id/progress')
  .get(authorize('patient.read'), getRecoveryProgress)
  .post(authorize('progress.write'), enforceTenant, addRecoveryProgress);

module.exports = router;
