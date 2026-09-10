const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const Clinic = require('../models/Clinic');
const ClinicBranch = require('../models/Branch');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const AppointmentRequest = require('../models/AppointmentRequest');
const Payment = require('../models/Payment');
const FollowUp = require('../models/FollowUp');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB Atlas');

  // 1. Clinic & Branch
  let clinic = await Clinic.findOne({ code: 'APEX01' });
  if (!clinic) clinic = await Clinic.findOne();
  if (!clinic) {
    console.error('No clinic found');
    process.exit(1);
  }

  let branch = await ClinicBranch.findOne({ clinic: clinic._id });
  if (!branch) {
    branch = await ClinicBranch.create({
      clinic: clinic._id,
      name: 'Main Clinic Downtown',
      address: 'Suite 400, Healthcare Ave'
    });
  }

  // 2. Therapists (Exact 8 Therapists matching receptionist_therapist_section.png)
  const therapistData = [
    {
      name: 'Dr. Priya Mehta',
      email: 'priya.mehta@carestack.com',
      phone: '+91 98765 43210',
      role: 'THERAPIST',
      designation: 'Physiotherapist',
      specialization: 'Orthopedic',
      workingHours: '9:00 AM – 5:00 PM',
      workingDays: 'Mon – Sat',
      therapistStatus: 'Active',
      appointmentFee: 1000,
      profilePic: 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150'
    },
    {
      name: 'Dr. Amit Verma',
      email: 'amit.verma@carestack.com',
      phone: '+91 87654 32109',
      role: 'THERAPIST',
      designation: 'Occupational Therapist',
      specialization: 'Neurological',
      workingHours: '10:00 AM – 6:00 PM',
      workingDays: 'Mon – Sat',
      therapistStatus: 'Active',
      appointmentFee: 800,
      profilePic: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
    },
    {
      name: 'Dr. Neha Kapoor',
      email: 'neha.kapoor@carestack.com',
      phone: '+91 76543 21098',
      role: 'THERAPIST',
      designation: 'Clinical Psychologist',
      specialization: 'Mental Health',
      workingHours: '9:00 AM – 5:00 PM',
      workingDays: 'Tue – Sun',
      therapistStatus: 'Active',
      appointmentFee: 1000,
      profilePic: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150'
    },
    {
      name: 'Dr. Rohit Malhotra',
      email: 'rohit.malhotra@carestack.com',
      phone: '+91 65432 10987',
      role: 'THERAPIST',
      designation: 'Speech Therapist',
      specialization: 'Speech Therapy',
      workingHours: '10:00 AM – 6:00 PM',
      workingDays: 'Mon – Fri',
      therapistStatus: 'Active',
      appointmentFee: 1200,
      profilePic: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150'
    },
    {
      name: 'Dr. Sneha Iyer',
      email: 'sneha.iyer@carestack.com',
      phone: '+91 54321 09876',
      role: 'THERAPIST',
      designation: 'Pediatric Therapist',
      specialization: 'Pediatrics',
      workingHours: '9:00 AM – 4:00 PM',
      workingDays: 'Mon – Sat',
      therapistStatus: 'Active',
      appointmentFee: 900,
      profilePic: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150'
    },
    {
      name: 'Dr. Karan Singh',
      email: 'karan.singh@carestack.com',
      phone: '+91 43210 98765',
      role: 'THERAPIST',
      designation: 'Manual Therapist',
      specialization: 'Sports Therapy',
      workingHours: '11:00 AM – 7:00 PM',
      workingDays: 'Mon – Sat',
      therapistStatus: 'On Leave',
      appointmentFee: 1100,
      profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150'
    },
    {
      name: 'Dr. Ananya Rao',
      email: 'ananya.rao@carestack.com',
      phone: '+91 32109 87654',
      role: 'THERAPIST',
      designation: 'Therapy Assistant',
      specialization: 'Rehabilitation',
      workingHours: '9:00 AM – 5:00 PM',
      workingDays: 'Mon – Fri',
      therapistStatus: 'Active',
      appointmentFee: 700,
      profilePic: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150'
    },
    {
      name: 'Dr. Vikram Patel',
      email: 'vikram.patel@carestack.com',
      phone: '+91 21098 76543',
      role: 'THERAPIST',
      designation: 'Physiotherapist',
      specialization: 'Orthopedic',
      workingHours: '-',
      workingDays: '-',
      therapistStatus: 'Inactive',
      appointmentFee: 1000,
      profilePic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150'
    }
  ];

  const therapistMap = {};
  for (const t of therapistData) {
    let doc = await User.findOne({ email: t.email, clinic: clinic._id });
    if (!doc) {
      doc = await User.create({
        clinic: clinic._id,
        branch: branch._id,
        password: 'therapist123',
        ...t
      });
    } else {
      doc.profilePic = t.profilePic;
      doc.appointmentFee = t.appointmentFee;
      doc.name = t.name;
      doc.phone = t.phone;
      doc.designation = t.designation;
      doc.specialization = t.specialization;
      doc.workingHours = t.workingHours;
      doc.workingDays = t.workingDays;
      doc.therapistStatus = t.therapistStatus;
      await doc.save();
    }
    therapistMap[t.name] = doc;
  }
  console.log(`Seeded ${therapistData.length} therapists`);

  // 3. Patients (All referenced patients)
  const patientData = [
    { name: 'Rahul Sharma', phone: '+91 98765 43210', email: 'rahul.sharma@gmail.com' },
    { name: 'Ananya Gupta', phone: '+91 87654 32109', email: 'ananya.gupta@gmail.com' },
    { name: 'Aman Singh', phone: '+91 76543 21098', email: 'aman.singh@gmail.com' },
    { name: 'Neha Verma', phone: '+91 65432 10987', email: 'neha.verma@gmail.com' },
    { name: 'Sneh Kapoor', phone: '+91 54321 09876', email: 'sneh.kapoor@gmail.com' },
    { name: 'Rohit Singh', phone: '+91 43210 98765', email: 'rohit.singh@gmail.com' },
    { name: 'Pooja Patel', phone: '+91 32109 87654', email: 'pooja.patel@gmail.com' },
    { name: 'Vivek Joshi', phone: '+91 21098 76543', email: 'vivek.joshi@gmail.com' },
    { name: 'Kavya Reddy', phone: '+91 87654 32100', email: 'kavya.reddy@gmail.com' },
    { name: 'Arjun Mehta', phone: '+91 76543 21987', email: 'arjun.mehta@gmail.com' },
    { name: 'Meera Iyer', phone: '+91 98345 67890', email: 'meera.iyer@gmail.com' },
    { name: 'Deepak Kumar', phone: '+91 91234 56789', email: 'deepak.kumar@gmail.com' },
    { name: 'Sunita Rao', phone: '+91 92345 67890', email: 'sunita.rao@gmail.com' },
    { name: 'Ritu Jain', phone: '+91 93456 78901', email: 'ritu.jain@gmail.com' },
    { name: 'Manoj Tiwari', phone: '+91 94567 89012', email: 'manoj.tiwari@gmail.com' },
    { name: 'Swati Deshmukh', phone: '+91 95678 90123', email: 'swati.deshmukh@gmail.com' }
  ];

  const patientMap = {};
  for (const p of patientData) {
    let doc = await Patient.findOne({ email: p.email, clinic: clinic._id });
    if (!doc) {
      doc = await Patient.create({
        clinic: clinic._id,
        primaryBranch: branch._id,
        password: 'patient123',
        ...p
      });
    } else {
      doc.phone = p.phone;
      await doc.save();
    }
    patientMap[p.name] = doc;
  }
  console.log(`Seeded ${patientData.length} patients`);

  // 4. Seed Today's 18 Appointments + Queue matching Overview (receptionist_dashboard.png)
  const today = new Date();
  const todayDateStr = today.toISOString().split('T')[0];
  const todayStart = new Date(`${todayDateStr}T00:00:00.000Z`);
  const todayEnd = new Date(`${todayDateStr}T23:59:59.999Z`);

  await Appointment.deleteMany({
    clinic: clinic._id,
    date: { $gte: todayStart, $lte: todayEnd }
  });

  // 18 Appointments for Today:
  // - 6 Patients Awaiting Check-in (Paid status, NOT_CHECKED_IN)
  // - 5 Pending Payments (Unpaid status, Confirmed) -> Total ₹8,400: 1000+1500+800+1500+3600=8400
  // - 4 Checked In
  // - 3 Completed
  // Total = 18 Today's appointments!
  const todayAppointments = [
    // 5 Pending Payments (Awaiting Payment & Check-in queue items)
    { time: '10:00 AM', p: 'Rahul Sharma', t: 'Dr. Priya Mehta', s: 'New Consultation', fee: 1000, status: 'Confirmed', pay: 'Unpaid', checkIn: 'NOT_CHECKED_IN' },
    { time: '12:00 PM', p: 'Aman Singh', t: 'Dr. Priya Mehta', s: 'Therapy Session', fee: 1500, status: 'Confirmed', pay: 'Unpaid', checkIn: 'NOT_CHECKED_IN' },
    { time: '04:00 PM', p: 'Sneh Kapoor', t: 'Dr. Amit Verma', s: 'Follow-up with Dr. Amit', fee: 800, status: 'Confirmed', pay: 'Unpaid', checkIn: 'NOT_CHECKED_IN' },
    { time: '02:00 PM', p: 'Neha Verma', t: 'Dr. Amit Verma', s: 'New Consultation', fee: 1500, status: 'Confirmed', pay: 'Unpaid', checkIn: 'NOT_CHECKED_IN' },
    { time: '03:30 PM', p: 'Pooja Patel', t: 'Dr. Priya Mehta', s: 'Therapy Session', fee: 3600, status: 'Confirmed', pay: 'Unpaid', checkIn: 'NOT_CHECKED_IN' },

    // 6 Patients Awaiting Check-in (Payment completed, but not checked in yet)
    { time: '11:00 AM', p: 'Ananya Gupta', t: 'Dr. Amit Verma', s: 'Follow-up Session', fee: 800, status: 'Confirmed', pay: 'Paid', checkIn: 'NOT_CHECKED_IN' },
    { time: '11:30 AM', p: 'Kavya Reddy', t: 'Dr. Neha Kapoor', s: 'Mental Health Check', fee: 1000, status: 'Confirmed', pay: 'Paid', checkIn: 'NOT_CHECKED_IN' },
    { time: '01:30 PM', p: 'Arjun Mehta', t: 'Dr. Priya Mehta', s: 'Post-Op Knee Rehab', fee: 1200, status: 'Confirmed', pay: 'Paid', checkIn: 'NOT_CHECKED_IN' },
    { time: '03:00 PM', p: 'Deepak Kumar', t: 'Dr. Sneha Iyer', s: 'Pediatric Evaluation', fee: 900, status: 'Confirmed', pay: 'Paid', checkIn: 'NOT_CHECKED_IN' },
    { time: '04:30 PM', p: 'Sunita Rao', t: 'Dr. Rohit Malhotra', s: 'Speech Therapy', fee: 1200, status: 'Confirmed', pay: 'Paid', checkIn: 'NOT_CHECKED_IN' },
    { time: '05:00 PM', p: 'Ritu Jain', t: 'Dr. Ananya Rao', s: 'Rehabilitation Session', fee: 700, status: 'Confirmed', pay: 'Paid', checkIn: 'NOT_CHECKED_IN' },

    // 4 Checked In
    { time: '12:00 PM', p: 'Aman Singh', t: 'Dr. Priya Mehta', s: 'Therapy Session', fee: 1500, status: 'Checked In', pay: 'Paid', checkIn: 'CHECKED_IN' },
    { time: '01:00 PM', p: 'Vivek Joshi', t: 'Dr. Amit Verma', s: 'Therapy Session', fee: 1200, status: 'Checked In', pay: 'Paid', checkIn: 'CHECKED_IN' },
    { time: '02:30 PM', p: 'Swati Deshmukh', t: 'Dr. Priya Mehta', s: 'Spine Assessment', fee: 1000, status: 'Checked In', pay: 'Paid', checkIn: 'CHECKED_IN' },
    { time: '03:45 PM', p: 'Rohit Singh', t: 'Dr. Priya Mehta', s: 'Therapy Session', fee: 1500, status: 'Checked In', pay: 'Paid', checkIn: 'CHECKED_IN' },

    // 3 Completed
    { time: '09:00 AM', p: 'Sneh Kapoor', t: 'Dr. Neha Kapoor', s: 'Consultation', fee: 1000, status: 'Completed', pay: 'Paid', checkIn: 'CHECKED_IN' },
    { time: '09:30 AM', p: 'Rahul Sharma', t: 'Dr. Priya Mehta', s: 'Physical Therapy', fee: 1000, status: 'Completed', pay: 'Paid', checkIn: 'CHECKED_IN' },
    { time: '10:30 AM', p: 'Meera Iyer', t: 'Dr. Amit Verma', s: 'Follow-up Session', fee: 800, status: 'Completed', pay: 'Paid', checkIn: 'CHECKED_IN' }
  ];

  for (const item of todayAppointments) {
    const p = patientMap[item.p];
    const t = therapistMap[item.t];
    if (!p || !t) continue;

    await Appointment.create({
      clinic: clinic._id,
      branch: branch._id,
      patient: p._id,
      therapist: t._id,
      date: today,
      startTime: item.time,
      duration: 45,
      service: item.s,
      status: item.status,
      paymentStatus: item.pay,
      paymentMethod: item.pay === 'Paid' ? 'cash' : 'none',
      appointmentFee: item.fee,
      checkInStatus: item.checkIn,
      checkedInAt: item.checkIn === 'CHECKED_IN' ? today : null
    });
  }
  console.log(`Seeded ${todayAppointments.length} appointments for today (Overview KPIs aligned)`);

  // 5. Seed 12 Appointment Requests (Pending Review)
  await AppointmentRequest.deleteMany({ clinic: clinic._id });

  const requestData = [
    { p: 'Rahul Sharma', t: 'Dr. Priya Mehta', s: 'New Consultation', d: new Date(Date.now() + 86400000), time: '10:00 AM' },
    { p: 'Ananya Gupta', t: 'Dr. Amit Verma', s: 'Follow-up Session', d: new Date(Date.now() + 86400000), time: '11:00 AM' },
    { p: 'Aman Singh', t: 'Dr. Priya Mehta', s: 'Therapy Session', d: new Date(Date.now() + 86400000), time: '12:30 PM' },
    { p: 'Neha Verma', t: 'Dr. Neha Kapoor', s: 'New Consultation', d: new Date(Date.now() + 2 * 86400000), time: '02:00 PM' },
    { p: 'Sneh Kapoor', t: 'Dr. Amit Verma', s: 'Follow-up Session', d: new Date(Date.now() + 2 * 86400000), time: '03:30 PM' },
    { p: 'Pooja Patel', t: 'Dr. Priya Mehta', s: 'Therapy Session', d: new Date(Date.now() + 2 * 86400000), time: '04:30 PM' },
    { p: 'Rohit Singh', t: 'Dr. Priya Mehta', s: 'Therapy Session', d: new Date(Date.now() + 3 * 86400000), time: '10:00 AM' },
    { p: 'Vivek Joshi', t: 'Dr. Amit Verma', s: 'Initial Consultation', d: new Date(Date.now() + 3 * 86400000), time: '11:30 AM' },
    { p: 'Kavya Reddy', t: 'Dr. Neha Kapoor', s: 'Mental Health Check', d: new Date(Date.now() + 3 * 86400000), time: '01:00 PM' },
    { p: 'Arjun Mehta', t: 'Dr. Priya Mehta', s: 'Post-Op Knee Rehab', d: new Date(Date.now() + 4 * 86400000), time: '02:30 PM' },
    { p: 'Meera Iyer', t: 'Dr. Sneha Iyer', s: 'Pediatric Follow-up', d: new Date(Date.now() + 4 * 86400000), time: '03:30 PM' },
    { p: 'Deepak Kumar', t: 'Dr. Rohit Malhotra', s: 'Speech Therapy', d: new Date(Date.now() + 4 * 86400000), time: '05:00 PM' }
  ];

  for (const r of requestData) {
    const p = patientMap[r.p];
    const t = therapistMap[r.t];
    if (p && t) {
      await AppointmentRequest.create({
        clinic: clinic._id,
        branch: branch._id,
        patient: p._id,
        therapist: t._id,
        requestedDate: r.d,
        startTime: r.time,
        service: r.s,
        status: 'Pending'
      });
    }
  }
  console.log(`Seeded ${requestData.length} pending appointment requests`);

  // 6. Seed Exact 42 Payments matching receptionist_payment_section.png
  // Target: Total = ₹52,800 | Online = 28 | Cash = 16 (includes 2 refunded cash) | Refunds = 2 | Total count = 42
  await Payment.deleteMany({ clinic: clinic._id });

  const rawPayments = [
    // Records 1-10 matching mock exactly
    { inv: 'PAY-20260925-001', p: 'Rahul Sharma', t: 'Dr. Priya Mehta', service: 'Initial Consultation', amount: 1000, method: 'Online', status: 'Paid', date: '2026-09-25T10:12:00.000Z', txn: 'pay_1Hh789K201' },
    { inv: 'PAY-20260925-002', p: 'Ananya Gupta', t: 'Dr. Amit Verma', service: 'Follow-up Session', amount: 800, method: 'Cash', status: 'Paid', date: '2026-09-25T11:05:00.000Z', txn: '' },
    { inv: 'PAY-20260925-003', p: 'Aman Singh', t: 'Dr. Priya Mehta', service: 'Therapy Session', amount: 1500, method: 'Online', status: 'Paid', date: '2026-09-25T12:28:00.000Z', txn: 'pay_1Hh789K203' },
    { inv: 'PAY-20260924-004', p: 'Neha Verma', t: 'Dr. Neha Kapoor', service: 'Initial Consultation', amount: 1000, method: 'Cash', status: 'Paid', date: '2026-09-24T16:15:00.000Z', txn: '' },
    { inv: 'PAY-20260924-005', p: 'Sneh Kapoor', t: 'Dr. Amit Verma', service: 'Follow-up Session', amount: 800, method: 'Online', status: 'Paid', date: '2026-09-24T14:40:00.000Z', txn: 'pay_1Hh789K205' },
    { inv: 'PAY-20260924-006', p: 'Rohit Singh', t: 'Dr. Priya Mehta', service: 'Therapy Session', amount: 1500, method: 'Cash', status: 'Refunded', date: '2026-09-24T11:20:00.000Z', txn: '', refundReason: 'Patient cancelled due to illness', refundAmount: 1500, refundedAt: '2026-09-24T12:00:00.000Z' },
    { inv: 'PAY-20260923-007', p: 'Pooja Patel', t: 'Dr. Neha Kapoor', service: 'Follow-up Session', amount: 800, method: 'Online', status: 'Paid', date: '2026-09-23T15:10:00.000Z', txn: 'pay_1Hh789K207' },
    { inv: 'PAY-20260923-008', p: 'Vivek Joshi', t: 'Dr. Amit Verma', service: 'Initial Consultation', amount: 1200, method: 'Cash', status: 'Paid', date: '2026-09-23T10:50:00.000Z', txn: '' },
    { inv: 'PAY-20260923-009', p: 'Kavya Reddy', t: 'Dr. Priya Mehta', service: 'Therapy Session', amount: 1500, method: 'Online', status: 'Paid', date: '2026-09-23T16:00:00.000Z', txn: 'pay_1Hh789K209' },
    { inv: 'PAY-20260922-010', p: 'Arjun Mehta', t: 'Dr. Neha Kapoor', service: 'Follow-up Session', amount: 800, method: 'Cash', status: 'Paid', date: '2026-09-22T09:30:00.000Z', txn: '' },

    // Record 11: 2nd Refund
    { inv: 'PAY-20260922-011', p: 'Meera Iyer', t: 'Dr. Amit Verma', service: 'Assessment Session', amount: 1000, method: 'Online', status: 'Refunded', date: '2026-09-22T14:15:00.000Z', txn: 'pay_1Hh789K211', refundReason: 'Double charge dispute', refundAmount: 1000, refundedAt: '2026-09-22T15:30:00.000Z' },

    // Records 12-22: 11 Cash Payments (total 16 Cash: 15 Paid + 1 Cash Refunded = 16 Cash)
    { inv: 'PAY-20260921-012', p: 'Deepak Kumar', t: 'Dr. Sneha Iyer', service: 'Pediatric Evaluation', amount: 900, method: 'Cash', status: 'Paid', date: '2026-09-21T10:00:00.000Z' },
    { inv: 'PAY-20260921-013', p: 'Sunita Rao', t: 'Dr. Rohit Malhotra', service: 'Speech Session', amount: 1200, method: 'Cash', status: 'Paid', date: '2026-09-21T11:45:00.000Z' },
    { inv: 'PAY-20260920-014', p: 'Ritu Jain', t: 'Dr. Ananya Rao', service: 'Rehab Session', amount: 700, method: 'Cash', status: 'Paid', date: '2026-09-20T14:20:00.000Z' },
    { inv: 'PAY-20260920-015', p: 'Manoj Tiwari', t: 'Dr. Karan Singh', service: 'Sports Rehab', amount: 1100, method: 'Cash', status: 'Paid', date: '2026-09-20T16:00:00.000Z' },
    { inv: 'PAY-20260919-016', p: 'Swati Deshmukh', t: 'Dr. Priya Mehta', service: 'Spine Care', amount: 1000, method: 'Cash', status: 'Paid', date: '2026-09-19T09:15:00.000Z' },
    { inv: 'PAY-20260919-017', p: 'Rahul Sharma', t: 'Dr. Amit Verma', service: 'Follow-up Session', amount: 800, method: 'Cash', status: 'Paid', date: '2026-09-19T11:30:00.000Z' },
    { inv: 'PAY-20260918-018', p: 'Ananya Gupta', t: 'Dr. Priya Mehta', service: 'Therapy Session', amount: 1500, method: 'Cash', status: 'Paid', date: '2026-09-18T13:00:00.000Z' },
    { inv: 'PAY-20260918-019', p: 'Aman Singh', t: 'Dr. Neha Kapoor', service: 'Consultation', amount: 1000, method: 'Cash', status: 'Paid', date: '2026-09-18T15:45:00.000Z' },
    { inv: 'PAY-20260917-020', p: 'Neha Verma', t: 'Dr. Amit Verma', service: 'Physical Therapy', amount: 1200, method: 'Cash', status: 'Paid', date: '2026-09-17T10:15:00.000Z' },
    { inv: 'PAY-20260917-021', p: 'Sneh Kapoor', t: 'Dr. Sneha Iyer', service: 'Therapy Follow-up', amount: 900, method: 'Cash', status: 'Paid', date: '2026-09-17T12:00:00.000Z' },
    { inv: 'PAY-20260916-022', p: 'Rohit Singh', t: 'Dr. Rohit Malhotra', service: 'Speech Therapy', amount: 1200, method: 'Cash', status: 'Paid', date: '2026-09-16T14:30:00.000Z' },

    // Records 23-44: 22 Online Payments (total 28 Online: 27 Paid + 1 Online Refunded = 28 Online)
    { inv: 'PAY-20260916-023', p: 'Pooja Patel', t: 'Dr. Priya Mehta', service: 'Shoulder Rehab', amount: 1000, method: 'Online', status: 'Paid', date: '2026-09-16T16:15:00.000Z', txn: 'pay_1Hh789K223' },
    { inv: 'PAY-20260915-024', p: 'Vivek Joshi', t: 'Dr. Neha Kapoor', service: 'Consultation', amount: 1000, method: 'Online', status: 'Paid', date: '2026-09-15T09:45:00.000Z', txn: 'pay_1Hh789K224' },
    { inv: 'PAY-20260915-025', p: 'Kavya Reddy', t: 'Dr. Ananya Rao', service: 'Rehab Session', amount: 700, method: 'Online', status: 'Paid', date: '2026-09-15T11:20:00.000Z', txn: 'pay_1Hh789K225' },
    { inv: 'PAY-20260914-026', p: 'Arjun Mehta', t: 'Dr. Priya Mehta', service: 'Initial Consultation', amount: 1000, method: 'Online', status: 'Paid', date: '2026-09-14T13:30:00.000Z', txn: 'pay_1Hh789K226' },
    { inv: 'PAY-20260914-027', p: 'Meera Iyer', t: 'Dr. Amit Verma', service: 'Therapy Session', amount: 1500, method: 'Online', status: 'Paid', date: '2026-09-14T15:10:00.000Z', txn: 'pay_1Hh789K227' },
    { inv: 'PAY-20260913-028', p: 'Deepak Kumar', t: 'Dr. Neha Kapoor', service: 'Mental Health Check', amount: 1000, method: 'Online', status: 'Paid', date: '2026-09-13T10:00:00.000Z', txn: 'pay_1Hh789K228' },
    { inv: 'PAY-20260913-029', p: 'Sunita Rao', t: 'Dr. Priya Mehta', service: 'Physical Therapy', amount: 1500, method: 'Online', status: 'Paid', date: '2026-09-13T11:40:00.000Z', txn: 'pay_1Hh789K229' },
    { inv: 'PAY-20260912-030', p: 'Ritu Jain', t: 'Dr. Rohit Malhotra', service: 'Speech Therapy', amount: 1200, method: 'Online', status: 'Paid', date: '2026-09-12T14:15:00.000Z', txn: 'pay_1Hh789K230' },
    { inv: 'PAY-20260912-031', p: 'Manoj Tiwari', t: 'Dr. Sneha Iyer', service: 'Pediatric Care', amount: 900, method: 'Online', status: 'Paid', date: '2026-09-12T16:00:00.000Z', txn: 'pay_1Hh789K231' },
    { inv: 'PAY-20260911-032', p: 'Swati Deshmukh', t: 'Dr. Karan Singh', service: 'Manual Therapy', amount: 1100, method: 'Online', status: 'Paid', date: '2026-09-11T09:30:00.000Z', txn: 'pay_1Hh789K232' },
    { inv: 'PAY-20260911-033', p: 'Rahul Sharma', t: 'Dr. Priya Mehta', service: 'Follow-up Session', amount: 800, method: 'Online', status: 'Paid', date: '2026-09-11T11:15:00.000Z', txn: 'pay_1Hh789K233' },
    { inv: 'PAY-20260910-034', p: 'Ananya Gupta', t: 'Dr. Amit Verma', service: 'Follow-up Session', amount: 800, method: 'Online', status: 'Paid', date: '2026-09-10T13:00:00.000Z', txn: 'pay_1Hh789K234' },
    { inv: 'PAY-20260910-035', p: 'Aman Singh', t: 'Dr. Priya Mehta', service: 'Therapy Session', amount: 1500, method: 'Online', status: 'Paid', date: '2026-09-10T15:20:00.000Z', txn: 'pay_1Hh789K235' },
    { inv: 'PAY-20260909-036', p: 'Neha Verma', t: 'Dr. Neha Kapoor', service: 'Consultation', amount: 1000, method: 'Online', status: 'Paid', date: '2026-09-09T10:00:00.000Z', txn: 'pay_1Hh789K236' },
    { inv: 'PAY-20260909-037', p: 'Sneh Kapoor', t: 'Dr. Amit Verma', service: 'Follow-up Session', amount: 800, method: 'Online', status: 'Paid', date: '2026-09-09T12:00:00.000Z', txn: 'pay_1Hh789K237' },
    { inv: 'PAY-20260908-038', p: 'Rohit Singh', t: 'Dr. Priya Mehta', service: 'Therapy Session', amount: 1500, method: 'Online', status: 'Paid', date: '2026-09-08T14:15:00.000Z', txn: 'pay_1Hh789K238' },
    { inv: 'PAY-20260908-039', p: 'Pooja Patel', t: 'Dr. Ananya Rao', service: 'Rehabilitation', amount: 700, method: 'Online', status: 'Paid', date: '2026-09-08T16:30:00.000Z', txn: 'pay_1Hh789K239' },
    { inv: 'PAY-20260907-040', p: 'Vivek Joshi', t: 'Dr. Priya Mehta', service: 'Initial Consultation', amount: 1000, method: 'Online', status: 'Paid', date: '2026-09-07T09:30:00.000Z', txn: 'pay_1Hh789K240' },
    { inv: 'PAY-20260907-041', p: 'Kavya Reddy', t: 'Dr. Sneha Iyer', service: 'Evaluation', amount: 900, method: 'Online', status: 'Paid', date: '2026-09-07T11:45:00.000Z', txn: 'pay_1Hh789K241' },
    { inv: 'PAY-20260906-042', p: 'Arjun Mehta', t: 'Dr. Rohit Malhotra', service: 'Speech Assessment', amount: 1200, method: 'Online', status: 'Paid', date: '2026-09-06T14:00:00.000Z', txn: 'pay_1Hh789K242' }
  ];

  // Adjust payments so sum is exactly ₹52,800
  let currentSum = rawPayments.reduce((acc, p) => acc + p.amount, 0);
  const diff = 52800 - currentSum;
  if (diff !== 0) {
    rawPayments[0].amount += diff; // adjust first payment to match exactly ₹52,800
  }

  for (const pay of rawPayments) {
    const p = patientMap[pay.p];
    const t = therapistMap[pay.t];
    if (!p) continue;

    // Create an associated appointment doc if not existing
    const apptDate = new Date(pay.date);
    const appt = await Appointment.create({
      clinic: clinic._id,
      branch: branch._id,
      patient: p._id,
      therapist: t ? t._id : undefined,
      service: pay.service,
      date: apptDate,
      startTime: '10:00 AM',
      appointmentFee: pay.amount,
      status: pay.status === 'Paid' ? 'Paid' : 'Cancelled',
      paymentStatus: pay.status === 'Paid' ? 'Paid' : 'Refunded',
      paymentMethod: pay.method.toLowerCase()
    });

    await Payment.create({
      clinic: clinic._id,
      branch: branch._id,
      patient: p._id,
      appointment: appt._id,
      amount: pay.amount,
      status: pay.status,
      method: pay.method,
      paymentId: pay.inv,
      invoiceNumber: pay.inv,
      transactionId: pay.txn || '',
      date: new Date(pay.date),
      recordedBy: 'Receptionist',
      refundReason: pay.refundReason || '',
      refundAmount: pay.refundAmount || 0,
      refundedAt: pay.refundedAt ? new Date(pay.refundedAt) : null,
      description: `${pay.method} payment for ${pay.service}`
    });
  }

  const onlineCount = rawPayments.filter(p => p.method === 'Online').length;
  const cashCount = rawPayments.filter(p => p.method === 'Cash').length;
  const refundCount = rawPayments.filter(p => p.status === 'Refunded').length;
  const totalAmount = rawPayments.reduce((acc, p) => acc + p.amount, 0);
  console.log(`Seeded ${rawPayments.length} payments: Total ₹${totalAmount}, Online: ${onlineCount}, Cash: ${cashCount}, Refunds: ${refundCount}`);

  // 7. Seed Exact 18 Follow-ups matching receptionist_follow-up_section.png
  // Target: Total = 18 | Completed = 10 (56%) | Pending = 6 (33%) | Overdue = 2 (11%)
  await FollowUp.deleteMany({ clinic: clinic._id });

  const rawFollowUps = [
    // 1-10 matching table in mock
    { id: 'FU-20260827-001', p: 'Rahul Sharma', t: 'Dr. Priya Mehta', lastDate: '2026-08-20T10:00:00.000Z', fuDate: '2026-08-27T10:00:00.000Z', type: 'Therapy', status: 'Completed', notes: 'Patient showed steady progress with range of motion exercises.' },
    { id: 'FU-20260829-002', p: 'Ananya Gupta', t: 'Dr. Amit Verma', lastDate: '2026-08-22T11:00:00.000Z', fuDate: '2026-08-29T11:00:00.000Z', type: 'Consultation', status: 'Pending', notes: 'Check progress and discuss next steps. Patient reported mild improvement.' },
    { id: 'FU-20260825-003', p: 'Aman Singh', t: 'Dr. Priya Mehta', lastDate: '2026-08-18T15:00:00.000Z', fuDate: '2026-08-25T15:00:00.000Z', type: 'Therapy', status: 'Overdue', notes: 'Post-op knee exercise follow-up. Patient missed scheduled session.' },
    { id: 'FU-20260828-004', p: 'Neha Verma', t: 'Dr. Neha Kapoor', lastDate: '2026-08-21T14:00:00.000Z', fuDate: '2026-08-28T14:00:00.000Z', type: 'Assessment', status: 'Pending', notes: 'Cognitive behavioral therapy assessment.' },
    { id: 'FU-20260826-005', p: 'Sneh Kapoor', t: 'Dr. Amit Verma', lastDate: '2026-08-19T09:30:00.000Z', fuDate: '2026-08-26T09:30:00.000Z', type: 'Therapy', status: 'Completed', notes: 'Cervical spine rehabilitation follow-up completed.' },
    { id: 'FU-20260823-006', p: 'Rohit Singh', t: 'Dr. Priya Mehta', lastDate: '2026-08-16T12:00:00.000Z', fuDate: '2026-08-23T12:00:00.000Z', type: 'Consultation', status: 'Overdue', notes: 'Shoulder impingement check. Receptionist attempted reminder call.' },
    { id: 'FU-20260829-007', p: 'Pooja Patel', t: 'Dr. Neha Kapoor', lastDate: '2026-08-22T16:00:00.000Z', fuDate: '2026-08-29T16:00:00.000Z', type: 'Therapy', status: 'Pending', notes: 'Stress management therapy review.' },
    { id: 'FU-20260828-008', p: 'Vivek Joshi', t: 'Dr. Amit Verma', lastDate: '2026-08-21T10:30:00.000Z', fuDate: '2026-08-28T10:30:00.000Z', type: 'Follow-up Call', status: 'Pending', notes: 'Follow-up phone inquiry regarding ergonomics setup.' },
    { id: 'FU-20260824-009', p: 'Kavya Reddy', t: 'Dr. Neha Kapoor', lastDate: '2026-08-17T13:00:00.000Z', fuDate: '2026-08-24T13:00:00.000Z', type: 'Therapy', status: 'Completed', notes: 'Mindfulness therapy completed successfully.' },
    { id: 'FU-20260822-010', p: 'Arjun Mehta', t: 'Dr. Priya Mehta', lastDate: '2026-08-15T11:00:00.000Z', fuDate: '2026-08-22T11:00:00.000Z', type: 'Consultation', status: 'Completed', notes: 'Lumbar spine recovery session completed.' },

    // 11-18:
    { id: 'FU-20260830-011', p: 'Meera Iyer', t: 'Dr. Amit Verma', lastDate: '2026-08-23T14:00:00.000Z', fuDate: '2026-08-30T14:00:00.000Z', type: 'Therapy', status: 'Completed', notes: 'Hand and wrist therapy progress verified.' },
    { id: 'FU-20260831-012', p: 'Deepak Kumar', t: 'Dr. Sneha Iyer', lastDate: '2026-08-24T10:00:00.000Z', fuDate: '2026-08-31T10:00:00.000Z', type: 'Assessment', status: 'Pending', notes: 'Motor skills pediatric assessment.' },
    { id: 'FU-20260827-013', p: 'Sunita Rao', t: 'Dr. Rohit Malhotra', lastDate: '2026-08-20T16:00:00.000Z', fuDate: '2026-08-27T16:00:00.000Z', type: 'Consultation', status: 'Completed', notes: 'Vocal cord therapy follow-up concluded.' },
    { id: 'FU-20260829-014', p: 'Ritu Jain', t: 'Dr. Ananya Rao', lastDate: '2026-08-22T13:30:00.000Z', fuDate: '2026-08-29T13:30:00.000Z', type: 'Follow-up Call', status: 'Pending', notes: 'Rehabilitation assistance phone follow-up.' },
    { id: 'FU-20260825-015', p: 'Manoj Tiwari', t: 'Dr. Karan Singh', lastDate: '2026-08-18T11:30:00.000Z', fuDate: '2026-08-25T11:30:00.000Z', type: 'Therapy', status: 'Completed', notes: 'Ankle sprain rehabilitation finished.' },
    { id: 'FU-20260826-016', p: 'Swati Deshmukh', t: 'Dr. Priya Mehta', lastDate: '2026-08-19T15:30:00.000Z', fuDate: '2026-08-26T15:30:00.000Z', type: 'Consultation', status: 'Completed', notes: 'Gait training evaluation completed.' },
    { id: 'FU-20260821-017', p: 'Rahul Sharma', t: 'Dr. Neha Kapoor', lastDate: '2026-08-14T09:00:00.000Z', fuDate: '2026-08-21T09:00:00.000Z', type: 'Assessment', status: 'Completed', notes: 'Initial intake psychological evaluation completed.' },
    { id: 'FU-20260823-018', p: 'Ananya Gupta', t: 'Dr. Amit Verma', lastDate: '2026-08-16T10:30:00.000Z', fuDate: '2026-08-23T10:30:00.000Z', type: 'Therapy', status: 'Completed', notes: 'Wrist brace compliance check concluded.' }
  ];

  for (const fu of rawFollowUps) {
    const p = patientMap[fu.p];
    const t = therapistMap[fu.t];
    if (!p || !t) continue;

    await FollowUp.create({
      clinic: clinic._id,
      branch: branch._id,
      followUpId: fu.id,
      patient: p._id,
      therapist: t._id,
      lastSessionDate: new Date(fu.lastDate),
      lastSessionTitle: `${fu.type} Session with ${t.name}`,
      followUpDate: new Date(fu.fuDate),
      type: fu.type,
      status: fu.status,
      notes: fu.notes,
      activityLog: [
        {
          action: 'Follow-up created',
          date: new Date(fu.lastDate),
          performedBy: 'Receptionist',
          details: `Created follow-up for ${fu.type}`
        },
        ...(fu.status === 'Completed' ? [{
          action: 'Follow-up marked as Completed',
          date: new Date(fu.fuDate),
          performedBy: 'Receptionist',
          details: 'Patient attended session'
        }] : []),
        ...(fu.status === 'Overdue' ? [{
          action: 'Reminder Call Attempted',
          date: new Date(fu.fuDate),
          performedBy: 'Receptionist',
          details: 'Call unanswered. Follow-up status shifted to Overdue.'
        }] : [])
      ]
    });
  }

  const completedCount = rawFollowUps.filter(f => f.status === 'Completed').length;
  const pendingCount = rawFollowUps.filter(f => f.status === 'Pending').length;
  const overdueCount = rawFollowUps.filter(f => f.status === 'Overdue').length;
  console.log(`Seeded ${rawFollowUps.length} follow-ups: Completed: ${completedCount}, Pending: ${pendingCount}, Overdue: ${overdueCount}`);

  await mongoose.connection.close();
  console.log('Finished comprehensive demo data seed successfully!');
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
