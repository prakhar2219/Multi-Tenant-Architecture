const User = require('../../models/User');
const ClinicBranch = require('../../models/Branch');
const Appointment = require('../../models/Appointment');
const Patient = require('../../models/Patient');
const auditHelper = require('../superadmin/audit.helper');
const scopeService = require('../../services/scope.service');

// Helper to generate default weekly schedule if none exists
const getDefaultWeeklySchedule = () => [
  { day: 'Monday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
  { day: 'Tuesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
  { day: 'Wednesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
  { day: 'Thursday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
  { day: 'Friday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
  { day: 'Saturday', startTime: '9:00 AM', endTime: '1:00 PM', breakTime: '-', breakStart: '', breakEnd: '', isWorking: true },
  { day: 'Sunday', startTime: '-', endTime: '-', breakTime: '-', breakStart: '', breakEnd: '', isWorking: false }
];

// Helper to generate default services if none exists
const getDefaultServices = (fee = 1000) => [
  { name: 'Physiotherapy Session', duration: 60, fee: fee, status: 'Active' },
  { name: 'Post-Surgical Rehab', duration: 60, fee: fee, status: 'Active' },
  { name: 'Sports Injury Rehab', duration: 45, fee: Math.max(fee - 100, 500), status: 'Active' },
  { name: 'Mobility Training', duration: 45, fee: Math.max(fee - 200, 500), status: 'Active' }
];

// @desc    Get all therapists for current tenant/branch with filtering, stats & search
// @route   GET /api/v1/therapists
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin, Receptionist)
exports.getTherapists = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { role: 'THERAPIST' });

    let therapists = await User.find(filter).populate('branch').sort({ createdAt: -1 });

    // Calculate total summary stats before filtering
    const totalCount = therapists.length;
    const activeCount = therapists.filter(t => (t.therapistStatus || t.status) === 'Active').length;
    const onLeaveCount = therapists.filter(t => (t.therapistStatus || t.status) === 'On Leave').length;
    const inactiveCount = therapists.filter(t => (t.therapistStatus || t.status) === 'Inactive').length;

    // Apply status filter
    if (req.query.status && req.query.status !== 'All') {
      therapists = therapists.filter(t => (t.therapistStatus || t.status || 'Active') === req.query.status);
    }

    // Apply specialization filter
    if (req.query.specialization && req.query.specialization !== 'All') {
      const spec = req.query.specialization.toLowerCase();
      therapists = therapists.filter(t => 
        (t.specialization && t.specialization.toLowerCase().includes(spec)) ||
        (t.domain && t.domain.toLowerCase().includes(spec))
      );
    }

    // Apply text search
    if (req.query.search) {
      const q = req.query.search.toLowerCase().trim();
      therapists = therapists.filter(t => {
        const name = (t.name || '').toLowerCase();
        const spec = (t.specialization || '').toLowerCase();
        const desig = (t.designation || '').toLowerCase();
        const email = (t.email || '').toLowerCase();
        const phone = (t.phone || '').toLowerCase();
        return name.includes(q) || spec.includes(q) || desig.includes(q) || email.includes(q) || phone.includes(q);
      });
    }

    // Apply sorting
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'name-asc':
        case 'Name (A-Z)':
          therapists.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
          break;
        case 'name-desc':
        case 'Name (Z-A)':
          therapists.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
          break;
        case 'fee-asc':
        case 'Fee (Low to High)':
          therapists.sort((a, b) => (a.appointmentFee || 0) - (b.appointmentFee || 0));
          break;
        case 'fee-desc':
        case 'Fee (High to Low)':
          therapists.sort((a, b) => (b.appointmentFee || 0) - (a.appointmentFee || 0));
          break;
        default:
          break;
      }
    }

    res.status(200).json({
      success: true,
      count: therapists.length,
      stats: {
        total: totalCount,
        active: activeCount,
        onLeave: onLeaveCount,
        inactive: inactiveCount
      },
      data: therapists
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single therapist by ID
// @route   GET /api/v1/therapists/:id
// @access  Private
exports.getTherapistById = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter).populate('branch');

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    // Ensure weekly schedule and services are populated with defaults if missing
    let updated = false;
    if (!therapist.weeklySchedule || therapist.weeklySchedule.length === 0) {
      therapist.weeklySchedule = getDefaultWeeklySchedule();
      updated = true;
    }
    if (!therapist.servicesOffered || therapist.servicesOffered.length === 0) {
      therapist.servicesOffered = getDefaultServices(therapist.appointmentFee || 1000);
      updated = true;
    }
    if (updated) {
      await therapist.save();
    }

    res.status(200).json({ success: true, data: therapist });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new therapist (User Account + Therapist Profile)
// @route   POST /api/v1/therapists
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.createTherapist = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      title = 'Dr.',
      gender = 'Female',
      designation = 'Physiotherapist',
      specialization = 'Orthopedic',
      qualification = '',
      experience = '',
      aboutMe = '',
      languages = ['English', 'Hindi'],
      sessionFee,
      appointmentFee,
      sessionDuration = 60,
      workingHours = '9:00 AM – 5:00 PM',
      workingDays = 'Mon – Sat',
      therapistStatus = 'Active',
      profilePic = '',
      servicesOffered,
      weeklySchedule,
      branch
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide full name, email and password' });
    }

    // 1. Resolve Branch ID
    let resolvedBranch = branch;
    if (req.user.role === 'BRANCH_ADMIN') {
      resolvedBranch = req.user.branch;
    } else if (!resolvedBranch && req.user.clinic) {
      const defaultBranch = await ClinicBranch.findOne({ clinic: req.user.clinic });
      if (defaultBranch) resolvedBranch = defaultBranch._id;
    }

    if (!resolvedBranch) {
      return res.status(400).json({ success: false, error: 'A valid branch office must be assigned' });
    }

    // 2. Check if email already registered
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Email is already registered' });
    }

    const finalFee = Number(sessionFee || appointmentFee || 1000);

    // 3. Prepare weekly schedule
    const scheduleToSave = Array.isArray(weeklySchedule) && weeklySchedule.length > 0
      ? weeklySchedule
      : getDefaultWeeklySchedule();

    // 4. Prepare services
    const servicesToSave = Array.isArray(servicesOffered) && servicesOffered.length > 0
      ? servicesOffered
      : getDefaultServices(finalFee);

    // 5. Create unified therapist account
    const therapist = await User.create({
      name: name.startsWith('Dr.') ? name : `${title} ${name}`.trim(),
      email,
      password,
      role: 'THERAPIST',
      clinic: req.user.clinic,
      branch: resolvedBranch,
      phone: phone || '',
      title,
      gender,
      designation,
      specialization,
      qualification,
      experience,
      aboutMe,
      languages: Array.isArray(languages) ? languages : [languages],
      appointmentFee: finalFee,
      sessionDuration: Number(sessionDuration) || 60,
      workingHours,
      workingDays,
      therapistStatus: therapistStatus || 'Active',
      status: 'Active',
      profilePic: profilePic || 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150',
      servicesOffered: servicesToSave,
      weeklySchedule: scheduleToSave,
      activityLogs: [{
        action: 'Created therapist account',
        performedBy: req.user.name || 'Branch Admin',
        details: `Account created with fee ₹${finalFee} and ${sessionDuration} min duration`,
        timestamp: new Date()
      }]
    });

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Created Therapist Profile & Account',
      therapist.email,
      'Success',
      req.ip
    );

    const populated = await User.findById(therapist._id).populate('branch');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Update therapist profile & clinical information
