const User = require('../../models/User');
const ClinicBranch = require('../../models/Branch');
const Patient = require('../../models/Patient');
const Appointment = require('../../models/Appointment');
const auditHelper = require('../superadmin/audit.helper');
const scopeService = require('../../services/scope.service');

// @desc    Get all staff members for current clinic tenant
// @route   GET /api/v1/users/staff
// @access  Private
exports.getStaff = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user);
    const staff = await User.find(filter).populate('branch');
    res.status(200).json({ success: true, count: staff.length, data: staff });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a staff member under current clinic
// @route   POST /api/v1/users/staff
// @access  Private/ClinicAdmin, BranchAdmin
exports.createStaff = async (req, res, next) => {
  const { name, email, password, role, branch } = req.body;

  try {
    const resolvedRole = role ? role.toUpperCase().replace(' ', '_') : '';
    // Prevent privilege escalation
    if (resolvedRole === 'SUPER_ADMIN' || !['CLINIC_ADMIN', 'BRANCH_ADMIN', 'THERAPIST', 'RECEPTIONIST'].includes(resolvedRole)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Unauthorized: You do not have permission to create this role type' 
      });
    }

    let resolvedBranch = branch;
    if (req.user.role === 'BRANCH_ADMIN') {
      resolvedBranch = req.user.branch;
    }

    // Validate that the branch belongs to the same clinic
    if (resolvedBranch) {
      const branchObj = await ClinicBranch.findOne({ _id: resolvedBranch, clinic: req.user.clinic });
      if (!branchObj) {
        return res.status(400).json({ success: false, error: 'Invalid branch' });
      }
    }

    // 1. Check if email already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email is already registered' });
    }

    // 2. Create staff user
    const staff = await User.create({
      name,
      email,
      password,
      role: resolvedRole,
      clinic: req.user.clinic,
      branch: resolvedBranch
    });

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Created Staff Member Account',
      staff.email,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a staff member
// @route   PUT /api/v1/users/staff/:id
// @access  Private/ClinicAdmin, BranchAdmin
exports.updateStaff = async (req, res, next) => {
  const { name, email, role, branch, phone } = req.body;
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id });
    const staff = await User.findOne(filter);
    if (!staff) {
      return res.status(404).json({ success: false, error: 'Staff member not found or out of scope' });
    }

    const resolvedRole = role ? role.toUpperCase().replace(' ', '_') : undefined;
    if (resolvedRole && (resolvedRole === 'SUPER_ADMIN' || !['CLINIC_ADMIN', 'BRANCH_ADMIN', 'THERAPIST', 'RECEPTIONIST'].includes(resolvedRole))) {
      return res.status(403).json({ success: false, error: 'Invalid role assignment' });
    }

    let resolvedBranch = branch;
    if (req.user.role === 'BRANCH_ADMIN') {
      resolvedBranch = req.user.branch;
    }

    if (resolvedBranch) {
      const branchObj = await ClinicBranch.findOne({ _id: resolvedBranch, clinic: req.user.clinic });
      if (!branchObj) {
        return res.status(400).json({ success: false, error: 'Branch does not belong to your clinic' });
      }
    }

    staff.name = name || staff.name;
    staff.email = email || staff.email;
    if (resolvedRole) staff.role = resolvedRole;
    if (resolvedBranch !== undefined) staff.branch = resolvedBranch;
    staff.phone = phone || staff.phone;

    if (req.body.appointmentFee !== undefined) {
      if (!['SUPER_ADMIN', 'CLINIC_ADMIN', 'BRANCH_ADMIN'].includes(req.user.role)) {
        return res.status(403).json({ success: false, error: 'Unauthorized to change appointment fee' });
      }
      if (staff.role !== 'THERAPIST') {
        return res.status(400).json({ success: false, error: 'Appointment fee can only be set for therapists' });
      }
      staff.appointmentFee = Number(req.body.appointmentFee);
    }

    await staff.save();

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Updated Staff Member Profile',
      staff.email,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle staff account status (Active/Suspended)
