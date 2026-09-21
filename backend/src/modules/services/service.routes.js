const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getServiceTherapists,
  assignTherapists,
  updateTherapistPricing,
  removeTherapistFromService,
  batchUpdatePricing
} = require('./service.controller');

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getServices)
  .post(createService);

router.route('/:id')
  .get(getServiceById)
  .put(updateService)
  .delete(deleteService);

router.route('/:id/therapists')
  .get(getServiceTherapists)
  .post(assignTherapists);

router.route('/:id/therapists/:therapistId')
  .put(updateTherapistPricing)
  .delete(removeTherapistFromService);

router.route('/:id/pricing')
  .put(batchUpdatePricing);

module.exports = router;
