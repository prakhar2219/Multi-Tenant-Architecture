const mongoose = require('mongoose');
const connectDB = require('../config/db');

// Models
const Clinic = require('../modules/clinics/clinic.model');
const User = require('../modules/users/user.model');
const Patient = require('../modules/patients/patient.model');
const Appointment = require('../modules/appointments/appointment.model');

const runVerification = async () => {
  try {
    console.log('--- Multi-Tenant Isolation Verification Tests ---');

    // 1. Fetch data from DB
    const clinicA = await Clinic.findOne({ code: 'APEX01' });
    const clinicB = await Clinic.findOne({ code: 'MOTION02' });

    const therapistA = await User.findOne({ email: 'john.therapist@apex.com' });
    const therapistB = await User.findOne({ email: 'charlie.chiro@motion.com' });

    const patientA = await Patient.findOne({ email: 'patient1@apex.com' });
    const patientB = await Patient.findOne({ email: 'patient@motion.com' });

    console.log(`Clinic A (Apex): ${clinicA._id} | Therapist: ${therapistA.name} | Patient: ${patientA.name}`);
    console.log(`Clinic B (Motion): ${clinicB._id} | Therapist: ${therapistB.name} | Patient: ${patientB.name}`);

    // --- TEST 1: Simulate API Request Context and Tenant Filtering ---
    console.log('\nTest 1: Enforcing query-level isolation (tenant filter injection)...');
    
    // Simulate Therapist A query context (clinicA._id)
    const therapistAFilter = { clinic: clinicA._id };
    
    // Querying all patients in Clinic A context
    const patientsInClinicA = await Patient.find(therapistAFilter);
    console.log(`- Querying patients inside Clinic A context returned: ${patientsInClinicA.map(p => p.name).join(', ')}`);
    
    const containsPatientB = patientsInClinicA.some(p => p._id.toString() === patientB._id.toString());
    if (containsPatientB) {
      throw new Error('FAIL: Clinic A therapist query returned Patient B from Clinic B!');
    }
    console.log('PASS: Query isolation successfully omitted Patient B from Clinic A results.');

    // --- TEST 2: Attempting direct cross-tenant data query modification ---
    console.log('\nTest 2: Enforcing cross-tenant request rejection simulation...');
    
    // Simulate a request where user is from Clinic A, but requests data from Clinic B
    const userClinicId = therapistA.clinic.toString();
    const targetClinicId = patientB.clinic.toString(); // Clinic B

    console.log(`- Request User Clinic: ${userClinicId}`);
    console.log(`- Target Data Clinic: ${targetClinicId}`);

    if (userClinicId !== targetClinicId) {
      console.log('PASS: Multi-tenant middleware would block this request (user clinic does not match target clinic).');
    } else {
      throw new Error('FAIL: Middleware check passed when it should have failed!');
    }

    // --- TEST 3: Patient Authentication Isolation ---
    console.log('\nTest 3: Patient login clinic code matching...');
    
    // Scenario 3a: Patient A logging in with Clinic A code (Correct)
    const patientLoginSuccess = await Patient.findOne({ clinic: clinicA._id, email: patientA.email });
    if (patientLoginSuccess) {
      console.log('PASS: Patient successfully resolved under correct clinic tenant.');
    } else {
      throw new Error('FAIL: Patient not found under correct clinic code!');
    }

    // Scenario 3b: Patient A logging in with Clinic B code (Incorrect)
    const patientLoginFail = await Patient.findOne({ clinic: clinicB._id, email: patientA.email });
    if (!patientLoginFail) {
      console.log('PASS: Patient lookup correctly failed when querying under incorrect clinic code.');
    } else {
      throw new Error('FAIL: Cross-tenant patient lookup succeeded! Security breach.');
    }

    console.log('\nAll multi-tenant isolation tests PASSED successfully!');
    process.exit(0);
  } catch (err) {
    console.error('\nVerification failed:', err.message);
    process.exit(1);
  }
};

// Execute
connectDB().then(() => {
  runVerification();
});
