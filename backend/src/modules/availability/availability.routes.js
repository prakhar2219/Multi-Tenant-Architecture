const express = require('express');
const { getMyAvailability, saveAvailability, deleteAvailability } = require('./availability.controller');
const { protect } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getMyAvailability)
  .post(saveAvailability);

router.route('/:id')
  .delete(deleteAvailability);

module.exports = router;