// @route   PUT /api/v1/therapists/:id
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.updateTherapist = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    const {
      name,
      email,
      phone,
      title,
      gender,
      designation,
      specialization,
      qualification,
      experience,
      aboutMe,
      languages,
      sessionFee,
      appointmentFee,
      sessionDuration,
      workingHours,
      workingDays,
      therapistStatus,
      profilePic,
      servicesOffered,
      weeklySchedule
    } = req.body;

    const activityEntries = [];

    // Track Fee Changes
    const newFee = sessionFee !== undefined ? Number(sessionFee) : appointmentFee !== undefined ? Number(appointmentFee) : undefined;
    if (newFee !== undefined && newFee !== therapist.appointmentFee) {
      activityEntries.push({
        action: 'Updated session fee',
        performedBy: req.user.name || 'Branch Admin',
        details: `₹${therapist.appointmentFee} → ₹${newFee}`,
        timestamp: new Date()
      });
      therapist.appointmentFee = newFee;
    }

    // Track Duration Changes
    if (sessionDuration !== undefined && Number(sessionDuration) !== therapist.sessionDuration) {
      activityEntries.push({
        action: 'Updated session duration',
        performedBy: req.user.name || 'Branch Admin',
        details: `${therapist.sessionDuration || 60} min → ${sessionDuration} min`,
        timestamp: new Date()
      });
      therapist.sessionDuration = Number(sessionDuration);
    }

    // Track Status Changes
    if (therapistStatus && therapistStatus !== therapist.therapistStatus) {
      activityEntries.push({
        action: 'Changed account status',
        performedBy: req.user.name || 'Branch Admin',
        details: `${therapist.therapistStatus} → ${therapistStatus}`,
        timestamp: new Date()
      });
      therapist.therapistStatus = therapistStatus;
    }

    // Track Schedule Changes
    if (weeklySchedule && Array.isArray(weeklySchedule)) {
      activityEntries.push({
        action: 'Updated working hours',
        performedBy: req.user.name || 'Branch Admin',
        details: 'Weekly shift schedule updated',
        timestamp: new Date()
      });
      therapist.weeklySchedule = weeklySchedule;
    }

    // Update other fields
    if (name) therapist.name = name;
    if (email) therapist.email = email;
    if (phone !== undefined) therapist.phone = phone;
    if (title) therapist.title = title;
    if (gender) therapist.gender = gender;
    if (designation) therapist.designation = designation;
    if (specialization) therapist.specialization = specialization;
    if (qualification !== undefined) therapist.qualification = qualification;
    if (experience !== undefined) therapist.experience = experience;
    if (aboutMe !== undefined) therapist.aboutMe = aboutMe;
    if (languages) therapist.languages = Array.isArray(languages) ? languages : [languages];
    if (workingHours) therapist.workingHours = workingHours;
    if (workingDays) therapist.workingDays = workingDays;
    if (profilePic) therapist.profilePic = profilePic;
    if (servicesOffered && Array.isArray(servicesOffered)) therapist.servicesOffered = servicesOffered;

    if (activityEntries.length > 0) {
      therapist.activityLogs.unshift(...activityEntries);
    }

    await therapist.save();

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Updated Therapist Details',
      therapist.email,
      'Success',
      req.ip
    );

    const populated = await User.findById(therapist._id).populate('branch');
    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Change therapist session fee (Historical snapshot preservation guaranteed)
