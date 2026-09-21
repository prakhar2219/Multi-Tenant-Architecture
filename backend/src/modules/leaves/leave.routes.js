const express = require('express');
const {
  getLeaves,
  getLeaveById,
  createLeave,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getLeaveCalendar,
  getLeaveBalances,
  getLeaveSettings,
  createLeaveType,
  createHoliday,
  deleteHoliday,
} = require('./leave.controller');
const { protect, authorize } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', getLeaves);
router.get('/calendar', getLeaveCalendar);
router.get('/balances', getLeaveBalances);
router.get('/settings', getLeaveSettings);
router.get('/:id', getLeaveById);

router.post('/', createLeave);
router.post('/:id/approve', authorize('Clinic Admin', 'Super Admin'), approveLeave);
router.post('/:id/reject', authorize('Clinic Admin', 'Super Admin'), rejectLeave);
router.post('/:id/cancel', cancelLeave);

// Settings
router.post('/types', authorize('Clinic Admin', 'Super Admin'), createLeaveType);
router.post('/holidays', authorize('Clinic Admin', 'Super Admin'), createHoliday);
router.delete('/holidays/:id', authorize('Clinic Admin', 'Super Admin'), deleteHoliday);

module.exports = router;
