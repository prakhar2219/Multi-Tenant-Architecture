const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Clinic = require('../modules/clinics/clinic.model');
const User = require('../modules/users/user.model');
const Patient = require('../modules/patients/patient.model');

const checkDB = async () => {
  try {
    await connectDB();
    console.log('--- Registered Clinics ---');
    const clinics = await Clinic.find();
    clinics.forEach(c => console.log(`- [${c.code}] Name: ${c.name} | Status: ${c.status} | ID: ${c._id}`));

    console.log('\n--- Registered Staff Users ---');
    const users = await User.find();
    users.forEach(u => console.log(`- Email: ${u.email} | Name: ${u.name} | Role: ${u.role} | Fee: ${u.appointmentFee || 0} | Clinic ID: ${u.clinic || 'None'}`));

    console.log('\n--- Registered Patients ---');
    const patients = await Patient.find();
    patients.forEach(p => console.log(`- Email: ${p.email} | Name: ${p.name} | Clinic ID: ${p.clinic}`));

    console.log('\n--- Registered Appointments ---');
    const Appointment = require('../modules/appointments/appointment.model');
    const appts = await Appointment.find().populate('patient').populate('therapist');
    appts.forEach(a => console.log(`- Patient: ${a.patient ? a.patient.name : 'N/A'} | Therapist: ${a.therapist ? a.therapist.name : 'N/A'} | Fee: $${a.appointmentFee || 0} | Payment: ${a.paymentStatus} | Status: ${a.status}`));

    process.exit(0);
  } catch (err) {
    console.error('Error querying DB:', err);
    process.exit(1);
  }
};

checkDB();
