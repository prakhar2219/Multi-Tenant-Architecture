const mongoose = require('mongoose');
const connectDB = require('./backend/src/config/db');

// Models
const Clinic = require('./backend/src/modules/clinics/clinic.model');
const User = require('./backend/src/modules/users/user.model');
const Patient = require('./backend/src/modules/patients/patient.model');

const checkDB = async () => {
  try {
    await connectDB();
    console.log('--- Registered Clinics ---');
    const clinics = await Clinic.find();
    clinics.forEach(c => console.log(`- [${c.code}] Name: ${c.name} | Status: ${c.status} | ID: ${c._id}`));

    console.log('\n--- Registered Staff Users ---');
    const users = await User.find();
    users.forEach(u => console.log(`- Email: ${u.email} | Role: ${u.role} | Clinic ID: ${u.clinic || 'None'}`));

    console.log('\n--- Registered Patients ---');
    const patients = await Patient.find();
    patients.forEach(p => console.log(`- Email: ${p.email} | Name: ${p.name} | Clinic ID: ${p.clinic}`));

    process.exit(0);
  } catch (err) {
    console.error('Error querying DB:', err);
    process.exit(1);
  }
};

checkDB();
