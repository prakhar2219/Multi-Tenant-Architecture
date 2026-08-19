const express = require('express');
const { getNotifications, markRead, markAllRead, simulateJobs } = require('./notification.controller');
const { protect } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getNotifications);

router.put('/mark-all-read', markAllRead);

router.route('/:id/read')
  .put(markRead);

router.route('/simulate-jobs')
  .post(simulateJobs);

module.exports = router;
