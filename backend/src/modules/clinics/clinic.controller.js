const Clinic = require('../../models/Clinic');
const ClinicBranch = require('../../models/Branch');
const User = require('../../models/User');
const Patient = require('../../models/Patient');
const Appointment = require('../../models/Appointment');
const Payment = require('../../models/Payment');
const Service = require('../../models/Service');
const Holiday = require('../../models/Holiday');
const AuditLog = require('../../models/AuditLog');
const auditHelper = require('../superadmin/audit.helper');
const scopeService = require('../../services/scope.service');

// @desc    Get all clinics
// @route   GET /api/v1/clinics
// @access  Private/SuperAdmin
exports.getClinics = async (req, res, next) => {
  try {
    const clinics = await Clinic.find();
    res.status(200).json({ success: true, count: clinics.length, data: clinics });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a clinic
// @route   PUT /api/v1/clinics/:id
// @access  Private/ClinicAdmin, SuperAdmin
exports.updateClinic = async (req, res, next) => {
  try {
    // If not super admin, check if clinic ID matches user's clinic ID
    if (req.user.role !== 'SUPER_ADMIN' && req.user.clinic.toString() !== req.params.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to update this clinic' });
    }

    const clinic = await Clinic.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    res.status(200).json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle clinic status
// @route   PUT /api/v1/clinics/:id/status
// @access  Private/SuperAdmin
exports.toggleClinicStatus = async (req, res, next) => {
  try {
    const clinic = await Clinic.findById(req.params.id);
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    clinic.status = clinic.status === 'Active' ? 'Suspended' : 'Active';
    await clinic.save();

    res.status(200).json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Create branch under clinic tenant
// @route   POST /api/v1/clinics/branches
// @access  Private/ClinicAdmin
exports.createBranch = async (req, res, next) => {
  try {
    const {
      name,
      code,
      address,
      city,
      state,
      pincode,
      country,
      phone,
      email,
      website,
      description,
      logo,
      coverImage,
      openingHours,
      status,
      branchAdmin,
      adminName,
      adminEmail,
      adminPassword
    } = req.body;

    if (!name || !address) {
      return res.status(400).json({ success: false, error: 'Branch name and address are required' });
    }

    if (adminEmail) {
      const existingUser = await User.findOne({ email: adminEmail });
      if (existingUser) {
        return res.status(400).json({ success: false, error: 'Admin email is already registered' });
      }
    }

    let assignedAdminId = branchAdmin || null;

    // 1. Create the Branch
    const branch = await ClinicBranch.create({
      clinic: req.user.clinic,
      name,
      code: code || `BR-${Math.floor(100 + Math.random() * 900)}`,
      address,
      city: city || 'Varanasi',
      state: state || 'Uttar Pradesh',
      pincode: pincode || '221001',
      country: country || 'India',
      phone: phone || '+91 87654 32109',
      email: email || `${name.toLowerCase().replace(/\s+/g, '')}@carestack.com`,
      website: website || 'https://carestack.com',
      description: description || '',
      logo: logo || '/sidebar_logo.png',
      coverImage: coverImage || 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
      openingHours: openingHours || 'Mon-Fri: 09:00 AM - 06:00 PM, Sat: 09:00 AM - 02:00 PM',
      status: status || 'Active',
      branchAdmin: assignedAdminId
    });

    // 2. Create or link Branch Admin if details are provided
    if (adminName && adminEmail && adminPassword) {
      const newAdmin = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'BRANCH_ADMIN',
        clinic: req.user.clinic,
        branch: branch._id,
        status: 'Active'
      });
      branch.branchAdmin = newAdmin._id;
      await branch.save();
    } else if (assignedAdminId) {
      await User.findByIdAndUpdate(assignedAdminId, {
        branch: branch._id,
        role: 'BRANCH_ADMIN'
      });
    }

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Created Clinic Branch Office',
      `${name} (Code: ${branch.code})`,
      'Success',
      req.ip
    );

    const populatedBranch = await ClinicBranch.findById(branch._id).populate('branchAdmin', 'name email phone role');

    res.status(201).json({ success: true, data: populatedBranch });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all branches for clinic tenant
// @route   GET /api/v1/clinics/branches
// @access  Private
exports.getBranches = async (req, res, next) => {
  try {
    const filter = scopeService.getBranchFilter(req.user);
    const branches = await ClinicBranch.find(filter).populate('branchAdmin', 'name email phone role');
    res.status(200).json({ success: true, count: branches.length, data: branches });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Clinic Profile details for authenticated clinic admin
// @route   GET /api/v1/clinics/profile
// @access  Private/ClinicAdmin
exports.getClinicProfile = async (req, res, next) => {
  try {
    const clinic = await Clinic.findById(req.user.clinic);
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }
    res.status(200).json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Clinic Profile details
// @route   PUT /api/v1/clinics/profile
// @access  Private/ClinicAdmin
exports.updateClinicProfile = async (req, res, next) => {
  try {
    const { name, phone, email, address, website, timezone, businessHours } = req.body;
    const clinic = await Clinic.findByIdAndUpdate(
      req.user.clinic,
      { name, phone, email, address, website, timezone, businessHours },
      { new: true, runValidators: true }
    );

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Updated Clinic Profile',
      clinic.name,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Clinic Settings
// @route   GET /api/v1/clinics/settings
// @access  Private/ClinicAdmin
exports.getClinicSettings = async (req, res, next) => {
  try {
    const clinic = await Clinic.findById(req.user.clinic);
    res.status(200).json({ success: true, data: clinic ? clinic.settings : {} });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Clinic Settings
// @route   PUT /api/v1/clinics/settings
// @access  Private/ClinicAdmin
exports.updateClinicSettings = async (req, res, next) => {
  try {
    const { settings } = req.body;
    const clinic = await Clinic.findByIdAndUpdate(
      req.user.clinic,
      { settings },
      { new: true }
    );

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Updated Clinic Settings',
      'Booking Policy settings modified',
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: clinic.settings });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Branch details and status
// @route   PUT /api/v1/clinics/branches/:id
// @access  Private/ClinicAdmin, BranchAdmin
exports.updateBranch = async (req, res, next) => {
  try {
    // Validate branch ownership
    const branchCheck = await ClinicBranch.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!branchCheck) {
      return res.status(403).json({ success: false, error: 'Unauthorized to modify this branch' });
    }

    // If branch admin, check if branch ID matches user's branch ID
    if (req.user.role === 'BRANCH_ADMIN' && req.user.branch.toString() !== req.params.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to modify other branches' });
    }

    if (req.body.branchAdmin) {
      await User.findByIdAndUpdate(req.body.branchAdmin, {
        branch: req.params.id,
        role: 'BRANCH_ADMIN'
      });
    }

    const branch = await ClinicBranch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('branchAdmin', 'name email phone role');

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Updated Clinic Branch Office',
      branch.name,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: branch });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Clinic Dashboard KPIs
// @route   GET /api/v1/clinics/dashboard-kpis
// @access  Private/ClinicAdmin, BranchAdmin
exports.getClinicDashboardKPIs = async (req, res, next) => {
  try {
    const branchesCount = await ClinicBranch.countDocuments(scopeService.getBranchFilter(req.user));
    const staffCount = await User.countDocuments(scopeService.getStaffFilter(req.user));
    const patientsCount = await Patient.countDocuments(scopeService.getPatientFilter(req.user));

    // Today's appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);

    const apptsToday = await Appointment.countDocuments(
      scopeService.getAppointmentFilter(req.user, { date: { $gte: today, $lte: endOfToday } })
    );

    const pendingPaymentsCount = await Payment.countDocuments(
      scopeService.getBillingFilter(req.user, { status: 'Pending' })
    );

    const missedSessions = await Appointment.countDocuments(
      scopeService.getAppointmentFilter(req.user, { status: 'Missed' })
    );

    // Today's appointments activity list
    const appointmentsToday = await Appointment.find(
      scopeService.getAppointmentFilter(req.user, { date: { $gte: today, $lte: endOfToday } })
    )
      .populate('patient', 'name')
      .populate('therapist', 'name')
      .populate('branch', 'name');

    // Branch-wise stats
    const branches = await ClinicBranch.find(scopeService.getBranchFilter(req.user));
    const branchStats = await Promise.all(
      branches.map(async (b) => {
        const appts = await Appointment.countDocuments({ branch: b._id, date: { $gte: today, $lte: endOfToday } });
        const patients = await Patient.countDocuments({ primaryBranch: b._id });
        return {
          name: b.name,
          appointmentsCount: appts,
          patientsCount: patients
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          branchesCount,
          staffCount,
          patientsCount,
          apptsToday,
          pendingPaymentsCount,
          missedSessions
        },
        appointmentsToday,
        branchStats
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Clinic Activity/Audit logs
// @route   GET /api/v1/clinics/audit-logs
// @access  Private/ClinicAdmin, BranchAdmin
exports.getClinicAuditLogs = async (req, res, next) => {
  try {
    const filter = { clinic: req.user.clinic };
    if (req.user.branch) {
      filter.branch = req.user.branch;
    }
    const logs = await AuditLog.find(filter)
      .populate('clinic', 'name code')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Clinic Reports & Analytics
// @route   GET /api/v1/clinics/reports
// @access  Private/ClinicAdmin, BranchAdmin
exports.getClinicReports = async (req, res, next) => {
  try {
    const patientScope = scopeService.getPatientFilter(req.user);

    // Patient Growth Timeline (by month)
    const patientTimeline = await Patient.aggregate([
      { $match: patientScope },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Appointments Breakdown
    const totalAppts = await Appointment.countDocuments(scopeService.getAppointmentFilter(req.user));
    const completedAppts = await Appointment.countDocuments(scopeService.getAppointmentFilter(req.user, { status: 'Completed' }));
    const cancelledAppts = await Appointment.countDocuments(scopeService.getAppointmentFilter(req.user, { status: 'Cancelled' }));
    const missedAppts = await Appointment.countDocuments(scopeService.getAppointmentFilter(req.user, { status: 'Missed' }));
    const scheduledAppts = await Appointment.countDocuments(scopeService.getAppointmentFilter(req.user, { status: 'Scheduled' }));

    // Therapist Performance/Workloads
    const therapists = await User.find(scopeService.getStaffFilter(req.user, { role: 'THERAPIST' }));
    const therapistWorkload = await Promise.all(
      therapists.map(async (t) => {
        const patientsCount = await Patient.countDocuments({ assignedTherapist: t._id });
        const apptsCount = await Appointment.countDocuments({ therapist: t._id });
        return {
          name: t.name,
          patientsCount,
          appointmentsCount: apptsCount
        };
      })
    );

    // Revenue totals
    const paidPayments = await Payment.find(scopeService.getBillingFilter(req.user, { status: 'Paid' }));
    const totalPaid = paidPayments.reduce((sum, p) => sum + p.amount, 0);

    const pendingPayments = await Payment.find(scopeService.getBillingFilter(req.user, { status: 'Pending' }));
    const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0);

    // Branch performance
    const branches = await ClinicBranch.find(scopeService.getBranchFilter(req.user));
    const branchPerformance = await Promise.all(
      branches.map(async (b) => {
        const patients = await Patient.countDocuments({ primaryBranch: b._id });
        const appointments = await Appointment.countDocuments({ branch: b._id });
        return {
          name: b.name,
          patientsCount: patients,
          appointmentsCount: appointments
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        patientsTimeline: patientTimeline,
        appointments: {
          total: totalAppts,
          completed: completedAppts,
          cancelled: cancelledAppts,
          missed: missedAppts,
          scheduled: scheduledAppts,
          completionRate: totalAppts ? Math.round((completedAppts / totalAppts) * 100) : 0
        },
        therapistWorkload,
        revenue: {
          paid: totalPaid,
          pending: totalPending
        },
        branchPerformance
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single Branch details
// @route   GET /api/v1/clinics/branches/:id
// @access  Private/ClinicAdmin, BranchAdmin
exports.getBranchById = async (req, res, next) => {
  try {
    const branch = await ClinicBranch.findOne({ _id: req.params.id, clinic: req.user.clinic })
      .populate('branchAdmin', 'name email phone role');
    if (!branch) {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }

    if (req.user.role === 'BRANCH_ADMIN' && req.user.branch && req.user.branch.toString() !== req.params.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to view other branch details' });
    }

    res.status(200).json({ success: true, data: branch });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Branch Operating Hours
// @route   GET /api/v1/clinics/branches/:id/hours
// @access  Private/ClinicAdmin, BranchAdmin
exports.getBranchHours = async (req, res, next) => {
  try {
    const branch = await ClinicBranch.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!branch) {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }

    const defaultSchedule = [
      { day: 'Monday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Tuesday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Wednesday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Thursday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Friday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Saturday', isOpen: true, openingTime: '09:00 AM', closingTime: '02:00 PM', breaks: [] },
      { day: 'Sunday', isOpen: false, openingTime: '--', closingTime: '--', breaks: [] }
    ];

    const schedule = (branch.operatingHoursSchedule && branch.operatingHoursSchedule.length > 0)
      ? branch.operatingHoursSchedule
      : defaultSchedule;

    res.status(200).json({ success: true, data: schedule });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Branch Operating Hours
// @route   PUT /api/v1/clinics/branches/:id/hours
// @access  Private/ClinicAdmin, BranchAdmin
exports.updateBranchHours = async (req, res, next) => {
  try {
    const { schedule } = req.body;
    if (!Array.isArray(schedule)) {
      return res.status(400).json({ success: false, error: 'Operating hours schedule array is required' });
    }

    const branch = await ClinicBranch.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!branch) {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }

    if (req.user.role === 'BRANCH_ADMIN' && req.user.branch && req.user.branch.toString() !== req.params.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized to modify other branch hours' });
    }

    branch.operatingHoursSchedule = schedule;
    await branch.save();

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Updated Branch Operating Hours',
      branch.name,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: branch.operatingHoursSchedule });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Branch Holidays
// @route   GET /api/v1/clinics/branches/:id/holidays
// @access  Private/Staff
exports.getBranchHolidays = async (req, res, next) => {
  try {
    const branchId = req.params.id;
    const filter = {
      $or: [
        { branch: branchId },
        { clinic: req.user?.clinic, branch: null },
        { clinic: req.user?.clinic, branch: { $exists: false } }
      ]
    };

    const holidays = await Holiday.find(filter).sort({ date: 1 });

    res.status(200).json({ success: true, count: holidays.length, data: holidays });
  } catch (err) {
    next(err);
  }
};

// @desc    Create Branch Holiday
// @route   POST /api/v1/clinics/branches/:id/holidays
// @access  Private/ClinicAdmin, BranchAdmin
exports.createBranchHoliday = async (req, res, next) => {
  try {
    const { name, date, day, type, description } = req.body;
    if (!name || !date) {
      return res.status(400).json({ success: false, error: 'Holiday name and date are required' });
    }

    const holidayDate = new Date(date);
    const dayName = day || holidayDate.toLocaleDateString('en-US', { weekday: 'short' });

    // Check duplicate
    const existing = await Holiday.findOne({
      clinic: req.user.clinic,
      branch: req.params.id,
      date: {
        $gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(date).setHours(23, 59, 59, 999))
      }
    });

    if (existing) {
      return res.status(400).json({ success: false, error: 'A holiday on this date already exists for this branch' });
    }

    const holiday = await Holiday.create({
      clinic: req.user.clinic,
      branch: req.params.id,
      name,
      date: holidayDate,
      day: dayName,
      type: type || 'National Holiday',
      description: description || '',
      status: holidayDate >= new Date() ? 'Upcoming' : 'Passed'
    });

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Created Branch Holiday',
      `${name} (${dayName})`,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: holiday });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Branch Holiday
// @route   PUT /api/v1/clinics/branches/:id/holidays/:holidayId
// @access  Private/ClinicAdmin, BranchAdmin
exports.updateBranchHoliday = async (req, res, next) => {
  try {
    const holiday = await Holiday.findOne({
      _id: req.params.holidayId,
      clinic: req.user.clinic,
      branch: req.params.id
    });

    if (!holiday) {
      return res.status(404).json({ success: false, error: 'Holiday not found' });
    }

    if (req.body.date) {
      holiday.date = new Date(req.body.date);
      holiday.day = req.body.day || holiday.date.toLocaleDateString('en-US', { weekday: 'short' });
      holiday.status = holiday.date >= new Date() ? 'Upcoming' : 'Passed';
    }
    if (req.body.name) holiday.name = req.body.name;
    if (req.body.type) holiday.type = req.body.type;
    if (req.body.description !== undefined) holiday.description = req.body.description;

    await holiday.save();

    res.status(200).json({ success: true, data: holiday });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete Branch Holiday
// @route   DELETE /api/v1/clinics/branches/:id/holidays/:holidayId
// @access  Private/ClinicAdmin, BranchAdmin
exports.deleteBranchHoliday = async (req, res, next) => {
  try {
    const holiday = await Holiday.findOneAndDelete({
      _id: req.params.holidayId,
      clinic: req.user.clinic,
      branch: req.params.id
    });

    if (!holiday) {
      return res.status(404).json({ success: false, error: 'Holiday not found' });
    }

    res.status(200).json({ success: true, message: 'Holiday deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Assign Branch Admin
// @route   PATCH /api/v1/clinics/branches/:id/admin
// @access  Private/ClinicAdmin
exports.assignBranchAdmin = async (req, res, next) => {
  try {
    const { adminId } = req.body;
    const branch = await ClinicBranch.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!branch) {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }

    if (adminId) {
      const userToAssign = await User.findOne({ _id: adminId, clinic: req.user.clinic });
      if (!userToAssign) {
        return res.status(404).json({ success: false, error: 'User not found in this clinic' });
      }
      userToAssign.branch = branch._id;
      userToAssign.role = 'BRANCH_ADMIN';
      await userToAssign.save();
      branch.branchAdmin = userToAssign._id;
    } else {
      branch.branchAdmin = null;
    }

    await branch.save();
    const populated = await ClinicBranch.findById(branch._id).populate('branchAdmin', 'name email phone role');

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Assigned Branch Administrator',
      `${branch.name} -> Admin ID: ${adminId || 'None'}`,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle Branch Status (Active/Inactive)
// @route   PATCH /api/v1/clinics/branches/:id/status
// @access  Private/ClinicAdmin
exports.toggleBranchStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    const branch = await ClinicBranch.findOne({ _id: req.params.id, clinic: req.user.clinic });
    if (!branch) {
      return res.status(404).json({ success: false, error: 'Branch not found' });
    }

    branch.status = status || (branch.status === 'Active' ? 'Inactive' : 'Active');
    if (reason !== undefined) {
      branch.deactivationReason = reason;
    }
    await branch.save();

    const populated = await ClinicBranch.findById(branch._id).populate('branchAdmin', 'name email phone role');

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Toggled Branch Status',
      `${branch.name} -> ${branch.status} (${reason || 'No reason provided'})`,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Branch Staff
// @route   GET /api/v1/clinics/branches/:id/staff
// @access  Private/ClinicAdmin, BranchAdmin
exports.getBranchStaff = async (req, res, next) => {
  try {
    const staff = await User.find({
      clinic: req.user.clinic,
      branch: req.params.id,
      role: { $in: ['THERAPIST', 'RECEPTIONIST', 'BRANCH_ADMIN'] }
    }).select('-password');
    res.status(200).json({ success: true, count: staff.length, data: staff });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Branch Appointments
// @route   GET /api/v1/clinics/branches/:id/appointments
// @access  Private/ClinicAdmin, BranchAdmin
exports.getBranchAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      clinic: req.user.clinic,
      branch: req.params.id
    })
      .populate('patient', 'name phone email')
      .populate('therapist', 'name designation specialization')
      .sort({ date: -1, startTime: -1 });
    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Branch Services
// @route   GET /api/v1/clinics/branches/:id/services
// @access  Private/ClinicAdmin, BranchAdmin
exports.getBranchServices = async (req, res, next) => {
  try {
    const services = await Service.find({
      clinic: req.user.clinic,
      branch: req.params.id
    }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Branch Payments
// @route   GET /api/v1/clinics/branches/:id/payments
// @access  Private/ClinicAdmin, BranchAdmin
exports.getBranchPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({
      clinic: req.user.clinic,
      branch: req.params.id
    })
      .populate('patient', 'name phone email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: payments.length, data: payments });
  } catch (err) {
    next(err);
  }
};

// ============================================================================
// CLINIC ADMIN - BRANCH ADMIN MANAGEMENT CONTROLLERS
// ============================================================================

// @desc    Get all branch admins for clinic
// @route   GET /api/v1/clinics/branch-admins
// @access  Private/ClinicAdmin, SuperAdmin
exports.getBranchAdmins = async (req, res, next) => {
  try {
    const branchAdmins = await User.find({
      clinic: req.user.clinic,
      role: 'BRANCH_ADMIN'
    })
      .populate('branch', 'name code city address phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: branchAdmins.length, data: branchAdmins });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a new branch admin
// @route   POST /api/v1/clinics/branch-admins
// @access  Private/ClinicAdmin, SuperAdmin
exports.createBranchAdmin = async (req, res, next) => {
  try {
    const { name, email, phone, password, branchId, status } = req.body;

    if (!name || !email || !password || !branchId) {
      return res.status(400).json({ success: false, error: 'Please provide name, email, password and assigned branch' });
    }

    // Validate branch belongs to current clinic
    const branch = await ClinicBranch.findOne({ _id: branchId, clinic: req.user.clinic });
    if (!branch) {
      return res.status(404).json({ success: false, error: 'Branch not found or does not belong to this clinic' });
    }

    // Check email uniqueness
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'A user with this email already exists' });
    }

    const newAdmin = await User.create({
      name,
      email,
      phone: phone || '',
      password,
      role: 'BRANCH_ADMIN',
      clinic: req.user.clinic,
      branch: branch._id,
      status: status || 'Active'
    });

    // Link branch to this admin
    branch.branchAdmin = newAdmin._id;
    await branch.save();

    const populatedAdmin = await User.findById(newAdmin._id).populate('branch', 'name code city address phone');
    res.status(201).json({ success: true, data: populatedAdmin });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single branch admin
// @route   GET /api/v1/clinics/branch-admins/:id
// @access  Private/ClinicAdmin, SuperAdmin
exports.getBranchAdminById = async (req, res, next) => {
  try {
    const admin = await User.findOne({
      _id: req.params.id,
      clinic: req.user.clinic,
      role: 'BRANCH_ADMIN'
    }).populate('branch', 'name code city address phone');

    if (!admin) {
      return res.status(404).json({ success: false, error: 'Branch admin not found' });
    }

    res.status(200).json({ success: true, data: admin });
  } catch (err) {
    next(err);
  }
};

// @desc    Update branch admin
// @route   PATCH /api/v1/clinics/branch-admins/:id
// @access  Private/ClinicAdmin, SuperAdmin
exports.updateBranchAdmin = async (req, res, next) => {
  try {
    const { name, email, phone, password, branchId, status } = req.body;
    const admin = await User.findOne({
      _id: req.params.id,
      clinic: req.user.clinic,
      role: 'BRANCH_ADMIN'
    });

    if (!admin) {
      return res.status(404).json({ success: false, error: 'Branch admin not found' });
    }

    if (email && email !== admin.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: admin._id } });
      if (existingUser) {
        return res.status(400).json({ success: false, error: 'Email is already taken by another user' });
      }
      admin.email = email;
    }

    if (name) admin.name = name;
    if (phone !== undefined) admin.phone = phone;
    if (status) admin.status = status;
    if (password && password.trim().length >= 6) {
      admin.password = password;
    }

    // Handle branch update if changed
    if (branchId && (!admin.branch || admin.branch.toString() !== branchId)) {
      const newBranch = await ClinicBranch.findOne({ _id: branchId, clinic: req.user.clinic });
      if (!newBranch) {
        return res.status(404).json({ success: false, error: 'Branch not found or does not belong to this clinic' });
      }
      if (admin.branch) {
        await ClinicBranch.findOneAndUpdate(
          { _id: admin.branch, branchAdmin: admin._id },
          { $unset: { branchAdmin: 1 } }
        );
      }
      admin.branch = newBranch._id;
      newBranch.branchAdmin = admin._id;
      await newBranch.save();
    }

    await admin.save();
    const updatedAdmin = await User.findById(admin._id).populate('branch', 'name code city address phone');
    res.status(200).json({ success: true, data: updatedAdmin });
  } catch (err) {
    next(err);
  }
};

// @desc    Reassign branch to branch admin
// @route   PATCH /api/v1/clinics/branch-admins/:id/branch
// @access  Private/ClinicAdmin, SuperAdmin
exports.reassignBranchAdmin = async (req, res, next) => {
  try {
    const { branchId } = req.body;
    if (!branchId) {
      return res.status(400).json({ success: false, error: 'Please specify the new branch ID' });
    }

    const admin = await User.findOne({
      _id: req.params.id,
      clinic: req.user.clinic,
      role: 'BRANCH_ADMIN'
    });

    if (!admin) {
      return res.status(404).json({ success: false, error: 'Branch admin not found' });
    }

    // Verify new branch belongs to this clinic
    const newBranch = await ClinicBranch.findOne({ _id: branchId, clinic: req.user.clinic });
    if (!newBranch) {
      return res.status(404).json({ success: false, error: 'New branch not found or does not belong to this clinic' });
    }

    // Remove admin from old branch if linked
    if (admin.branch) {
      await ClinicBranch.findOneAndUpdate(
        { _id: admin.branch, branchAdmin: admin._id },
        { $unset: { branchAdmin: 1 } }
      );
    }

    admin.branch = newBranch._id;
    await admin.save();

    newBranch.branchAdmin = admin._id;
    await newBranch.save();

    const updated = await User.findById(admin._id).populate('branch', 'name code city address phone');
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle branch admin status (Active/Inactive)
// @route   PATCH /api/v1/clinics/branch-admins/:id/status
// @access  Private/ClinicAdmin, SuperAdmin
exports.toggleBranchAdminStatus = async (req, res, next) => {
  try {
    const admin = await User.findOne({
      _id: req.params.id,
      clinic: req.user.clinic,
      role: 'BRANCH_ADMIN'
    });

    if (!admin) {
      return res.status(404).json({ success: false, error: 'Branch admin not found' });
    }

    const targetStatus = req.body.status || (admin.status === 'Active' ? 'Inactive' : 'Active');
    admin.status = targetStatus;
    await admin.save();

    const updated = await User.findById(admin._id).populate('branch', 'name code city address phone');
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};


