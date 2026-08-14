const express = require('express');
const {
  getPrescriptions,
  getMyPrescriptions,
  createPrescription,
  updatePrescription,
  deletePrescription
} = require('./prescription.controller');

const { protect, authorize } = require('../../middleware/auth.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/my-prescriptions')
  .get(getMyPrescriptions);

router.route('/')
  .get(enforceTenant, getPrescriptions)
  .post(authorize('Therapist', 'Clinic Admin', 'Super Admin'), enforceTenant, createPrescription);

router.route('/:id')
  .put(authorize('Therapist', 'Clinic Admin', 'Super Admin'), enforceTenant, updatePrescription)
  .delete(authorize('Therapist', 'Clinic Admin', 'Super Admin'), enforceTenant, deletePrescription);

module.exports = router;
