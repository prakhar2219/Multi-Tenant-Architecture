const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const {
  getFollowUps,
  createFollowUp,
  rescheduleFollowUp,
  completeFollowUp,
  cancelFollowUp
} = require('./followup.controller');

router.use(protect);

router.route('/')
  .get(getFollowUps)
  .post(createFollowUp);

router.patch('/:id/reschedule', rescheduleFollowUp);
router.patch('/:id/complete', completeFollowUp);
router.patch('/:id/cancel', cancelFollowUp);

module.exports = router;
