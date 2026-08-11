const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');

// Models
const Clinic = require('../modules/clinics/clinic.model');
const ClinicBranch = require('../modules/clinics/branch.model');
const User = require('../modules/users/user.model');
const Patient = require('../modules/patients/patient.model');
const Appointment = require('../modules/appointments/appointment.model');
const Exercise = require('../modules/exercises/exercise.model');
const Progress = require('../modules/patients/progress.model');
const Payment = require('../modules/payments/payment.model');
const Notification = require('../modules/notifications/notification.model');

// Super Admin Models
const AuditLog = require('../modules/superadmin/auditLog.model');
const SystemNotification = require('../modules/superadmin/systemNotification.model');
const SubscriptionPlan = require('../modules/superadmin/subscriptionPlan.model');
const SubscriptionInvoice = require('../modules/superadmin/subscriptionInvoice.model');
const GlobalExerciseTemplate = require('../modules/superadmin/globalExerciseTemplate.model');
const PlatformSetting = require('../modules/superadmin/platformSetting.model');
const ClinicExerciseTemplate = require('../modules/exercises/clinicExerciseTemplate.model');

const seedData = async () => {
  try {
    // 1. Clear database
    console.log('Clearing existing database records...');
    await Clinic.deleteMany({});
    await ClinicBranch.deleteMany({});
    await User.deleteMany({});
    await Patient.deleteMany({});
    await Appointment.deleteMany({});
    await Exercise.deleteMany({});
    await Progress.deleteMany({});
    await Payment.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});
    await SystemNotification.deleteMany({});
    await SubscriptionPlan.deleteMany({});
    await SubscriptionInvoice.deleteMany({});
    await GlobalExerciseTemplate.deleteMany({});
    await PlatformSetting.deleteMany({});
    await ClinicExerciseTemplate.deleteMany({});

    console.log('Seeding Super Admin...');
    // 2. Seed Super Admin (no clinic associated)
    await User.create({
      name: 'Platform Super Admin',
      email: 'superadmin@platform.com',
      password: 'superadmin123',
      role: 'SUPER_ADMIN'
    });

    console.log('Seeding Clinic Tenants...');
    // 3. Create Clinic Tenants
    const clinicA = await Clinic.create({
      name: 'Apex Physiotherapy',
      code: 'APEX01',
      status: 'Active',
      subscription: 'Premium',
      email: 'contact@apexphysio.com',
      phone: '+1 (555) 019-2834',
      address: '742 Evergreen Terrace, Downtown',
      website: 'www.apexphysio.com',
      timezone: 'America/New_York',
      businessHours: {
        monFri: '8 AM - 6 PM',
        sat: '9 AM - 2 PM',
        sun: 'Closed'
      },
      settings: {
        defaultApptDuration: 45,
        cancellationPolicy: '24 hours notice',
        bookingWindow: 60,
        requiredEmergencyContact: true
      }
    });

    const clinicB = await Clinic.create({
      name: 'BackInMotion Chiropractic',
      code: 'MOTION02',
      status: 'Active',
      subscription: 'Basic',
      email: 'support@backinmotion.com',
      phone: '+1 (555) 088-3921',
      address: '102 Ocean Breeze Boulevard, West Side',
      website: 'www.backinmotion.com',
      timezone: 'America/Los_Angeles',
      businessHours: {
        monFri: '9 AM - 5 PM',
        sat: 'Closed',
        sun: 'Closed'
      },
      settings: {
        defaultApptDuration: 30,
        cancellationPolicy: '12 hours notice',
        bookingWindow: 30,
        requiredEmergencyContact: false
      }
    });

    console.log('Seeding Clinic Branches...');
    // 4. Create Branches
    const branchA1 = await ClinicBranch.create({
      clinic: clinicA._id,
      name: 'Apex Downtown Branch',
      address: '742 Evergreen Terrace, Downtown',
      phone: '+1 (555) 019-2834'
    });

    const branchA2 = await ClinicBranch.create({
      clinic: clinicA._id,
      name: 'Apex North-End Branch',
      address: '8910 Skyline Drive, Suite A',
      phone: '+1 (555) 019-2839'
    });

    const branchB1 = await ClinicBranch.create({
      clinic: clinicB._id,
      name: 'BackInMotion Main Center',
      address: '102 Ocean Breeze Boulevard, West Side',
      phone: '+1 (555) 088-3921'
    });

    console.log('Seeding Clinic Staff Users...');
    // 5. Create Staff Users for Clinic A (Apex)
    const adminA = await User.create({
      name: 'Apex Admin Owner',
      email: 'apex.admin@apex.com',
      password: 'admin123',
      role: 'CLINIC_ADMIN',
      clinic: clinicA._id,
      branch: branchA1._id
    });

    const branchAdminA = await User.create({
      name: 'Rahul Lucknow Admin',
      email: 'rahul@apex.com',
      password: 'admin123',
      role: 'BRANCH_ADMIN',
      clinic: clinicA._id,
      branch: branchA1._id
    });

    const therapistA1 = await User.create({
      name: 'John Fletcher (DPT)',
      email: 'john.therapist@apex.com',
      password: 'therapist123',
      role: 'THERAPIST',
      clinic: clinicA._id,
      branch: branchA1._id,
      phone: '+1 (555) 091-2311'
    });

    const therapistA2 = await User.create({
      name: 'Sarah Chen (DC)',
      email: 'sarah.therapist@apex.com',
      password: 'therapist123',
      role: 'THERAPIST',
      clinic: clinicA._id,
      branch: branchA2._id,
      phone: '+1 (555) 091-2312'
    });

    const receptionistA = await User.create({
      name: 'Jane Foster',
      email: 'receptionist@apex.com',
      password: 'receptionist123',
      role: 'RECEPTIONIST',
      clinic: clinicA._id,
      branch: branchA1._id
    });

    // Create Staff Users for Clinic B (BackInMotion)
    const adminB = await User.create({
      name: 'Motion Owner',
      email: 'motion.admin@motion.com',
      password: 'admin123',
      role: 'CLINIC_ADMIN',
      clinic: clinicB._id,
      branch: branchB1._id
    });

    const therapistB1 = await User.create({
      name: 'Charlie Miller (Chiropractor)',
      email: 'charlie.chiro@motion.com',
      password: 'therapist123',
      role: 'THERAPIST',
      clinic: clinicB._id,
      branch: branchB1._id,
      phone: '+1 (555) 041-3841'
    });

    console.log('Seeding Patients...');
    // 6. Create Patients for Clinic A (Apex)
    // Patient 1: Assigned to John
    const patientA1 = await Patient.create({
      clinic: clinicA._id,
      primaryBranch: branchA1._id,
      assignedTherapist: therapistA1._id,
      name: 'Robert Downey',
      email: 'patient1@apex.com',
      password: 'patient123',
      phone: '+1 (555) 991-3829',
      emergencyContact: {
        name: 'Susan Downey',
        phone: '+1 (555) 991-3820',
        relationship: 'Spouse'
      },
      medicalHistory: [
        {
          condition: 'Rotator Cuff Tear (Left Shoulder)',
          notes: 'Post-operative rehabilitation following arthroscopic repair',
          dateOfOnset: new Date('2026-05-15')
        }
      ],
      injuryNotes: 'Experiencing restricted abduction and external rotation. Focus on progressive ROM and shoulder stability.'
    });

    // Patient 2: Assigned to Sarah
    const patientA2 = await Patient.create({
      clinic: clinicA._id,
      primaryBranch: branchA2._id,
      assignedTherapist: therapistA2._id,
      name: 'Alice Cooper',
      email: 'patient2@apex.com',
      password: 'patient123',
      phone: '+1 (555) 991-8841',
      emergencyContact: {
        name: 'Sheryl Cooper',
        phone: '+1 (555) 991-8842',
        relationship: 'Daughter'
      },
      medicalHistory: [
        {
          condition: 'L4-L5 Lumbar Disc Herniation',
          notes: 'Chronic lower back stiffness radiating to left gluteal region',
          dateOfOnset: new Date('2025-10-10')
        }
      ],
      injuryNotes: 'Avoid lumbar flexion. Prescribe spinal extension exercises (McKenzie protocol) and core stabilization.'
    });

    // Create Patient for Clinic B (BackInMotion)
    const patientB1 = await Patient.create({
      clinic: clinicB._id,
      primaryBranch: branchB1._id,
      assignedTherapist: therapistB1._id,
      name: 'Bruce Banner',
      email: 'patient@motion.com',
      password: 'patient123',
      phone: '+1 (555) 303-9118',
      emergencyContact: {
        name: 'Betty Ross',
        phone: '+1 (555) 303-9110',
        relationship: 'Partner'
      },
      medicalHistory: [
        {
          condition: 'Thoracic Spine Subluxation & Muscle Spasm',
          notes: 'Stress-induced neck and upper back tightness causing headaches',
          dateOfOnset: new Date('2026-06-01')
        }
      ],
      injuryNotes: 'Require weekly spinal adjustments. Needs deep tissue mobility exercises and thoracic extension stretching.'
    });

    console.log('Seeding Appointments...');
    // 7. Seed Appointments
    // Apex clinic appointments
    const dateToday = new Date();
    
    const apptA1 = new Date(dateToday);
    apptA1.setDate(dateToday.getDate() - 2);
    apptA1.setHours(10, 0, 0, 0); // Completed session
    await Appointment.create({
      clinic: clinicA._id,
      branch: branchA1._id,
      patient: patientA1._id,
      therapist: therapistA1._id,
      date: apptA1,
      duration: 45,
      status: 'Completed',
      notes: 'Initial evaluation completed. Passive ROM exercises performed. Patient showing moderate guarding.'
    });

    const apptA2 = new Date(dateToday);
    apptA2.setDate(dateToday.getDate() + 1); // Tomorrow session (will trigger reminder check)
    apptA2.setHours(14, 30, 0, 0);
    await Appointment.create({
      clinic: clinicA._id,
      branch: branchA1._id,
      patient: patientA1._id,
      therapist: therapistA1._id,
      date: apptA2,
      duration: 30,
      status: 'Scheduled',
      notes: 'Progress monitoring. Focus on active assisted ROM and shoulder retraction exercises.'
    });

    const apptA3 = new Date(dateToday);
    apptA3.setDate(dateToday.getDate() - 1); // Yesterday session - Missed (will trigger followup check)
    apptA3.setHours(9, 0, 0, 0);
    await Appointment.create({
      clinic: clinicA._id,
      branch: branchA2._id,
      patient: patientA2._id,
      therapist: therapistA2._id,
      date: apptA3,
      duration: 30,
      status: 'Scheduled', // Left as scheduled in the past to test simulation updating it to 'Missed'
      notes: 'Spinal decompression therapy.'
    });

    // BackInMotion clinic appointments
    const apptB1 = new Date(dateToday);
    apptB1.setDate(dateToday.getDate() + 2);
    apptB1.setHours(11, 0, 0, 0);
    await Appointment.create({
      clinic: clinicB._id,
      branch: branchB1._id,
      patient: patientB1._id,
      therapist: therapistB1._id,
      date: apptB1,
      duration: 30,
      status: 'Scheduled',
      notes: 'Cervical and thoracic spine adjustments.'
    });

    console.log('Seeding Prescribed Exercises...');
    // 8. Seed Exercises
    const exA1 = await Exercise.create({
      clinic: clinicA._id,
      patient: patientA1._id,
      assignedBy: therapistA1._id,
      title: 'Codman Pendulum Swings',
      description: 'Lean forward with your healthy arm supporting yourself on a table. Let the injured arm hang down limp. Gently swing the arm forward and backward, side to side, and in circular paths. Keep the arm fully relaxed and let gravity drive the swinging motion.',
      videoUrl: 'https://www.youtube.com/embed/5a1iV_Y4wLw',
      duration: 5,
      difficulty: 'Easy',
      repetitions: '2 sets of 10 circular reps each direction',
      frequency: '2x per day',
      completionHistory: [
        {
          date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 2), // 2 days ago
          repsCompleted: 20,
          painLevel: 6,
          notes: 'Felt moderate pain at terminal extension'
        },
        {
          date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000), // 1 day ago
          repsCompleted: 20,
          painLevel: 5,
          notes: 'Better swing path, less stiffness'
        }
      ]
    });

    const exA2 = await Exercise.create({
      clinic: clinicA._id,
      patient: patientA1._id,
      assignedBy: therapistA1._id,
      title: 'Wall Crawl Abduction',
      description: 'Face a wall, standing about 1 foot away. Place the fingers of your affected hand on the wall. Slow crawl your fingers up the wall as high as you can comfortably manage without shrugging your shoulder. Hold for 5 seconds at the top, then slowly slide your hand back down.',
      videoUrl: 'https://www.youtube.com/embed/xTf43Hph37w',
      duration: 8,
      difficulty: 'Medium',
      repetitions: '3 sets of 8 slides',
      frequency: 'Daily'
      // Not completed today yet - will trigger daily exercise reminder
    });

    const exB1 = await Exercise.create({
      clinic: clinicB._id,
      patient: patientB1._id,
      assignedBy: therapistB1._id,
      title: 'Cobra Press Spinal Extension',
      description: 'Lie flat on your stomach with hands directly beneath your shoulders. Keeping your pelvis flat on the floor, slowly extend your elbows to push your upper body up. Go only as far as comfortable. Hold for 2 seconds, then slowly return to the floor.',
      videoUrl: 'https://www.youtube.com/embed/1-Nnd045T6U',
      duration: 10,
      difficulty: 'Medium',
      repetitions: '2 sets of 12 presses',
      frequency: 'Daily'
    });

    console.log('Seeding Recovery Progress Records...');
    // 9. Seed Progress Logs
    // Patient A1 (Robert Downey)
    await Progress.create({
      clinic: clinicA._id,
      patient: patientA1._id,
      date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 7), // 7 days ago
      painLevel: 8,
      mobilityScore: 3,
      recoveryPercentage: 15,
      therapistNotes: 'Post-op patient. Shoulder extremely guarded, high pain scores. Mobility restricted below 45 degrees abduction.',
      recordedBy: therapistA1._id
    });

    await Progress.create({
      clinic: clinicA._id,
      patient: patientA1._id,
      date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 2), // 2 days ago
      painLevel: 6,
      mobilityScore: 5,
      recoveryPercentage: 30,
      therapistNotes: 'Demonstrating increased confidence. Passive abduction improved to 80 degrees. Pain showing gradual decline.',
      recordedBy: therapistA1._id
    });

    // Patient B1 (Bruce Banner)
    await Progress.create({
      clinic: clinicB._id,
      patient: patientB1._id,
      date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 3),
      painLevel: 7,
      mobilityScore: 4,
      recoveryPercentage: 25,
      therapistNotes: 'Neck stiffness and headaches reported. High tension in thoracic area.',
      recordedBy: therapistB1._id
    });

    console.log('Seeding Payments & Dues...');
    // 10. Seed Payments
    // Apex invoices
    await Payment.create({
      clinic: clinicA._id,
      patient: patientA1._id,
      amount: 150,
      status: 'Paid',
      invoiceNumber: 'INV-102931-01',
      date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 2),
      description: 'Initial Evaluation & Shoulder Mobility Treatment Session'
    });

    await Payment.create({
      clinic: clinicA._id,
      patient: patientA1._id,
      amount: 90,
      status: 'Pending',
      invoiceNumber: 'INV-102931-02',
      date: new Date(dateToday),
      description: 'Physical Therapy Follow-Up Consultation'
    });

    await Payment.create({
      clinic: clinicA._id,
      patient: patientA2._id,
      amount: 120,
      status: 'Pending',
      invoiceNumber: 'INV-102931-03',
      date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000),
      description: 'Spinal Extension Assessment & Dry Needling'
    });

    // Motion invoices
    await Payment.create({
      clinic: clinicB._id,
      patient: patientB1._id,
      amount: 110,
      status: 'Paid',
      invoiceNumber: 'INV-204128-01',
      date: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 3),
      description: 'Thoracic Chiropractic Adjustment Session'
    });

    console.log('Seeding Subscription Plans...');
    const basicPlan = await SubscriptionPlan.create({
      name: 'Basic',
      price: 99,
      billingCycle: 'Monthly',
      maxBranches: 2,
      maxStaff: 5,
      maxPatients: 100,
      features: ['Appointments', 'Payments', 'Exercises']
    });

    const premiumPlan = await SubscriptionPlan.create({
      name: 'Premium',
      price: 199,
      billingCycle: 'Monthly',
      maxBranches: 10,
      maxStaff: 30,
      maxPatients: 1000,
      features: ['Appointments', 'Payments', 'Exercises', 'Advanced Reports', 'System Health Check']
    });

    console.log('Seeding Subscription Invoices...');
    await SubscriptionInvoice.create({
      clinic: clinicA._id,
      planName: 'Basic',
      amount: 99,
      status: 'Paid',
      billingDate: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 5),
      dueDate: new Date(dateToday.getTime() - 24 * 60 * 60 * 1000 * 5),
      transactionId: 'TXN-SEED-01283',
      invoiceNumber: `INV-APEX-${Date.now().toString().slice(-4)}`
    });

    await SubscriptionInvoice.create({
      clinic: clinicB._id,
      planName: 'Premium',
      amount: 199,
      status: 'Pending',
      billingDate: new Date(dateToday),
      dueDate: new Date(dateToday.getTime() + 24 * 60 * 60 * 1000 * 10),
      invoiceNumber: `INV-MOTION-${Date.now().toString().slice(-4)}`
    });

    console.log('Seeding Global Exercise Templates...');
    await GlobalExerciseTemplate.create({
      title: 'Knee Extension template',
      description: 'Sit upright in a sturdy chair with your back fully supported. Slow extend one knee until your leg is completely straight. Hold for 3 seconds, then return your foot to the floor.',
      repetitions: '3 sets of 10 extensions',
      frequency: 'Daily',
      duration: 10,
      difficulty: 'Easy'
    });

    await GlobalExerciseTemplate.create({
      title: 'Hamstring Stretch template',
      description: 'Sit on the edge of a chair, extend one leg out straight with heel on the floor. Keeping your back straight, gently hinge forward from your hips until a moderate stretch is felt in the back of your thigh.',
      repetitions: '2 reps of 30 seconds hold each side',
      frequency: '2x per day',
      duration: 5,
      difficulty: 'Easy'
    });

    console.log('Seeding Platform Settings...');
    await PlatformSetting.create({
      key: 'general_settings',
      value: {
        platformName: 'Aura Platform',
        supportEmail: 'support@aurasystem.com',
        supportPhone: '+1 (555) 123-4567',
        defaultCurrency: 'USD',
        defaultTimeZone: 'UTC'
      },
      description: 'Platform branding and metadata variables'
    });

    await PlatformSetting.create({
      key: 'auth_settings',
      value: {
        sessionDuration: 30, // in days
        passwordMinLength: 6,
        maxLoginAttempts: 5
      },
      description: 'SaaS security configurations'
    });

    console.log('Seeding Audit Logs & System Notifications...');
    await AuditLog.create({
      user: 'superadmin@platform.com',
      action: 'Initialize SaaS Platform Seeding',
      resource: 'Platform Database',
      result: 'Success',
      ip: '127.0.0.1'
    });

    await SystemNotification.create({
      title: 'SaaS Seeding Complete',
      message: 'Initial platform billing, exercise library, and settings data have been generated.',
      type: 'Info',
      status: 'Unread'
    });

    console.log('Seeding Clinic-Specific Exercise Templates...');
    await ClinicExerciseTemplate.create({
      clinic: clinicA._id,
      title: 'Apex Custom Shoulder Stretch',
      description: 'Gently stretch your shoulder using a doorway. Hold for 20 seconds, repeat 3 times.',
      repetitions: '3 reps of 20 seconds',
      frequency: 'Daily',
      duration: 5,
      difficulty: 'Easy'
    });

    await ClinicExerciseTemplate.create({
      clinic: clinicB._id,
      title: 'BackInMotion Lumbar Roll',
      description: 'Lie on your back, gently roll your knees side to side to loosen the lumbar spine.',
      repetitions: '2 sets of 10 rolls',
      frequency: '2x per day',
      duration: 8,
      difficulty: 'Easy'
    });

    console.log('Database Seeding Successful!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding database:', err);
    process.exit(1);
  }
};

// Execute
connectDB().then(() => {
  seedData();
});
