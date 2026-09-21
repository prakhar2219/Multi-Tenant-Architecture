const express = require('express');
const {
  getMyAvailability,
  saveAvailability,
  deleteAvailability,
  getWeeklySchedule,
  saveWeeklySchedule,
  checkSlotAvailability
} = require('./availability.controller');
const { protect } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/slots', checkSlotAvailability);
router.get('/check', checkSlotAvailability);

router.route('/weekly-schedule')
  .get(getWeeklySchedule)
  .post(saveWeeklySchedule);

router.route('/')
  .get((req, res, next) => {
    if (req.query.branchId) {
      return checkSlotAvailability(req, res, next);
    }
    return getMyAvailability(req, res, next);
  })
  .post(saveAvailability);

router.route('/:id')
  .delete(deleteAvailability);

module.exports = router;

