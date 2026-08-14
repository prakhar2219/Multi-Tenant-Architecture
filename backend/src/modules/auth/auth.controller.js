const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../users/user.model');
const Patient = require('../patients/patient.model');
const Clinic = require('../clinics/clinic.model');
const ClinicBranch = require('../clinics/branch.model');
const config = require('../../config/config');
const { permissions } = require('../../permissions/permissions');

// Helper to sign JWT token
const signToken = (id) => {
  return jwt.sign({ id }, config.jwtSecret, {
    expiresIn: '30d'
  });
};

// @desc    Register a new clinic (Onboarding clinic and its admin)
// @route   POST /api/v1/auth/register-clinic
// @access  Public
exports.registerClinic = async (req, res, next) => {
  const { clinicName, clinicCode, adminName, adminEmail, adminPassword, branchAddress } = req.body;

  try {
    // 1. Check if clinic code already exists
    const existingClinic = await Clinic.findOne({ code: clinicCode.toUpperCase() });
    if (existingClinic) {
      return res.status(400).json({ success: false, error: 'Clinic code already exists' });
    }

    // 2. Check if admin email already exists in User collection
    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    // 3. Create Clinic Tenant
    const clinic = await Clinic.create({
      name: clinicName,
      code: clinicCode.toUpperCase(),
      email: adminEmail,
      status: 'Active',
      subscription: 'Basic'
    });

    // 4. Create default Branch
    const branch = await ClinicBranch.create({
      clinic: clinic._id,
      name: 'Main Branch',
      address: branchAddress || 'Default Address',
      phone: ''
    });

    // 5. Create Clinic Admin user
    const user = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'CLINIC_ADMIN',
      clinic: clinic._id,
      branch: branch._id
    });

    // 6. Generate Token
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        clinicId: clinic._id,
        clinicName: clinic.name,
        clinicCode: clinic.code
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login clinic staff (Admin, Therapist, Receptionist)
// @route   POST /api/v1/auth/login-staff
// @access  Public
exports.loginStaff = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Please provide email and password' });
  }

  try {
    // Check for user
    const user = await User.findOne({ email }).select('+password').populate('clinic');
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check if user account is suspended
    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, error: 'Your account has been deactivated. Please contact support.' });
    }

    // Check if clinic is active
    if (user.role !== 'SUPER_ADMIN' && user.clinic && user.clinic.status !== 'Active') {
      return res.status(403).json({ success: false, error: 'Clinic subscription has been suspended' });
    }

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        clinic: user.clinic ? {
          id: user.clinic._id,
          name: user.clinic.name,
          code: user.clinic.code
        } : null
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login patient (Mobile Client)
// @route   POST /api/v1/auth/login-patient
// @access  Public
exports.loginPatient = async (req, res, next) => {
  const { clinicCode, email, password } = req.body;

  if (!clinicCode || !email || !password) {
    return res.status(400).json({ success: false, error: 'Please provide clinic code, email, and password' });
  }

  try {
    // 1. Find Clinic
    const clinic = await Clinic.findOne({ code: clinicCode.toUpperCase() });
    if (!clinic) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    if (clinic.status !== 'Active') {
      return res.status(403).json({ success: false, error: 'Clinic access is suspended' });
    }

    // 2. Find Patient inside that clinic
    const patient = await Patient.findOne({ clinic: clinic._id, email }).select('+password').populate('assignedTherapist');
    if (!patient) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // 3. Match password
    const isMatch = await patient.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    if (!patient.patientId) {
      const generatedId = 'PT' + Math.floor(100000 + Math.random() * 900000);
      await Patient.updateOne({ _id: patient._id }, { $set: { patientId: generatedId } });
      patient.patientId = generatedId;
    }

    const token = signToken(patient._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phoneNumber: patient.phone || '+91 98765 43210',
        dob: patient.dob || '22 Nov 2003',
        gender: patient.gender || 'Male',
        bloodGroup: patient.bloodGroup || 'O+',
        location: patient.location || 'Gurugram, Haryana',
        address: patient.address || 'MG Road, Gurugram, Haryana',
        city: patient.city || 'Gurugram',
        stateVal: patient.stateVal || 'Haryana',
        pinCode: patient.pinCode || '122001',
        country: patient.country || 'India',
        patientId: patient.patientId || 'PT123456',
        profileImage: patient.profileImage || '',
        emergencyContact: patient.emergencyContact || { name: '', phone: '', relationship: '' },
        notificationPreferences: patient.notificationPreferences || {
          apptReminders: true,
          medicalUpdates: true,
          invoices: true,
          smsAlerts: true,
          emailAlerts: true,
          pushAlerts: true
        },
        createdAt: patient.createdAt,
        role: 'PATIENT',
        allergies: patient.allergies,
        currentMedications: patient.currentMedications,
        previousInjuries: patient.previousInjuries,
        treatmentPlan: patient.treatmentPlan,
        medicalDocuments: patient.medicalDocuments,
        clinic: {
          id: clinic._id,
          name: clinic.name,
          code: clinic.code
        },
        assignedTherapist: patient.assignedTherapist ? {
          id: patient.assignedTherapist._id,
          name: patient.assignedTherapist.name
        } : null
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current authenticated user details
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    let userObj = null;
    let clinicObj = null;
    let branchObj = null;
    let userRole = 'PATIENT';

    if (req.user.userType === 'staff') {
      const staff = await User.findById(req.user.id).populate('clinic').populate('branch');
      userObj = {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role
      };
      clinicObj = staff.clinic ? {
        id: staff.clinic._id,
        name: staff.clinic.name,
        slug: staff.clinic.slug || staff.clinic.code.toLowerCase(),
        code: staff.clinic.code
      } : null;
      branchObj = staff.branch ? {
        id: staff.branch._id,
        name: staff.branch.name,
        slug: staff.branch.slug || staff.branch.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      } : null;
      userRole = staff.role;
    } else if (req.user.userType === 'patient') {
      const patient = await Patient.findById(req.user.id).populate('clinic').populate('primaryBranch');
      
      if (!patient.patientId) {
        const generatedId = 'PT' + Math.floor(100000 + Math.random() * 900000);
        await Patient.updateOne({ _id: patient._id }, { $set: { patientId: generatedId } });
        patient.patientId = generatedId;
      }
      userObj = {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phoneNumber: patient.phone || '+91 98765 43210',
        dob: patient.dob || '22 Nov 2003',
        gender: patient.gender || 'Male',
        bloodGroup: patient.bloodGroup || 'O+',
        location: patient.location || 'Gurugram, Haryana',
        address: patient.address || 'MG Road, Gurugram, Haryana',
        city: patient.city || 'Gurugram',
        stateVal: patient.stateVal || 'Haryana',
        pinCode: patient.pinCode || '122001',
        country: patient.country || 'India',
        patientId: patient.patientId || 'PT123456',
        profileImage: patient.profileImage || '',
        emergencyContact: patient.emergencyContact || { name: '', phone: '', relationship: '' },
        notificationPreferences: patient.notificationPreferences || {
          apptReminders: true,
          medicalUpdates: true,
          invoices: true,
          smsAlerts: true,
          emailAlerts: true,
          pushAlerts: true
        },
        createdAt: patient.createdAt,
        role: 'PATIENT',
        allergies: patient.allergies,
        currentMedications: patient.currentMedications,
        previousInjuries: patient.previousInjuries,
        treatmentPlan: patient.treatmentPlan,
        medicalDocuments: patient.medicalDocuments,
      };
      clinicObj = patient.clinic ? {
        id: patient.clinic._id,
        name: patient.clinic.name,
        slug: patient.clinic.slug || patient.clinic.code.toLowerCase(),
        code: patient.clinic.code
      } : null;
      branchObj = patient.primaryBranch ? {
        id: patient.primaryBranch._id,
        name: patient.primaryBranch.name,
        slug: patient.primaryBranch.slug || patient.primaryBranch.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      } : null;
      userRole = 'PATIENT';
    }

    const userPermissions = permissions[userRole] || [];

    res.status(200).json({
      success: true,
      user: userObj,
      clinic: clinicObj,
      branch: branchObj,
      permissions: userPermissions
    });
  } catch (err) {
    next(err);
  }
};
