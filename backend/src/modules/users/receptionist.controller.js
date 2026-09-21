const Receptionist = require('../../models/Receptionist');
const User = require('../../models/User');
const ClinicBranch = require('../../models/Branch');

// Helper to compute display working hours and days from weeklySchedule
function computeWorkingHoursSummary(weeklySchedule) {
  if (!Array.isArray(weeklySchedule) || weeklySchedule.length === 0) {
    return { workingHours: '9:00 AM – 5:00 PM', workingDays: 'Mon – Sat' };
  }
  const workingRows = weeklySchedule.filter(w => w.isWorking);
  if (workingRows.length === 0) {
    return { workingHours: 'Closed', workingDays: 'None' };
  }

  const firstWorking = workingRows[0];
  const workingHours = `${firstWorking.startTime || '09:00 AM'} – ${firstWorking.endTime || '05:00 PM'}`;

  // Days string
  const dayAbbrMap = {
    Monday: 'Mon',
    Tuesday: 'Tue',
    Wednesday: 'Wed',
    Thursday: 'Thu',
    Friday: 'Fri',
    Saturday: 'Sat',
    Sunday: 'Sun'
  };
  const days = workingRows.map(w => dayAbbrMap[w.day] || w.day);
  let workingDays = days.join(', ');
  if (days.length === 6 && !days.includes('Sun')) workingDays = 'Mon – Sat';
  else if (days.length === 5 && !days.includes('Sat') && !days.includes('Sun')) workingDays = 'Mon – Fri';
  else if (days.length === 7) workingDays = 'Mon – Sun';

  return { workingHours, workingDays };
}

