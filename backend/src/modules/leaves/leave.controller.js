const mongoose = require('mongoose');
const LeaveRequest = require('../../models/LeaveRequest');
const LeaveBalance = require('../../models/LeaveBalance');
const LeaveType = require('../../models/LeaveType');
const Holiday = require('../../models/Holiday');
const User = require('../../models/User');
const Appointment = require('../../models/Appointment');
const scopeService = require('../../services/scope.service');

// Helper to determine branch and clinic
const getBranchAndClinic = (req) => {
  const branch = req.user?.branch || req.query.branch || req.body.branch;
  const clinic = req.user?.clinic || req.query.clinic || req.body.clinic;
  return { branch, clinic };
};

// Map leave type string to LeaveBalance field name
const getBalanceKey = (leaveTypeName = '') => {
  const lower = leaveTypeName.toLowerCase();
  if (lower.includes('casual')) return 'casualLeave';
  if (lower.includes('sick')) return 'sickLeave';
  if (lower.includes('annual') || lower.includes('privilege') || lower.includes('earned')) return 'annualLeave';
  if (lower.includes('maternity')) return 'maternityLeave';
  if (lower.includes('paternity')) return 'paternityLeave';
  if (lower.includes('comp') || lower.includes('compensatory')) return 'compOff';
  return 'unpaidLeave';
};

/**
 * Get all leave requests with stats, filtering, and pagination
 */