// @route   PUT /api/v1/therapists/:id/fee
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.updateTherapistFee = async (req, res, next) => {
  try {
    const { sessionFee, appointmentFee } = req.body;
    const feeToSet = sessionFee !== undefined ? Number(sessionFee) : Number(appointmentFee);

    if (isNaN(feeToSet) || feeToSet < 0) {
      return res.status(400).json({ success: false, error: 'Please provide a valid session fee' });
    }

    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    const oldFee = therapist.appointmentFee || 0;
    therapist.appointmentFee = feeToSet;

    therapist.activityLogs.unshift({
      action: 'Updated session fee',
      performedBy: req.user.name || 'Branch Admin',
      details: `₹${oldFee} → ₹${feeToSet}`,
      timestamp: new Date()
    });

    await therapist.save();

    res.status(200).json({
      success: true,
      message: `Session fee updated to ₹${feeToSet}. Historical appointments preserve their locked amounts.`,
      data: therapist
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle therapist status (Active / On Leave / Inactive)
// @route   PUT /api/v1/therapists/:id/status
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.updateTherapistStatus = async (req, res, next) => {
  try {
    const { status, therapistStatus } = req.body;
    const targetStatus = therapistStatus || status;

    if (!['Active', 'On Leave', 'Inactive'].includes(targetStatus)) {
      return res.status(400).json({ success: false, error: 'Status must be Active, On Leave, or Inactive' });
    }

    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    const oldStatus = therapist.therapistStatus || 'Active';
    therapist.therapistStatus = targetStatus;

    therapist.activityLogs.unshift({
      action: targetStatus === 'On Leave' ? 'Marked on leave' : targetStatus === 'Active' ? 'Activated account' : 'Deactivated account',
      performedBy: req.user.name || 'Branch Admin',
      details: `${oldStatus} → ${targetStatus}`,
      timestamp: new Date()
    });

    await therapist.save();
    res.status(200).json({ success: true, data: therapist });
  } catch (err) {
    next(err);
  }
};

// @desc    Update therapist weekly schedule
// @route   PUT /api/v1/therapists/:id/schedule
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.updateTherapistSchedule = async (req, res, next) => {
  try {
    const { weeklySchedule, daySchedule, workingHours, workingDays } = req.body;

    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    if (Array.isArray(weeklySchedule)) {
      therapist.weeklySchedule = weeklySchedule;
    } else if (daySchedule && daySchedule.day) {
      // Single day update
      const existingIdx = (therapist.weeklySchedule || []).findIndex(s => s.day === daySchedule.day);
      if (existingIdx >= 0) {
        therapist.weeklySchedule[existingIdx] = { ...therapist.weeklySchedule[existingIdx].toObject(), ...daySchedule };
      } else {
        therapist.weeklySchedule.push(daySchedule);
      }
    }

    if (workingHours) therapist.workingHours = workingHours;
    if (workingDays) therapist.workingDays = workingDays;

    therapist.activityLogs.unshift({
      action: 'Updated working hours',
      performedBy: req.user.name || 'Branch Admin',
      details: daySchedule?.day ? `Updated ${daySchedule.day} hours` : 'Updated weekly schedule',
      timestamp: new Date()
    });

    await therapist.save();
    res.status(200).json({ success: true, data: therapist.weeklySchedule });
  } catch (err) {
    next(err);
  }
};

// @desc    Assign service to therapist
// @route   POST /api/v1/therapists/:id/services
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.assignTherapistService = async (req, res, next) => {
  try {
    const { name, duration = 60, fee = 1000, status = 'Active' } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, error: 'Service name is required' });
    }

    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    therapist.servicesOffered.push({ name, duration: Number(duration), fee: Number(fee), status });

    therapist.activityLogs.unshift({
      action: 'Added new service',
      performedBy: req.user.name || 'Branch Admin',
      details: `${name} (${duration} min, ₹${fee})`,
      timestamp: new Date()
    });

    await therapist.save();
    res.status(201).json({ success: true, data: therapist.servicesOffered });
  } catch (err) {
    next(err);
  }
};

// @desc    Update therapist assigned service
// @route   PUT /api/v1/therapists/:id/services/:serviceId
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.updateTherapistService = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    const service = therapist.servicesOffered.id(req.params.serviceId);
    if (!service) {
      return res.status(404).json({ success: false, error: 'Assigned service not found' });
    }

    const { name, duration, fee, status } = req.body;
    if (name) service.name = name;
    if (duration !== undefined) service.duration = Number(duration);
    if (fee !== undefined) service.fee = Number(fee);
    if (status) service.status = status;

    therapist.activityLogs.unshift({
      action: 'Updated service details',
      performedBy: req.user.name || 'Branch Admin',
      details: `${service.name} updated`,
      timestamp: new Date()
    });

    await therapist.save();
    res.status(200).json({ success: true, data: therapist.servicesOffered });
  } catch (err) {
    next(err);
  }
};