// Default standard weekly schedule
const defaultWeeklySchedule = [
  { day: 'Monday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
  { day: 'Tuesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
  { day: 'Wednesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
  { day: 'Thursday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
  { day: 'Friday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
  { day: 'Saturday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
  { day: 'Sunday', isWorking: false, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '-', breakStart: '', breakEnd: '', breaks: [] }
];

// @desc    Get all receptionists for branch with search, filter, and stats
// @route   GET /api/v1/receptionists
// @access  Private (Branch Admin, Clinic Admin, Super Admin)
exports.getReceptionists = async (req, res) => {
  try {
    let branchId = req.user.branch;
    if (['SUPER_ADMIN', 'CLINIC_ADMIN'].includes(req.user.role) && req.query.branchId) {
      branchId = req.query.branchId;
    }

    if (!branchId) {
      return res.status(400).json({ success: false, message: 'Branch context is required' });
    }

    const baseQuery = { branch: branchId };
    if (req.user.clinic) {
      baseQuery.clinic = req.user.clinic;
    }

    // 1. Calculate Summary KPI Counts
    const allBranchReceptionists = await Receptionist.find(baseQuery).lean();
    const total = allBranchReceptionists.length;
    const active = allBranchReceptionists.filter(r => r.status === 'Active').length;
    const onLeave = allBranchReceptionists.filter(r => r.status === 'On Leave').length;
    const inactive = allBranchReceptionists.filter(r => r.status === 'Inactive').length;

    // 2. Build Filtered Query
    const query = { ...baseQuery };

    // Search query: name, email, phone, employeeId
    if (req.query.search && req.query.search.trim() !== '') {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
        { employeeId: searchRegex }
      ];
    }

    // Status filter
    if (req.query.status && req.query.status !== 'All') {
      query.status = req.query.status;
    }

    // Working Day filter
    if (req.query.workingDay && req.query.workingDay !== 'All' && req.query.workingDay !== 'All Working Days') {
      const dayTarget = req.query.workingDay;
      query.weeklySchedule = {
        $elemMatch: {
          $or: [
            { day: dayTarget, isWorking: true },
            { day: new RegExp(`^${dayTarget}`, 'i'), isWorking: true }
          ]
        }
      };
    }

    // Sorting
    let sort = { createdAt: -1 };
    if (req.query.sort) {
      if (req.query.sort === 'Name (A-Z)') sort = { name: 1 };
      else if (req.query.sort === 'Name (Z-A)') sort = { name: -1 };
      else if (req.query.sort === 'Newest') sort = { createdAt: -1 };
      else if (req.query.sort === 'Oldest') sort = { createdAt: 1 };
    }

    const receptionists = await Receptionist.find(query)
      .populate('user', 'email role status lastLogin')
      .populate('branch', 'name address')
      .sort(sort)
      .lean();

    res.status(200).json({
      success: true,
      count: receptionists.length,
      stats: {
        total,
        active,
        onLeave,
        inactive
      },
      data: receptionists
    });
  } catch (err) {
    console.error('Error fetching receptionists:', err);
    res.status(500).json({ success: false, message: 'Server error fetching receptionists', error: err.message });
  }
};

// @desc    Get single receptionist details
// @route   GET /api/v1/receptionists/:id
// @access  Private (Branch Admin, Clinic Admin, Super Admin)
exports.getReceptionistById = async (req, res) => {
  try {
    const receptionist = await Receptionist.findById(req.params.id)
      .populate('user', 'email role status lastLogin')
      .populate('branch', 'name address');

    if (!receptionist) {
      return res.status(404).json({ success: false, message: 'Receptionist not found' });
    }

    res.status(200).json({
      success: true,
      data: receptionist
    });
  } catch (err) {
    console.error('Error fetching receptionist profile:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// @desc    Create a new receptionist (User + Receptionist profile + Schedule)
// @route   POST /api/v1/receptionists
// @access  Private (Branch Admin, Clinic Admin)
exports.createReceptionist = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      employeeId,
      joiningDate,
      profilePic,
      status = 'Active',
      notes,
      weeklySchedule = defaultWeeklySchedule,
      password = 'receptionist123'
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and email are required' });
    }

    const branchId = req.user.branch;
    const clinicId = req.user.clinic;

    if (!branchId) {
      return res.status(400).json({ success: false, message: 'Branch context is required' });
    }

    // 1. Check or create User account
    let user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      // If user exists, check role
      if (user.role !== 'RECEPTIONIST') {
        return res.status(400).json({ success: false, message: `Email is already assigned to a ${user.role} user` });
      }
      user.name = name;
      user.phone = phone || user.phone;
      user.branch = branchId;
      user.clinic = clinicId;
      user.status = status === 'Inactive' ? 'Suspended' : 'Active';
      await user.save();
    } else {
      user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        role: 'RECEPTIONIST',
        clinic: clinicId,
        branch: branchId,
        phone: phone || '',
        status: status === 'Inactive' ? 'Suspended' : 'Active'
      });
    }

    // 2. Check if Receptionist profile already exists
    let receptionist = await Receptionist.findOne({
      $or: [
        { email: email.toLowerCase(), branch: branchId },
        { user: user._id }
      ]
    });

    const { workingHours, workingDays } = computeWorkingHoursSummary(weeklySchedule);

    const initialLog = {
      action: 'Receptionist created',
      performedBy: req.user.name || 'Branch Admin',
      details: 'New receptionist added',
      timestamp: new Date()
    };

    if (receptionist) {
      receptionist.name = name;
      receptionist.phone = phone || receptionist.phone;
      receptionist.employeeId = employeeId || receptionist.employeeId;
      receptionist.joiningDate = joiningDate || receptionist.joiningDate;
      receptionist.profilePic = profilePic || receptionist.profilePic;
      receptionist.status = status;
      receptionist.notes = notes || receptionist.notes;
      receptionist.weeklySchedule = weeklySchedule;
      receptionist.workingHours = workingHours;
      receptionist.workingDays = workingDays;
      receptionist.activityLogs.unshift(initialLog);
      await receptionist.save();
    } else {
      receptionist = await Receptionist.create({
        user: user._id,
        clinic: clinicId,
        branch: branchId,
        employeeId: employeeId || `EMP-${Math.floor(100 + Math.random() * 900)}`,
        name,
        email: email.toLowerCase(),
        phone: phone || '',
        profilePic: profilePic || '',
        status,
        joiningDate: joiningDate || new Date(),
        notes: notes || 'Handles front desk operations and patient coordination. Trained in appointment scheduling and payments.',
        weeklySchedule,
        workingHours,
        workingDays,
        activityLogs: [initialLog],
        lastLogin: new Date()
      });
    }

    const populated = await Receptionist.findById(receptionist._id)
      .populate('user', 'email role status lastLogin')
      .populate('branch', 'name address');

    res.status(201).json({
      success: true,
      message: 'Receptionist created successfully',
      data: populated
    });
  } catch (err) {
    console.error('Error creating receptionist:', err);
    res.status(500).json({ success: false, message: 'Failed to create receptionist', error: err.message });
  }
};

// @desc    Update receptionist details (Personal, Employment, Notes)
// @route   PUT /api/v1/receptionists/:id
// @access  Private (Branch Admin, Clinic Admin)
exports.updateReceptionist = async (req, res) => {
  try {
    const receptionist = await Receptionist.findById(req.params.id);
    if (!receptionist) {
      return res.status(404).json({ success: false, message: 'Receptionist not found' });
    }

    const {
      name,
      email,
      phone,
      employeeId,
      joiningDate,
      profilePic,
      status,
      notes,
      weeklySchedule
    } = req.body;

    const changes = [];

    if (name && name !== receptionist.name) {
      changes.push(`Name changed to ${name}`);
      receptionist.name = name;
    }
    if (email && email.toLowerCase() !== receptionist.email) {
      changes.push(`Email changed to ${email.toLowerCase()}`);
      receptionist.email = email.toLowerCase();
    }
    if (phone !== undefined && phone !== receptionist.phone) {
      changes.push('Phone number updated');
      receptionist.phone = phone;
    }
    if (employeeId !== undefined && employeeId !== receptionist.employeeId) {
      changes.push(`Employee ID changed to ${employeeId}`);
      receptionist.employeeId = employeeId;
    }
    if (joiningDate) {
      receptionist.joiningDate = joiningDate;
    }
    if (profilePic !== undefined) {
      receptionist.profilePic = profilePic;
    }
    if (notes !== undefined) {
      receptionist.notes = notes;
    }
    if (status && status !== receptionist.status) {
      changes.push(`Status changed to ${status}`);
      receptionist.status = status;
    }
    if (weeklySchedule && Array.isArray(weeklySchedule)) {
      receptionist.weeklySchedule = weeklySchedule;
      const { workingHours, workingDays } = computeWorkingHoursSummary(weeklySchedule);
      receptionist.workingHours = workingHours;
      receptionist.workingDays = workingDays;
      changes.push('Working hours changed');
    }

    // Sync with User account
    if (receptionist.user) {
      const user = await User.findById(receptionist.user);
      if (user) {
        if (name) user.name = name;
        if (email) user.email = email.toLowerCase();
        if (phone !== undefined) user.phone = phone;
        if (status) user.status = status === 'Inactive' ? 'Suspended' : 'Active';
        await user.save();
      }
    }

    // Append activity log
    receptionist.activityLogs.unshift({
      action: 'Updated profile',
      performedBy: req.user.name || 'Branch Admin',
      details: changes.length > 0 ? changes.join(', ') : 'Profile details updated',
      timestamp: new Date()
    });

    await receptionist.save();

    const updated = await Receptionist.findById(receptionist._id)
      .populate('user', 'email role status lastLogin')
      .populate('branch', 'name address');

    res.status(200).json({
      success: true,
      message: 'Receptionist updated successfully',
      data: updated
    });
  } catch (err) {
    console.error('Error updating receptionist:', err);
    res.status(500).json({ success: false, message: 'Failed to update receptionist', error: err.message });
  }
};

// @desc    Update receptionist status (Active, On Leave, Inactive)
// @route   PUT /api/v1/receptionists/:id/status
// @access  Private (Branch Admin, Clinic Admin)
exports.updateReceptionistStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Active', 'On Leave', 'Inactive'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const receptionist = await Receptionist.findById(req.params.id);
    if (!receptionist) {
      return res.status(404).json({ success: false, message: 'Receptionist not found' });
    }

    const prevStatus = receptionist.status;
    receptionist.status = status;

    // Sync User login status
    if (receptionist.user) {
      const user = await User.findById(receptionist.user);
      if (user) {
        user.status = status === 'Inactive' ? 'Suspended' : 'Active';
        await user.save();
      }
    }

    // Append action log
    let action = 'Updated profile';
    let details = `Status changed from ${prevStatus} to ${status}`;
    if (status === 'Active') {
      action = 'Account activated';
      details = 'Account set to active';
    } else if (status === 'On Leave') {
      action = 'Marked on leave';
      details = 'Marked on leave by admin';
    } else if (status === 'Inactive') {
      action = 'Deactivated account';
      details = 'Account set to inactive';
    }

    receptionist.activityLogs.unshift({
      action,
      performedBy: req.user.name || 'Branch Admin',
      details,
      timestamp: new Date()
    });

    await receptionist.save();

    const updated = await Receptionist.findById(receptionist._id)
      .populate('user', 'email role status lastLogin')
      .populate('branch', 'name address');

    res.status(200).json({
      success: true,
      message: `Receptionist status updated to ${status}`,
      data: updated
    });
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// @desc    Update receptionist weekly schedule
// @route   PUT /api/v1/receptionists/:id/schedule
// @access  Private (Branch Admin, Clinic Admin)
exports.updateReceptionistSchedule = async (req, res) => {
  try {
    const { weeklySchedule } = req.body;
    if (!Array.isArray(weeklySchedule)) {
      return res.status(400).json({ success: false, message: 'weeklySchedule must be an array' });
    }

    const receptionist = await Receptionist.findById(req.params.id);
    if (!receptionist) {
      return res.status(404).json({ success: false, message: 'Receptionist not found' });
    }

    receptionist.weeklySchedule = weeklySchedule;
    const { workingHours, workingDays } = computeWorkingHoursSummary(weeklySchedule);
    receptionist.workingHours = workingHours;
    receptionist.workingDays = workingDays;

    receptionist.activityLogs.unshift({
      action: 'Schedule updated',
      performedBy: req.user.name || 'Branch Admin',
      details: 'Working hours changed',
      timestamp: new Date()
    });

    await receptionist.save();

    res.status(200).json({
      success: true,
      message: 'Schedule updated successfully',
      data: receptionist
    });
  } catch (err) {
    console.error('Error updating schedule:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// @desc    Reset / generate new password for receptionist
// @route   POST /api/v1/receptionists/:id/reset-password
// @access  Private (Branch Admin, Clinic Admin)
exports.resetReceptionistPassword = async (req, res) => {
  try {
    const receptionist = await Receptionist.findById(req.params.id);
    if (!receptionist) {
      return res.status(404).json({ success: false, message: 'Receptionist not found' });
    }

    const { newPassword = 'receptionist123' } = req.body;

    if (receptionist.user) {
      const user = await User.findById(receptionist.user);
      if (user) {
        user.password = newPassword;
        await user.save();
      }
    }

    receptionist.activityLogs.unshift({
      action: 'Password reset',
      performedBy: req.user.name || 'Branch Admin',
      details: 'Password reset link sent',
      timestamp: new Date()
    });

    await receptionist.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully and logged in activity audit trail'
    });
  } catch (err) {
    console.error('Error resetting password:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// @desc    Get activity logs for receptionist with filter
// @route   GET /api/v1/receptionists/:id/activity-logs
// @access  Private (Branch Admin, Clinic Admin)
exports.getReceptionistActivityLogs = async (req, res) => {
  try {
    const receptionist = await Receptionist.findById(req.params.id);
    if (!receptionist) {
      return res.status(404).json({ success: false, message: 'Receptionist not found' });
    }

    let logs = [...(receptionist.activityLogs || [])];

    // Filter by action
    if (req.query.action && req.query.action !== 'All' && req.query.action !== 'All Activities') {
      logs = logs.filter(l => l.action.toLowerCase() === req.query.action.toLowerCase());
    }

    // Filter by date range
    if (req.query.startDate) {
      const s = new Date(req.query.startDate);
      logs = logs.filter(l => new Date(l.timestamp) >= s);
    }
    if (req.query.endDate) {
      const e = new Date(req.query.endDate);
      e.setHours(23, 59, 59, 999);
      logs = logs.filter(l => new Date(l.timestamp) <= e);
    }

    // Sort by timestamp desc
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (err) {
    console.error('Error fetching activity logs:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
