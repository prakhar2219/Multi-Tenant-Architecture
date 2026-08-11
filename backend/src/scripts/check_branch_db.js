const mongoose = require('mongoose');
const connectDB = require('../config/db');

const Clinic = require('../modules/clinics/clinic.model');
const ClinicBranch = require('../modules/clinics/branch.model');
const User = require('../modules/users/user.model');
const Patient = require('../modules/patients/patient.model');
const Appointment = require('../modules/appointments/appointment.model');

const checkBranchDB = async () => {
  try {
    await connectDB();
    console.log('--- Clinics ---');
    const clinics = await Clinic.find();
    clinics.forEach(c => console.log(`- Clinic: ${c.name} | ID: ${c._id}`));

    console.log('\n--- Branches ---');
    const branches = await ClinicBranch.find();
    branches.forEach(b => console.log(`- Branch: ${b.name} | Clinic: ${b.clinic} | ID: ${b._id}`));

    console.log('\n--- Staff Members ---');
    const users = await User.find().populate('branch', 'name');
    users.forEach(u => console.log(`- Staff: ${u.name} (${u.role}) | Branch: ${u.branch ? u.branch.name : 'Central'} | ID: ${u._id}`));

    console.log('\n--- Patients ---');
    const patients = await Patient.find().populate('primaryBranch', 'name');
    patients.forEach(p => console.log(`- Patient: ${p.name} | Primary Branch: ${p.primaryBranch ? p.primaryBranch.name : 'None'} | ID: ${p._id}`));

    console.log('\n--- Appointments ---');
    const appointments = await Appointment.find().populate('branch', 'name').populate('patient', 'name').populate('therapist', 'name');
    appointments.forEach(a => console.log(`- Appt: Patient ${a.patient ? a.patient.name : 'N/A'} with ${a.therapist ? a.therapist.name : 'N/A'} at ${a.branch ? a.branch.name : 'N/A'} on ${a.date.toISOString()} | Status: ${a.status}`));

    process.exit(0);
  } catch (err) {
    console.error('Error querying DB:', err);
    process.exit(1);
  }
};

checkBranchDB();
