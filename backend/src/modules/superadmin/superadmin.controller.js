const mongoose = require('mongoose');
const Clinic = require('../../models/Clinic');
const ClinicBranch = require('../../models/Branch');
const User = require('../../models/User');
const Patient = require('../../models/Patient');
const Appointment = require('../../models/Appointment');
const Payment = require('../../models/Payment');

// SuperAdmin Specific Models
const AuditLog = require('../../models/AuditLog');
const SystemNotification = require('../../models/SystemNotification');
const SubscriptionPlan = require('../../models/SubscriptionPlan');
const SubscriptionInvoice = require('../../models/SubscriptionInvoice');
const GlobalExerciseTemplate = require('../../models/GlobalExerciseTemplate');
const PlatformSetting = require('../../models/PlatformSetting');

const auditHelper = require('./audit.helper');

// @desc    Get SaaS Dashboard KPIs and recent activity
// @route   GET /api/v1/superadmin/dashboard-kpis
// @access  Private/SuperAdmin
exports.getDashboardKPIs = async (req, res, next) => {
  try {
    const totalClinics = await Clinic.countDocuments();
    const activeClinics = await Clinic.countDocuments({ status: 'Active' });
    const suspendedClinics = await Clinic.countDocuments({ status: 'Suspended' });
    const totalBranches = await ClinicBranch.countDocuments();
    const totalStaff = await User.countDocuments({ role: { $ne: 'SUPER_ADMIN' } });
    const totalPatients = await Patient.countDocuments();

    // Appointment stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);

    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const apptsToday = await Appointment.countDocuments({
      date: { $gte: today, $lte: endOfToday }
    });
    const apptsThisMonth = await Appointment.countDocuments({
      date: { $gte: firstOfMonth }
    });

    // SaaS Revenue stats (Subscription Invoice totals)
    const paidInvoices = await SubscriptionInvoice.find({ status: 'Paid' });
    const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);

    const pendingInvoices = await SubscriptionInvoice.find({ status: 'Pending' });
    const pendingPayments = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0);

    // Recent activity & Alerts
    const recentActivity = await AuditLog.find().sort({ createdAt: -1 }).limit(10);
    const recentNotifications = await SystemNotification.find({ status: 'Unread' }).sort({ createdAt: -1 }).limit(5);

    // Platform services status mock (can perform actual pings where applicable)
    const dbStatus = mongoose.connection.readyState === 1 ? 'Operational' : 'Down';

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalClinics,
          activeClinics,
          suspendedClinics,
          totalBranches,
          totalStaff,
          totalPatients,
          apptsToday,
          apptsThisMonth,
          totalRevenue,
          pendingPayments
        },
        recentActivity,
        recentNotifications,
        systemHealth: {
          api: 'Operational',
          database: dbStatus,
          notifications: 'Operational',
          jobs: 'Running'
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all clinics on the platform
// @route   GET /api/v1/superadmin/clinics
// @access  Private/SuperAdmin
exports.getClinics = async (req, res, next) => {
  try {
    const { search, status, subscription } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }
    if (subscription) {
      filter.subscription = subscription;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const clinics = await Clinic.find(filter).sort({ createdAt: -1 });

    // Populate extra metrics dynamically
    const enrichedClinics = await Promise.all(
      clinics.map(async (c) => {
        const branchesCount = await ClinicBranch.countDocuments({ clinic: c._id });
        const staffCount = await User.countDocuments({ clinic: c._id });
        const patientsCount = await Patient.countDocuments({ clinic: c._id });
        return {
          ...c.toObject(),
          branchesCount,
          staffCount,
          patientsCount
        };
      })
    );

    res.status(200).json({ success: true, count: enrichedClinics.length, data: enrichedClinics });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single clinic details and metrics
// @route   GET /api/v1/superadmin/clinics/:id
// @access  Private/SuperAdmin
exports.getClinicDetails = async (req, res, next) => {
  try {
    const clinic = await Clinic.findById(req.params.id);
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    const branches = await ClinicBranch.find({ clinic: clinic._id });
    const staff = await User.find({ clinic: clinic._id }).populate('branch', 'name');
    const patients = await Patient.find({ clinic: clinic._id }).populate('primaryBranch', 'name');
    const appointments = await Appointment.find({ clinic: clinic._id })
      .populate('branch', 'name')
      .populate('patient', 'name')
      .populate('therapist', 'name')
      .sort({ date: -1 })
      .limit(50);
    const invoices = await SubscriptionInvoice.find({ clinic: clinic._id }).sort({ billingDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        clinic,
        branches,
        staff,
        patients,
        appointments,
        invoices
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Manually register/onboard a clinic tenant
// @route   POST /api/v1/superadmin/clinics
// @access  Private/SuperAdmin
exports.createClinic = async (req, res, next) => {
  const { clinicName, clinicCode, email, phone, address, timezone, subscriptionPlan, adminName, adminEmail, adminPassword, branchAddress } = req.body;

  try {
    // Validate unique clinic code
    const existingClinic = await Clinic.findOne({ code: clinicCode.toUpperCase() });
    if (existingClinic) {
      return res.status(400).json({ success: false, error: 'Clinic code already exists' });
    }

    // Validate admin email
    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Admin email already registered' });
    }

    // 1. Create Clinic Tenant
    const clinic = await Clinic.create({
      name: clinicName,
      code: clinicCode.toUpperCase(),
      email,
      phone,
      address,
      status: 'Active',
      subscription: subscriptionPlan || 'Basic',
      subscriptionStartDate: new Date(),
      subscriptionExpiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
      subscriptionBillingCycle: 'Monthly',
      subscriptionStatus: 'Active'
    });

    // 2. Create Initial Branch
    const branch = await ClinicBranch.create({
      clinic: clinic._id,
      name: 'Main Branch',
      address: branchAddress || address || 'Default Branch Address',
      phone: phone || ''
    });

    // 3. Create Clinic Admin user
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'CLINIC_ADMIN',
      clinic: clinic._id,
      branch: branch._id,
      phone
    });

    // 4. Create Initial Subscription Invoice
    const plan = await SubscriptionPlan.findOne({ name: subscriptionPlan || 'Basic' });
    const amount = plan ? plan.price : 99; // fallback price
    await SubscriptionInvoice.create({
      clinic: clinic._id,
      planName: subscriptionPlan || 'Basic',
      amount,
      status: 'Pending',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days payment due
      invoiceNumber: `INV-${clinic.code}-${Date.now().toString().slice(-6)}`
    });

    // Write audit event
    await auditHelper.logEvent(
      req.user.email,
      clinic._id,
      'Created Clinic Tenant',
      `${clinicName} (${clinicCode})`,
      'Success',
      req.ip
    );

    // Create System Notification
    await SystemNotification.create({
      title: 'New Clinic Onboarded',
      message: `Clinic "${clinicName}" has been successfully onboarded by Super Admin.`,
      type: 'Info'
    });

    res.status(201).json({
      success: true,
      data: {
        clinic,
        branch,
        admin
      }
    });
  } catch (err) {
    // Log failure
    await auditHelper.logEvent(
      req.user.email,
      null,
      'Created Clinic Tenant',
      clinicName || 'Unknown',
      'Failure',
      req.ip
    );
    next(err);
  }
};

// @desc    Activate/Suspend Clinic status
// @route   PUT /api/v1/superadmin/clinics/:id/status
// @access  Private/SuperAdmin
exports.toggleClinicStatus = async (req, res, next) => {
  const { status } = req.body;
  if (!status || !['Active', 'Suspended'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Please provide status: Active or Suspended' });
  }

  try {
    const clinic = await Clinic.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    // Write Audit
    await auditHelper.logEvent(
      req.user.email,
      clinic._id,
      `${status === 'Active' ? 'Activated' : 'Suspended'} Clinic Tenant`,
      clinic.name,
      'Success',
      req.ip
    );

    // System Alert
    await SystemNotification.create({
      title: `Clinic Status Changed: ${status}`,
      message: `The status of "${clinic.name}" has been set to ${status}.`,
      type: status === 'Suspended' ? 'Warning' : 'Info'
    });

    res.status(200).json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all branches platform-wide
// @route   GET /api/v1/superadmin/branches
// @access  Private/SuperAdmin
exports.getBranches = async (req, res, next) => {
  try {
    const branches = await ClinicBranch.find().populate('clinic', 'name code');

    const enrichedBranches = await Promise.all(
      branches.map(async (b) => {
        const staffCount = await User.countDocuments({ branch: b._id });
        const patientsCount = await Patient.countDocuments({ primaryBranch: b._id });
        const appointmentsCount = await Appointment.countDocuments({ branch: b._id });
        return {
          ...b.toObject(),
          staffCount,
          patientsCount,
          appointmentsCount
        };
      })
    );

    res.status(200).json({ success: true, count: enrichedBranches.length, data: enrichedBranches });
  } catch (err) {
    next(err);
  }
};

// @desc    Get platform-wide users
// @route   GET /api/v1/superadmin/users
// @access  Private/SuperAdmin
exports.getUsers = async (req, res, next) => {
  try {
    const { role, clinic } = req.query;
    const filter = { role: { $ne: 'SUPER_ADMIN' } };

    if (role) {
      filter.role = role;
    }
    if (clinic) {
      filter.clinic = clinic;
    }

    const users = await User.find(filter)
      .populate('clinic', 'name code')
      .populate('branch', 'name');

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};

// @desc    Create clinic admin manually
// @route   POST /api/v1/superadmin/admins
// @access  Private/SuperAdmin
exports.createClinicAdmin = async (req, res, next) => {
  const { name, email, password, clinicId } = req.body;

  try {
    const clinic = await Clinic.findById(clinicId);
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    const mainBranch = await ClinicBranch.findOne({ clinic: clinicId });

    const admin = await User.create({
      name,
      email,
      password,
      role: 'CLINIC_ADMIN',
      clinic: clinicId,
      branch: mainBranch ? mainBranch._id : null
    });

    await auditHelper.logEvent(
      req.user.email,
      clinic._id,
      'Created Clinic Admin',
      `${name} (${email})`,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: admin });
  } catch (err) {
    next(err);
  }
};

// @desc    Deactivate or change status of user
// @route   PUT /api/v1/superadmin/users/:id/status
// @access  Private/SuperAdmin
exports.toggleUserStatus = async (req, res, next) => {
  // We can lock the account or delete? The user says deactivation is better.
  // We don't have a status property in User schema, let's look at User schema.
  // Wait, User model does not have a status field. We can add it, or we can check if they want to de-authorize them.
  // Let's add a "status" field in user schema if needed, or we can toggle their password/role, or we can just append a custom lock.
  // Wait! Let's check User schema again. In User schema:
  // There is no status field. If we want to support user deactivation, we can add "status: { type: String, enum: ['Active', 'Suspended'], default: 'Active' }"
  // to the User model! Let's verify if we should modify the User model.
  // Yes, adding status to the User model makes total sense and matches "7. Activate/deactivate admin... Usually deactivation is better than deleting because you want to preserve audit history."
  // Let's do that! Let's first implement the controller logic:
  try {
    const { status } = req.body;
    if (!status || !['Active', 'Suspended'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Please provide status: Active or Suspended' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    await auditHelper.logEvent(
      req.user.email,
      user.clinic,
      `${status === 'Active' ? 'Activated' : 'Suspended'} User Account`,
      user.email,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset user password
// @route   PUT /api/v1/superadmin/users/:id/reset-password
// @access  Private/SuperAdmin
exports.resetUserPassword = async (req, res, next) => {
  const { newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Please provide password of at least 6 characters' });
  }

  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    user.password = newPassword;
    await user.save();

    await auditHelper.logEvent(
      req.user.email,
      user.clinic,
      'Reset User Password',
      user.email,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, message: 'Password reset successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get SaaS Subscription plans
// @route   GET /api/v1/superadmin/subscription-plans
// @access  Private/SuperAdmin
exports.getSubscriptionPlans = async (req, res, next) => {
  try {
    const plans = await SubscriptionPlan.find();
    res.status(200).json({ success: true, count: plans.length, data: plans });
  } catch (err) {
    next(err);
  }
};

// @desc    Create SaaS subscription plan
// @route   POST /api/v1/superadmin/subscription-plans
// @access  Private/SuperAdmin
exports.createSubscriptionPlan = async (req, res, next) => {
  const { name, price, billingCycle, maxBranches, maxStaff, maxPatients, features } = req.body;

  try {
    const plan = await SubscriptionPlan.create({
      name,
      price,
      billingCycle,
      maxBranches,
      maxStaff,
      maxPatients,
      features
    });

    await auditHelper.logEvent(
      req.user.email,
      null,
      'Created Subscription Plan',
      name,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: plan });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a clinic's subscription level
// @route   PUT /api/v1/superadmin/clinics/:id/subscription
// @access  Private/SuperAdmin
exports.updateClinicSubscription = async (req, res, next) => {
  const { subscriptionLevel, billingCycle, status, extendDays } = req.body;

  try {
    const clinic = await Clinic.findById(req.params.id);
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    if (subscriptionLevel) clinic.subscription = subscriptionLevel;
    if (billingCycle) clinic.subscriptionBillingCycle = billingCycle;
    if (status) clinic.subscriptionStatus = status;

    if (extendDays) {
      const currentExpiry = clinic.subscriptionExpiryDate ? new Date(clinic.subscriptionExpiryDate) : new Date();
      currentExpiry.setDate(currentExpiry.getDate() + Number(extendDays));
      clinic.subscriptionExpiryDate = currentExpiry;
    }

    await clinic.save();

    // Generate Invoice for the upgraded/downgraded/extended cycle
    const plan = await SubscriptionPlan.findOne({ name: clinic.subscription });
    const amount = plan ? plan.price : 99;
    await SubscriptionInvoice.create({
      clinic: clinic._id,
      planName: clinic.subscription,
      amount,
      status: 'Pending',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days payment renewal
      invoiceNumber: `INV-${clinic.code}-${Date.now().toString().slice(-6)}`
    });

    await auditHelper.logEvent(
      req.user.email,
      clinic._id,
      'Updated Clinic Subscription Plan Details',
      `Plan: ${clinic.subscription} | Status: ${clinic.subscriptionStatus}`,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: clinic });
  } catch (err) {
    next(err);
  }
};

// @desc    Get subscription invoices
// @route   GET /api/v1/superadmin/subscription-invoices
// @access  Private/SuperAdmin
exports.getSubscriptionInvoices = async (req, res, next) => {
  try {
    const invoices = await SubscriptionInvoice.find().populate('clinic', 'name code');
    res.status(200).json({ success: true, count: invoices.length, data: invoices });
  } catch (err) {
    next(err);
  }
};

// @desc    Collect / Mark platform invoice paid
// @route   PUT /api/v1/superadmin/subscription-invoices/:id/collect
// @access  Private/SuperAdmin
exports.collectSubscriptionInvoice = async (req, res, next) => {
  try {
    const invoice = await SubscriptionInvoice.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found' });
    }

    invoice.status = 'Paid';
    invoice.transactionId = `TXN-${Date.now()}`;
    await invoice.save();

    await auditHelper.logEvent(
      req.user.email,
      invoice.clinic,
      'Collected SaaS Subscription Invoice',
      invoice.invoiceNumber,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

// @desc    Get platform-wide appointments list
// @route   GET /api/v1/superadmin/appointments
// @access  Private/SuperAdmin
exports.getAppointments = async (req, res, next) => {
  try {
    const { clinic, status } = req.query;
    const filter = {};

    if (clinic) {
      filter.clinic = clinic;
    }
    if (status) {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .populate('clinic', 'name code')
      .populate('branch', 'name')
      .populate('patient', 'name')
      .populate('therapist', 'name')
      .sort({ date: -1 });

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    next(err);
  }
};

// @desc    Get system notifications
// @route   GET /api/v1/superadmin/notifications
// @access  Private/SuperAdmin
exports.getSystemNotifications = async (req, res, next) => {
  try {
    const notifications = await SystemNotification.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: notifications.length, data: notifications });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark system notification read
// @route   PUT /api/v1/superadmin/notifications/:id/read
// @access  Private/SuperAdmin
exports.markNotificationRead = async (req, res, next) => {
  try {
    const notification = await SystemNotification.findByIdAndUpdate(
      req.params.id,
      { status: 'Read' },
      { new: true }
    );
    res.status(200).json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
};

// @desc    Get SaaS global audit log
// @route   GET /api/v1/superadmin/audit-logs
// @access  Private/SuperAdmin
exports.getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().populate('clinic', 'name code').sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
};

// @desc    Get global exercise templates
// @route   GET /api/v1/superadmin/exercises
// @access  Private/SuperAdmin
exports.getExerciseTemplates = async (req, res, next) => {
  try {
    const exercises = await GlobalExerciseTemplate.find();
    res.status(200).json({ success: true, count: exercises.length, data: exercises });
  } catch (err) {
    next(err);
  }
};

// @desc    Create global exercise template
// @route   POST /api/v1/superadmin/exercises
// @access  Private/SuperAdmin
exports.createExerciseTemplate = async (req, res, next) => {
  const { title, description, videoUrl, repetitions, frequency, duration, difficulty, instructions, bodyPart, category, equipment, thumbnail, status } = req.body;

  try {
    const exercise = await GlobalExerciseTemplate.create({
      title,
      description,
      videoUrl,
      repetitions,
      frequency,
      duration,
      difficulty,
      instructions,
      bodyPart,
      category,
      equipment,
      thumbnail,
      status
    });

    await auditHelper.logEvent(
      req.user.email,
      null,
      'Created Global Exercise Template',
      title,
      'Success',
      req.ip
    );

    res.status(201).json({ success: true, data: exercise });
  } catch (err) {
    next(err);
  }
};

// @desc    Update global exercise template
// @route   PUT /api/v1/superadmin/exercises/:id
// @access  Private/SuperAdmin
exports.updateExerciseTemplate = async (req, res, next) => {
  try {
    const exercise = await GlobalExerciseTemplate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!exercise) {
      return res.status(404).json({ success: false, error: 'Exercise template not found' });
    }

    await auditHelper.logEvent(
      req.user.email,
      null,
      'Updated Global Exercise Template',
      exercise.title,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: exercise });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete global exercise template
// @route   DELETE /api/v1/superadmin/exercises/:id
// @access  Private/SuperAdmin
exports.deleteExerciseTemplate = async (req, res, next) => {
  try {
    const exercise = await GlobalExerciseTemplate.findByIdAndDelete(req.params.id);
    if (!exercise) {
      return res.status(404).json({ success: false, error: 'Exercise template not found' });
    }

    await auditHelper.logEvent(
      req.user.email,
      null,
      'Deleted Global Exercise Template',
      exercise.title,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Platform global settings
// @route   GET /api/v1/superadmin/settings
// @access  Private/SuperAdmin
exports.getSettings = async (req, res, next) => {
  try {
    const settings = await PlatformSetting.find();
    res.status(200).json({ success: true, count: settings.length, data: settings });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Platform settings
// @route   PUT /api/v1/superadmin/settings
// @access  Private/SuperAdmin
exports.updateSettings = async (req, res, next) => {
  const { settings } = req.body; // Array of { key, value }
  if (!settings || !Array.isArray(settings)) {
    return res.status(400).json({ success: false, error: 'Please provide settings array' });
  }

  try {
    const updatedSettings = [];
    for (const item of settings) {
      const { key, value } = item;
      const s = await PlatformSetting.findOneAndUpdate(
        { key },
        { value, updatedAt: Date.now() },
        { new: true, upsert: true }
      );
      updatedSettings.push(s);
    }

    await auditHelper.logEvent(
      req.user.email,
      null,
      'Updated Platform Configuration Settings',
      `${settings.length} keys updated`,
      'Success',
      req.ip
    );

    res.status(200).json({ success: true, data: updatedSettings });
  } catch (err) {
    next(err);
  }
};

// @desc    Get platform-wide analytics
// @route   GET /api/v1/superadmin/analytics
// @access  Private/SuperAdmin
exports.getSystemAnalytics = async (req, res, next) => {
  try {
    // Aggregated timelines for Clinics, Patients, Appointments, and Revenue
    const clinicAgg = await Clinic.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const patientAgg = await Patient.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const apptAgg = await Appointment.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const revenueAgg = await SubscriptionInvoice.aggregate([
      { $match: { status: 'Paid' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$billingDate' } },
          revenue: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        clinicsTimeline: clinicAgg,
        patientsTimeline: patientAgg,
        appointmentsTimeline: apptAgg,
        revenueTimeline: revenueAgg
      }
    });
  } catch (err) {
    next(err);
  }
};