// @route   PUT /api/v1/users/staff/:id/status
// @access  Private/ClinicAdmin, BranchAdmin
exports.toggleStaffStatus = async (req, res, next) => {
  const { status } = req.body;
  if (!status || !['Active', 'Suspended'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Please specify status: Active or Suspended' });
  }

  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id });
    const staff = await User.findOne(filter);
    if (!staff) {
      return res.status(404).json({ success: false, error: 'Staff member not found or out of scope' });
    }

    // Prevents suspending self
    if (staff._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, error: 'You cannot suspend your own admin account' });
    }

    staff.status = status;
    await staff.save();

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      `${status === 'Active' ? 'Activated' : 'Suspended'} Staff Account`,
      staff.email,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset staff password
// @route   PUT /api/v1/users/staff/:id/reset-password
// @access  Private/ClinicAdmin, BranchAdmin
exports.resetStaffPassword = async (req, res, next) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
  }

  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id });
    const staff = await User.findOne(filter);
    if (!staff) {
      return res.status(404).json({ success: false, error: 'Staff member not found or out of scope' });
    }

    staff.password = newPassword;
    await staff.save();

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Reset Staff Member Password',
      staff.email,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a staff member
// @route   DELETE /api/v1/users/staff/:id
// @access  Private/ClinicAdmin, BranchAdmin
exports.deleteStaff = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id });
    const staff = await User.findOne(filter);
    if (!staff) {
      return res.status(404).json({ success: false, error: 'Staff member not found or out of scope' });
    }

    // Don't let admin delete themselves
    if (staff._id.toString() === req.user.id) {
      return res.status(400).json({ success: false, error: 'You cannot delete your own admin account' });
    }

    await User.findByIdAndDelete(req.params.id);

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Deleted Staff Member Account',
      staff.email,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all therapists in the clinic
// @route   GET /api/v1/users/therapists
// @access  Private
exports.getTherapists = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { role: 'THERAPIST' });

    if (req.query.status && req.query.status !== 'All') {
      filter.therapistStatus = req.query.status;
    }
    if (req.query.specialization && req.query.specialization !== 'All') {
      filter.$or = [
        { specialization: new RegExp(req.query.specialization, 'i') },
        { domain: new RegExp(req.query.specialization, 'i') }
      ];
    }

    let therapists = await User.find(filter).populate('branch');

    if (req.query.search) {
      const q = req.query.search.toLowerCase();
      therapists = therapists.filter(t => {
        const name = t.name?.toLowerCase() || '';
        const spec = t.specialization?.toLowerCase() || '';
        const desig = t.designation?.toLowerCase() || '';
        const domain = t.domain?.toLowerCase() || '';
        return name.includes(q) || spec.includes(q) || desig.includes(q) || domain.includes(q);
      });
    }

    res.status(200).json({ success: true, count: therapists.length, data: therapists });
  } catch (err) {
    next(err);
  }
};

// @desc    Get therapist workload statistics
// @route   GET /api/v1/users/therapists/details
// @access  Private/ClinicAdmin, BranchAdmin
exports.getTherapistWorkloads = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { role: 'THERAPIST' });
    const therapists = await User.find(filter).populate('branch');

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);

    const data = await Promise.all(
      therapists.map(async (t) => {
        const activePatientsCount = await Patient.countDocuments({ assignedTherapist: t._id });
        const apptsTodayCount = await Appointment.countDocuments({ therapist: t._id, date: { $gte: today, $lte: endOfToday } });
        const apptsUpcomingCount = await Appointment.countDocuments({ therapist: t._id, date: { $gte: new Date() } });
        return {
          _id: t._id,
          name: t.name,
          email: t.email,
          branchName: t.branch ? t.branch.name : 'Central',
          status: t.status || 'Active',
          activePatientsCount,
          apptsTodayCount,
          apptsUpcomingCount
        };
      })
    );

    res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};
