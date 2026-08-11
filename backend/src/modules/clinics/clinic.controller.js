const Clinic = require('./clinic.model');
const ClinicBranch = require('./branch.model');
const User = require('../users/user.model');
const Patient = require('../patients/patient.model');
const Appointment = require('../appointments/appointment.model');
const Payment = require('../payments/payment.model');
const AuditLog = require('../superadmin/auditLog.model');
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

// @desc    Toggle clinic status (Activate/Suspend)
// @route   PUT /api/v1/clinics/:id/status
// @access  Private/SuperAdmin
exports.toggleClinicStatus = async (req, res, next) => {
  const { status } = req.body;
  
  if (!status || !['Active', 'Suspended'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Please specify a valid status: Active or Suspended' });
  }

  try {
    const clinic = await Clinic.findByIdAndUpdate(req.params.id, { status }, { new: true });
    
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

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
    const { name, address, phone, email, openingHours, adminName, adminEmail, adminPassword } = req.body;

    if (!name || !address) {
      return res.status(400).json({ success: false, error: 'Branch name and address are required' });
    }

    if (adminEmail) {
      const existingUser = await User.findOne({ email: adminEmail });
      if (existingUser) {
        return res.status(400).json({ success: false, error: 'Admin email is already registered' });
      }
    }

    // 1. Create the Branch
    const branch = await ClinicBranch.create({
      clinic: req.user.clinic,
      name,
      address,
      phone: phone || '',
      email: email || '',
      openingHours: openingHours || '8 AM - 6 PM',
      status: 'Active'
    });

    // 2. Create the Branch Admin if details are provided
    if (adminName && adminEmail && adminPassword) {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'BRANCH_ADMIN',
        clinic: req.user.clinic,
        branch: branch._id,
        status: 'Active'
      });
    }

    await auditHelper.logEvent(
      req.user.email,
      req.user.clinic,
      'Created Clinic Branch Office',
      `${name} (Admin: ${adminEmail || 'None'})`,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: branch });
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
    const branches = await ClinicBranch.find(filter);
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

    const branch = await ClinicBranch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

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
