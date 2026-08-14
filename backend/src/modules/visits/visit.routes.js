const express = require('express');
const { getVisits, getMyVisits, createVisit } = require('./visit.controller');
const { protect, authorize } = require('../../middleware/auth.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

router.use(protect);

router.route('/my-visits')
  .get(getMyVisits);

router.route('/')
  .get(enforceTenant, getVisits)
  .post(authorize('Therapist', 'Clinic Admin', 'Super Admin'), enforceTenant, createVisit);

module.exports = router;
