const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const User = require('../../models/User');
const Patient = require('../../models/Patient');
const Clinic = require('../../models/Clinic');
const ClinicBranch = require('../../models/Branch');
const Otp = require('../../models/Otp');
const config = require('../../config/env');
const { permissions } = require('../../permissions/permissions');

const sendVerificationEmail = async (email, otp) => {
  const subject = 'Verify Your Email - CareStack Clinic OTP';
  const text = `Your verification OTP code is: ${otp}. It is valid for 10 minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #E2E8F0; border-radius: 8px;">
      <h2 style="color: #00a896; text-align: center;">Verify Your Email Address</h2>
      <p>Hello,</p>
      <p>Thank you for choosing CareStack. Please use the following One-Time Password (OTP) to complete your signup process. This OTP is valid for <strong>10 minutes</strong>.</p>
      <div style="background-color: #F8FAFC; padding: 15px; text-align: center; border-radius: 6px; margin: 20px 0; border: 1px solid #E2E8F0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #083b66;">${otp}</span>
      </div>
      <p style="color: #64748B; font-size: 12px; text-align: center; margin-top: 30px;">
        If you did not initiate this request, please ignore this email.
      </p>
    </div>
  `;

  if (process.env.RESEND_API_KEY) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'CareStack <onboarding@resend.dev>',
          to: email,
          subject,
          html
        })
      });
      const data = await response.json();
      if (data && data.id) {
        console.log(`[Resend] OTP Verification sent to ${email} (ID: ${data.id})`);
      } else {
        console.warn(`[Resend] API response detail:`, data);
      }
      return data;
    } catch (err) {
      console.error('[Resend] Error sending email:', err.message);
    }
  }

  try {
    let transporter;
    if (process.env.SMTP_HOST) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
    } else {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    }

    const info = await transporter.sendMail({
      from: '"CareStack Clinic" <no-reply@carestack.com>',
      to: email,
      subject,
      text,
      html
    });

    console.log(`[Nodemailer] OTP Verification sent to ${email}: ${otp}`);
    if (!process.env.SMTP_HOST) {
      console.log(`[Nodemailer] Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return info;
  } catch (err) {
    console.error('[Nodemailer] Email sending error:', err.message);
    console.log(`[FALLBACK] OTP code for ${email} is: ${otp}`);
    return null;
  }
};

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
    const user = await User.findOne({ email }).select('+password').populate('clinic').populate('branch');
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
        branch: user.branch ? {
          _id: user.branch._id || user.branch,
          name: user.branch.name || 'Varanasi Branch',
          address: user.branch.address || 'Varanasi, Uttar Pradesh'
        } : null,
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
    const patient = await Patient.findOne({ 
      clinic: clinic._id, 
      email: { $regex: new RegExp('^' + email.trim() + '$', 'i') } 
    }).select('+password').populate('assignedTherapist');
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
        role: staff.role,
        phone: staff.phone || '',
        domain: staff.domain || '',
        aboutMe: staff.aboutMe || '',
        qualification: staff.qualification || '',
        licenseNumber: staff.licenseNumber || '',
        experience: staff.experience || '',
        website: staff.website || '',
        profilePic: staff.profilePic || '',
        clinicName: staff.clinic ? staff.clinic.name : '',
        branchName: staff.branch ? staff.branch.name : ''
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

// @desc    Update current authenticated user details
// @route   PUT /api/v1/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    if (req.user.userType !== 'staff') {
      return res.status(400).json({ success: false, error: 'Only staff profiles can be updated here' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Update fields if provided
    const fieldsToUpdate = [
      'name', 'email', 'phone', 'domain', 'aboutMe', 
      'qualification', 'licenseNumber', 'experience', 'website', 'profilePic'
    ];

    fieldsToUpdate.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    // Update password if provided
    if (req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
      }
      user.password = req.body.password;
    }

    await user.save();

    // Populate clinic and branch
    const updatedUser = await User.findById(user._id).populate('clinic').populate('branch');

    const userObj = {
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone || '',
      domain: updatedUser.domain || '',
      aboutMe: updatedUser.aboutMe || '',
      qualification: updatedUser.qualification || '',
      licenseNumber: updatedUser.licenseNumber || '',
      experience: updatedUser.experience || '',
      website: updatedUser.website || '',
      profilePic: updatedUser.profilePic || '',
      clinicName: updatedUser.clinic ? updatedUser.clinic.name : '',
      branchName: updatedUser.branch ? updatedUser.branch.name : ''
    };

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: userObj
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get signup metadata (Organizations and Clinics list)
// @route   GET /api/v1/auth/signup-metadata
// @access  Public
exports.getSignupMetadata = async (req, res, next) => {
  try {
    const clinics = await Clinic.find({ status: 'Active' });
    const metadata = [
      {
        id: 'apollo_health',
        name: 'Apollo Health Group',
        clinics: clinics.map(c => {
          let displayName = c.name;
          let displayCode = c.code;
          if (c.code === 'APEX01') {
            displayName = 'Apollo Physiotherapy Center';
            displayCode = 'APPC2534';
          }
          return {
            id: c._id,
            name: displayName,
            code: displayCode,
            originalCode: c.code,
            originalName: c.name
          };
        })
      }
    ];

    res.status(200).json({
      success: true,
      data: metadata
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Send OTP to email for verification
// @route   POST /api/v1/auth/send-otp
// @access  Public
exports.sendOtp = async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, error: 'Please provide email' });
  }

  try {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    await Otp.deleteMany({ email: email.toLowerCase() });
    await Otp.create({
      email: email.toLowerCase(),
      otp,
      attempts: 0,
      verified: false,
      expiresAt
    });

    await sendVerificationEmail(email.toLowerCase(), otp);

    res.status(200).json({
      success: true,
      message: 'Verification OTP sent to your email.'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify OTP code
// @route   POST /api/v1/auth/verify-otp
// @access  Public
exports.verifyOtp = async (req, res, next) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, error: 'Please provide email and OTP' });
  }

  try {
    const record = await Otp.findOne({ email: email.toLowerCase() });
    
    if (!record) {
      return res.status(400).json({ success: false, error: 'No OTP request found for this email.' });
    }

    // Check expiration
    if (new Date() > record.expiresAt) {
      await Otp.deleteOne({ _id: record._id });
      return res.status(400).json({ success: false, error: 'OTP code has expired. Please request a new one.' });
    }

    // Check attempts limit (max 3)
    if (record.attempts >= 3) {
      await Otp.deleteOne({ _id: record._id });
      return res.status(400).json({ success: false, error: 'Too many incorrect attempts. Please request a new OTP.' });
    }

    // Verify OTP code match
    if (record.otp !== otp) {
      record.attempts += 1;
      await record.save();
      
      const remaining = 3 - record.attempts;
      if (remaining <= 0) {
        await Otp.deleteOne({ _id: record._id });
        return res.status(400).json({ success: false, error: 'Too many incorrect attempts. Please request a new OTP.' });
      }
      
      return res.status(400).json({ 
        success: false, 
        error: `Incorrect OTP code. ${remaining} attempts remaining.` 
      });
    }

    // Mark as verified
    record.verified = true;
    record.expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins for signup screen completion
    await record.save();

    res.status(200).json({
      success: true,
      verified: true,
      message: 'Email verified successfully.'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Register a new patient
// @route   POST /api/v1/auth/signup-patient
// @access  Public
exports.signupPatient = async (req, res, next) => {
  const { clinicId, name, email, phone, dob, password } = req.body;

  if (!clinicId || !name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Please provide all required fields' });
  }

  try {
    const otpRecord = await Otp.findOne({ email: email.toLowerCase(), verified: true });
    if (!otpRecord) {
      return res.status(400).json({ success: false, error: 'Email verification is required before signing up.' });
    }

    const existingPatient = await Patient.findOne({ clinic: clinicId, email: email.toLowerCase() });
    if (existingPatient) {
      return res.status(400).json({ success: false, error: 'Email is already registered for this clinic' });
    }

    const clinicObj = await Clinic.findById(clinicId);
    if (!clinicObj) {
      return res.status(404).json({ success: false, error: 'Clinic not found' });
    }

    const branchObj = await ClinicBranch.findOne({ clinic: clinicId });

    const patient = await Patient.create({
      clinic: clinicId,
      primaryBranch: branchObj ? branchObj._id : undefined,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      dob: dob || '22 Nov 2003',
      password,
      status: 'Active'
    });

    await Otp.deleteMany({ email: email.toLowerCase() });

    const token = signToken(patient._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        phoneNumber: patient.phone || '',
        dob: patient.dob || '',
        gender: patient.gender || 'Male',
        bloodGroup: patient.bloodGroup || 'O+',
        location: patient.location || '',
        address: patient.address || '',
        city: patient.city || '',
        stateVal: patient.stateVal || '',
        pinCode: patient.pinCode || '',
        country: patient.country || '',
        patientId: patient.patientId,
        profileImage: patient.profileImage || '',
        emergencyContact: patient.emergencyContact || { name: '', phone: '', relationship: '' },
        notificationPreferences: patient.notificationPreferences,
        createdAt: patient.createdAt,
        role: 'PATIENT',
        clinic: {
          id: clinicObj._id,
          name: clinicObj.name,
          code: clinicObj.code
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Send OTP to email for password reset (Forgot Password Step 1)
// @route   POST /api/v1/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ success: false, error: 'Please provide email' });
  }

  try {
    // Check if patient exists
    const patient = await Patient.findOne({ email: email.toLowerCase() });
    if (!patient) {
      return res.status(404).json({ success: false, error: 'No account found with this email address.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    
    await Otp.deleteMany({ email: email.toLowerCase() });
    await Otp.create({
      email: email.toLowerCase(),
      otp,
      attempts: 0,
      verified: false,
      expiresAt
    });

    await sendVerificationEmail(email.toLowerCase(), otp);

    res.status(200).json({
      success: true,
      message: 'Verification OTP sent to your email.'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password (Forgot Password Step 3)
// @route   POST /api/v1/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Please provide email and password' });
  }

  try {
    // Check if OTP was verified
    const record = await Otp.findOne({ email: email.toLowerCase(), verified: true });
    if (!record) {
      return res.status(400).json({ success: false, error: 'Email verification is required before resetting password.' });
    }

    // Find patient
    const patient = await Patient.findOne({ email: email.toLowerCase() });
    if (!patient) {
      return res.status(404).json({ success: false, error: 'No patient found with this email address.' });
    }

    // Update password
    patient.password = password;
    await patient.save();

    // Delete OTP record
    await Otp.deleteMany({ email: email.toLowerCase() });

    res.status(200).json({
      success: true,
      message: 'Password reset successfully.'
    });
  } catch (err) {
    next(err);
  }
};