// @desc    Remove assigned service from therapist
// @route   DELETE /api/v1/therapists/:id/services/:serviceId
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.removeTherapistService = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    const service = therapist.servicesOffered.id(req.params.serviceId);
    const serviceName = service ? service.name : 'Service';

    therapist.servicesOffered.pull(req.params.serviceId);

    therapist.activityLogs.unshift({
      action: 'Removed service',
      performedBy: req.user.name || 'Branch Admin',
      details: serviceName,
      timestamp: new Date()
    });

    await therapist.save();
    res.status(200).json({ success: true, data: therapist.servicesOffered });
  } catch (err) {
    next(err);
  }
};

// @desc    Add leave record for therapist
// @route   POST /api/v1/therapists/:id/leaves
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.addTherapistLeave = async (req, res, next) => {
  try {
    const { startDate, endDate, reason = 'Personal', leaveType = 'Personal', status = 'Approved' } = req.body;

    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, error: 'Start date and end date are required' });
    }

    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    const sDate = new Date(startDate);
    const eDate = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    therapist.leaves.push({
      startDate: sDate,
      endDate: eDate,
      reason,
      leaveType,
      status,
      appliedAt: new Date()
    });

    // Check if current date falls within this leave
    if (status === 'Approved' && today >= sDate && today <= eDate) {
      therapist.therapistStatus = 'On Leave';
    }

    const sStr = sDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const eStr = eDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    therapist.activityLogs.unshift({
      action: 'Marked on leave',
      performedBy: req.user.name || 'Branch Admin',
      details: `${sStr} – ${eStr} (${reason})`,
      timestamp: new Date()
    });

    await therapist.save();
    res.status(201).json({ success: true, data: therapist.leaves });
  } catch (err) {
    next(err);
  }
};

