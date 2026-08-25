const express = require('express');
const { getMyAvailability, saveAvailability, deleteAvailability, getWeeklySchedule, saveWeeklySchedule } = require('./availability.controller');
const { protect } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.route('/weekly-schedule')
  .get(getWeeklySchedule)
  .post(saveWeeklySchedule);

router.route('/')
  .get(getMyAvailability)
  .post(saveAvailability);

router.route('/:id')
  .delete(deleteAvailability);

module.exports = router;