exports.getLeaves = async (req, res) => {
  try {
    const { branch } = getBranchAndClinic(req);
    if (!branch) {
      return res.status(400).json({ success: false, message: 'Branch context is required' });
    }

    const {
      status,
      leaveType,
      role,
      search,
      startDate,
      endDate,
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const query = { branch };

    // Status filter
    if (status && status !== 'All') {
      query.status = status;
    }

    // Leave Type filter
    if (leaveType && leaveType !== 'All') {
      query.leaveType = leaveType;
    }

    // Role filter
    if (role && role !== 'All') {
      query['staffSnapshot.role'] = role;
    }

    // Date range filter
    if (startDate && endDate) {
      query.$or = [
        { fromDate: { $gte: new Date(startDate), $lte: new Date(endDate) } },
        { toDate: { $gte: new Date(startDate), $lte: new Date(endDate) } },
        { fromDate: { $lte: new Date(startDate) }, toDate: { $gte: new Date(endDate) } },
      ];
    }

    // Search filter (staff name, email, reason)
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { 'staffSnapshot.name': searchRegex },
        { 'staffSnapshot.email': searchRegex },
        { reason: searchRegex },
        { leaveType: searchRegex },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [leaves, totalCount, allBranchLeaves] = await Promise.all([
      LeaveRequest.find(query)
        .populate('staff', 'name email phone role avatar specialty')
        .populate('approvedBy', 'name email role')
        .populate('rejectedBy', 'name email role')
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      LeaveRequest.countDocuments(query),
      LeaveRequest.find({ branch }), // for overall KPIs
    ]);

    // KPI Summary Calculations
    const totalRequests = allBranchLeaves.length;
    const pendingCount = allBranchLeaves.filter((l) => l.status === 'Pending').length;
    const approvedCount = allBranchLeaves.filter((l) => l.status === 'Approved').length;
    const rejectedCount = allBranchLeaves.filter((l) => l.status === 'Rejected').length;

    const pendingPercent = totalRequests > 0 ? Math.round((pendingCount / totalRequests) * 100) : 0;
    const approvedPercent = totalRequests > 0 ? Math.round((approvedCount / totalRequests) * 100) : 0;
    const rejectedPercent = totalRequests > 0 ? Math.round((rejectedCount / totalRequests) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: leaves,
      pagination: {
        total: totalCount,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(totalCount / Number(limit)) || 1,
      },
      stats: {
        total: totalRequests,
        pending: pendingCount,
        pendingPercent,
        approved: approvedCount,
        approvedPercent,
        rejected: rejectedCount,
        rejectedPercent,
      },
    });
  } catch (error) {
    console.error('Error fetching leaves:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get leave details by ID with conflicting appointments and staff balance
 */
exports.getLeaveById = async (req, res) => {
  try {
    const { branch } = getBranchAndClinic(req);
    const { id } = req.params;

    const leave = await LeaveRequest.findOne({ _id: id, branch })
      .populate('staff', 'name email phone role avatar specialty workingHours')
      .populate('approvedBy', 'name email role')
      .populate('rejectedBy', 'name email role');

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    const staffId = leave.staff?._id || leave.staff;

    // Fetch staff leave balance
    const currentYear = new Date().getFullYear();
    const balance = await LeaveBalance.findOne({ branch, staff: staffId, year: currentYear });

    // Fetch conflicting patient appointments for this staff member during this leave period
    const startOfLeave = new Date(leave.fromDate);
    startOfLeave.setHours(0, 0, 0, 0);
    const endOfLeave = new Date(leave.toDate);
    endOfLeave.setHours(23, 59, 59, 999);

    const conflictingAppointments = await Appointment.find({
      branch,
      therapist: staffId,
      date: { $gte: startOfLeave, $lte: endOfLeave },
      status: { $nin: ['Cancelled', 'Completed'] },
    })
      .populate('patient', 'name phone email')
      .populate('service', 'name duration')
      .sort({ date: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      data: {
        ...leave.toObject(),
        balance: balance || null,
        conflictingAppointments,
        conflictingCount: conflictingAppointments.length,
      },
    });
  } catch (error) {
    console.error('Error fetching leave details:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Apply / Create a Leave Request
 */
exports.createLeave = async (req, res) => {
  try {
    const { branch, clinic } = getBranchAndClinic(req);
    if (!branch) {
      return res.status(400).json({ success: false, message: 'Branch context is required' });
    }

    const {
      staffId,
      leaveType,
      fromDate,
      toDate,
      isHalfDay = false,
      halfDayPeriod = 'First Half',
      reason,
      notes,
      documentUrl,
      documentName,
      status = 'Pending',
    } = req.body;

    // Determine target staff
    const targetStaffId = staffId || req.user?._id;
    if (!targetStaffId) {
      return res.status(400).json({ success: false, message: 'Staff member is required' });
    }

    const staffUser = await User.findById(targetStaffId);
    if (!staffUser) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    // Calculate total days
    const start = new Date(fromDate);
    const end = new Date(toDate);
    if (end < start) {
      return res.status(400).json({ success: false, message: 'End date cannot be earlier than start date' });
    }

    let diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
    if (isHalfDay) {
      diffDays = 0.5;
    }

    const newLeave = new LeaveRequest({
      clinic: clinic || staffUser.clinic,
      branch: branch || staffUser.branch,
      staff: targetStaffId,
      staffSnapshot: {
        name: staffUser.name,
        email: staffUser.email,
        phone: staffUser.phone,
        role: staffUser.role,
        avatar: staffUser.avatar,
        specialty: staffUser.specialty,
      },
      leaveType,
      fromDate: start,
      toDate: end,
      totalDays: diffDays,
      isHalfDay,
      halfDayPeriod,
      reason,
      notes,
      documentUrl,
      documentName,
      status,
      appliedBy: req.user?._id || targetStaffId,
    });

    if (status === 'Approved') {
      newLeave.approvedBy = req.user?._id;
      newLeave.approvedAt = new Date();
      newLeave.approvalNotes = 'Pre-approved upon creation';

      // Deduct balance
      const currentYear = new Date().getFullYear();
      const balanceKey = getBalanceKey(leaveType);
      await LeaveBalance.findOneAndUpdate(
        { branch, staff: targetStaffId, year: currentYear },
        { $inc: { [`${balanceKey}.used`]: diffDays } },
        { upsert: true }
      );
    }

    await newLeave.save();

    return res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: newLeave,
    });
  } catch (error) {
    console.error('Error creating leave request:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Approve Leave Request
 */
exports.approveLeave = async (req, res) => {
  try {
    const { branch } = getBranchAndClinic(req);
    const { id } = req.params;
    const { approvalNotes = '' } = req.body;

    const leave = await LeaveRequest.findOne({ _id: id, branch });
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    if (leave.status === 'Approved') {
      return res.status(400).json({ success: false, message: 'Leave request is already approved' });
    }

    leave.status = 'Approved';
    leave.approvedBy = req.user?._id;
    leave.approvedAt = new Date();
    leave.approvalNotes = approvalNotes;

    await leave.save();

    // Deduct leave balance
    const currentYear = new Date(leave.fromDate).getFullYear();
    const balanceKey = getBalanceKey(leave.leaveType);
    await LeaveBalance.findOneAndUpdate(
      { branch, staff: leave.staff, year: currentYear },
      { $inc: { [`${balanceKey}.used`]: leave.totalDays } },
      { upsert: true }
    );

    // Query conflicting appointments
    const startOfLeave = new Date(leave.fromDate);
    startOfLeave.setHours(0, 0, 0, 0);
    const endOfLeave = new Date(leave.toDate);
    endOfLeave.setHours(23, 59, 59, 999);

    const conflictingAppointments = await Appointment.find({
      branch,
      therapist: leave.staff,
      date: { $gte: startOfLeave, $lte: endOfLeave },
      status: { $nin: ['Cancelled', 'Completed'] },
    }).populate('patient', 'name phone');

    return res.status(200).json({
      success: true,
      message: 'Leave request approved successfully',
      data: leave,
      conflicts: conflictingAppointments,
    });
  } catch (error) {
    console.error('Error approving leave:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Reject Leave Request
 */
exports.rejectLeave = async (req, res) => {
  try {
    const { branch } = getBranchAndClinic(req);
    const { id } = req.params;
    const { rejectionReason = 'Administrative Decision', rejectionNotes = '' } = req.body;

    const leave = await LeaveRequest.findOne({ _id: id, branch });
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    // If it was previously approved, restore balance
    if (leave.status === 'Approved') {
      const currentYear = new Date(leave.fromDate).getFullYear();
      const balanceKey = getBalanceKey(leave.leaveType);
      await LeaveBalance.findOneAndUpdate(
        { branch, staff: leave.staff, year: currentYear },
        { $inc: { [`${balanceKey}.used`]: -leave.totalDays } }
      );
    }

    leave.status = 'Rejected';
    leave.rejectedBy = req.user?._id;
    leave.rejectedAt = new Date();
    leave.rejectionReason = rejectionReason;
    leave.rejectionNotes = rejectionNotes;

    await leave.save();

    return res.status(200).json({
      success: true,
      message: 'Leave request rejected',
      data: leave,
    });
  } catch (error) {
    console.error('Error rejecting leave:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Cancel Leave Request
 */
exports.cancelLeave = async (req, res) => {
  try {
    const { branch } = getBranchAndClinic(req);
    const { id } = req.params;

    const leave = await LeaveRequest.findOne({ _id: id, branch });
    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    if (leave.status === 'Approved') {
      const currentYear = new Date(leave.fromDate).getFullYear();
      const balanceKey = getBalanceKey(leave.leaveType);
      await LeaveBalance.findOneAndUpdate(
        { branch, staff: leave.staff, year: currentYear },
        { $inc: { [`${balanceKey}.used`]: -leave.totalDays } }
      );
    }

    leave.status = 'Cancelled';
    await leave.save();

    return res.status(200).json({
      success: true,
      message: 'Leave request cancelled successfully',
      data: leave,
    });
  } catch (error) {
    console.error('Error cancelling leave:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get visual Leave Calendar data (Month/Week/Day) with multi-day leaves and holidays
 */
exports.getLeaveCalendar = async (req, res) => {
  try {
    const { branch } = getBranchAndClinic(req);
    if (!branch) {
      return res.status(400).json({ success: false, message: 'Branch context is required' });
    }

    const { month, year, role, leaveType } = req.query;
    const targetYear = Number(year) || new Date().getFullYear();
    const targetMonth = month !== undefined ? Number(month) : new Date().getMonth(); // 0-indexed

    const startOfMonth = new Date(targetYear, targetMonth, 1);
    const endOfMonth = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59, 999);

    const query = {
      branch,
      status: { $in: ['Approved', 'Pending'] },
      $or: [
        { fromDate: { $gte: startOfMonth, $lte: endOfMonth } },
        { toDate: { $gte: startOfMonth, $lte: endOfMonth } },
        { fromDate: { $lte: startOfMonth }, toDate: { $gte: endOfMonth } },
      ],
    };

    if (role && role !== 'All') {
      query['staffSnapshot.role'] = role;
    }
    if (leaveType && leaveType !== 'All') {
      query.leaveType = leaveType;
    }

    const [leaves, holidays, staffList] = await Promise.all([
      LeaveRequest.find(query)
        .populate('staff', 'name email role avatar specialty')
        .sort({ fromDate: 1 }),
      Holiday.find({
        branch,
        date: { $gte: startOfMonth, $lte: endOfMonth },
      }).sort({ date: 1 }),
      User.find({
        branch,
        role: { $in: ['Therapist', 'Receptionist', 'Doctor', 'THERAPIST', 'RECEPTIONIST', 'DOCTOR'] },
      }).select('name email role avatar'),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        leaves,
        holidays,
        staffList,
        month: targetMonth,
        year: targetYear,
      },
    });
  } catch (error) {
    console.error('Error fetching leave calendar:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get Staff Leave Balances for all staff in branch
 */
exports.getLeaveBalances = async (req, res) => {
  try {
    const { branch, clinic } = getBranchAndClinic(req);
    if (!branch) {
      return res.status(400).json({ success: false, message: 'Branch context is required' });
    }

    const { role, search, year = new Date().getFullYear() } = req.query;

    // Fetch existing balances and populate staff
    const balances = await LeaveBalance.find({ branch, year: Number(year) })
      .populate('staff', 'name email phone role avatar specialty profilePic')
      .lean();

    // Map to unified structure
    let results = balances
      .filter((b) => b.staff) // ensure staff exists
      .map((b) => ({
        staff: {
          ...b.staff,
          role: b.staff.role === 'THERAPIST' ? 'Therapist' : b.staff.role === 'RECEPTIONIST' ? 'Receptionist' : b.staff.role,
        },
        balance: b,
      }));

    // If query filters applied
    if (role && role !== 'All Staff') {
      results = results.filter((r) => {
        if (role === 'Therapists') return r.staff.role?.toLowerCase().includes('therapist');
        if (role === 'Receptionists') return r.staff.role?.toLowerCase().includes('receptionist');
        return true;
      });
    }

    if (search) {
      const s = search.toLowerCase();
      results = results.filter(
        (r) => r.staff.name?.toLowerCase().includes(s) || r.staff.email?.toLowerCase().includes(s)
      );
    }

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Error fetching leave balances:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get Leave Settings (Leave types, workflow, holidays)
 */
exports.getLeaveSettings = async (req, res) => {
  try {
    const { branch, clinic } = getBranchAndClinic(req);
    if (!branch) {
      return res.status(400).json({ success: false, message: 'Branch context is required' });
    }

    const [leaveTypes, holidays] = await Promise.all([
      LeaveType.find({ branch }).sort({ createdAt: 1 }),
      Holiday.find({ branch }).sort({ date: 1 }),
    ]);

    const policy = {
      noticePeriodDays: 3,
      sandwichRuleEnabled: true,
      compOffValidityDays: 60,
      autoCancelPendingHours: 48,
      approvalWorkflow: [
        { step: 1, role: 'Branch Admin', action: 'Direct Approval / Review', mandatory: true },
        { step: 2, role: 'Clinic Director', action: 'Approval for > 5 Consecutive Days', mandatory: false },
      ],
    };

    return res.status(200).json({
      success: true,
      data: {
        leaveTypes,
        holidays,
        policy,
      },
    });
  } catch (error) {
    console.error('Error fetching leave settings:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Create Leave Type
 */
exports.createLeaveType = async (req, res) => {
  try {
    const { branch, clinic } = getBranchAndClinic(req);
    const { name, daysPerYear, paid, carryForward, maxCarryForwardDays, appliesTo, color, description } = req.body;

    const leaveType = new LeaveType({
      clinic: clinic || req.user?.clinic,
      branch: branch || req.user?.branch,
      name,
      daysPerYear: Number(daysPerYear) || 12,
      paid: paid !== undefined ? paid : true,
      carryForward: carryForward || false,
      maxCarryForwardDays: Number(maxCarryForwardDays) || 0,
      appliesTo: appliesTo || 'All Staff',
      color: color || '#3B82F6',
      description: description || '',
    });

    await leaveType.save();

    return res.status(201).json({
      success: true,
      message: 'Leave type created successfully',
      data: leaveType,
    });
  } catch (error) {
    console.error('Error creating leave type:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Add Branch Holiday
 */
exports.createHoliday = async (req, res) => {
  try {
    const { branch, clinic } = getBranchAndClinic(req);
    const { name, date, type, description } = req.body;

    const holidayDate = new Date(date);
    const dayName = holidayDate.toLocaleDateString('en-US', { weekday: 'long' });

    const holiday = new Holiday({
      clinic: clinic || req.user?.clinic,
      branch: branch || req.user?.branch,
      name,
      date: holidayDate,
      day: dayName,
      type: type || 'National Holiday',
      status: holidayDate >= new Date() ? 'Upcoming' : 'Passed',
      description: description || '',
    });

    await holiday.save();

    return res.status(201).json({
      success: true,
      message: 'Holiday added successfully',
      data: holiday,
    });
  } catch (error) {
    console.error('Error adding holiday:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Delete Branch Holiday
 */
exports.deleteHoliday = async (req, res) => {
  try {
    const { branch } = getBranchAndClinic(req);
    const { id } = req.params;

    await Holiday.findOneAndDelete({ _id: id, branch });

    return res.status(200).json({
      success: true,
      message: 'Holiday deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting holiday:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