// @desc    Update therapist leave status (Approved, Pending, Rejected, Cancelled)
// @route   PUT /api/v1/therapists/:id/leaves/:leaveId/status
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.updateTherapistLeaveStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Pending', 'Rejected', 'Cancelled', 'On Leave'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid leave status' });
    }

    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    const leave = therapist.leaves.id(req.params.leaveId);
    if (!leave) {
      return res.status(404).json({ success: false, error: 'Leave record not found' });
    }

    leave.status = status;

    // Recalculate if therapist should be on leave today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const hasActiveLeaveToday = therapist.leaves.some(l => {
      if (l.status !== 'Approved' && l.status !== 'On Leave') return false;
      const s = new Date(l.startDate);
      const e = new Date(l.endDate);
      s.setHours(0, 0, 0, 0);
      e.setHours(23, 59, 59, 999);
      return today >= s && today <= e;
    });

    if (hasActiveLeaveToday) {
      therapist.therapistStatus = 'On Leave';
    } else if (therapist.therapistStatus === 'On Leave') {
      therapist.therapistStatus = 'Active';
    }

    await therapist.save();
    res.status(200).json({ success: true, data: therapist.leaves });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete therapist leave
// @route   DELETE /api/v1/therapists/:id/leaves/:leaveId
// @access  Private (BranchAdmin, ClinicAdmin, SuperAdmin)
exports.deleteTherapistLeave = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter);

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    therapist.leaves.pull(req.params.leaveId);
    await therapist.save();

    res.status(200).json({ success: true, data: therapist.leaves });
  } catch (err) {
    next(err);
  }
};

// @desc    Get appointments for a specific therapist (with date, day/week/month filter)
// @route   GET /api/v1/therapists/:id/appointments
// @access  Private
exports.getTherapistAppointments = async (req, res, next) => {
  try {
    const filter = scopeService.getAppointmentFilter(req.user, { therapist: req.params.id });

    if (req.query.date) {
      const dateStr = req.query.date.split('T')[0];
      const view = req.query.view || 'day';

      if (view === 'day') {
        const startOfDay = new Date(`${dateStr}T00:00:00.000Z`);
        const endOfDay = new Date(`${dateStr}T23:59:59.999Z`);
        filter.date = { $gte: startOfDay, $lte: endOfDay };
      } else if (view === 'week') {
        const d = new Date(dateStr);
        const day = d.getUTCDay();
        const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1); // Monday
        const monday = new Date(d.setUTCDate(diff));
        monday.setUTCHours(0, 0, 0, 0);
        const sunday = new Date(monday);
        sunday.setUTCDate(monday.getUTCDate() + 6);
        sunday.setUTCHours(23, 59, 59, 999);
        filter.date = { $gte: monday, $lte: sunday };
      } else if (view === 'month') {
        const d = new Date(dateStr);
        const firstDay = new Date(d.getUTCFullYear(), d.getUTCMonth(), 1);
        const lastDay = new Date(d.getUTCFullYear(), d.getUTCMonth() + 1, 0, 23, 59, 59, 999);
        filter.date = { $gte: firstDay, $lte: lastDay };
      }
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name phone email gender age medicalRecordNumber profilePic')
      .populate('branch', 'name')
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};

// @desc    Get therapist activity logs
// @route   GET /api/v1/therapists/:id/activity
// @access  Private
exports.getTherapistActivityLogs = async (req, res, next) => {
  try {
    const filter = scopeService.getStaffFilter(req.user, { _id: req.params.id, role: 'THERAPIST' });
    const therapist = await User.findOne(filter).select('activityLogs name');

    if (!therapist) {
      return res.status(404).json({ success: false, error: 'Therapist not found or out of scope' });
    }

    res.status(200).json({ success: true, count: (therapist.activityLogs || []).length, data: therapist.activityLogs || [] });
  } catch (err) {
    next(err);
  }
};
