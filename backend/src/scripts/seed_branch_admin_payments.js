const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const Payment = require('../models/Payment');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Service = require('../models/Service');
const Branch = require('../models/Branch');

async function seedBranchAdminPayments() {
  try {
    console.log('Connecting to MongoDB...');
    const mongoUri = process.env.MONGO_URI || 'mongodb+srv://carestack-user:carestack123@cluster0.mongodb.net/carestack?retryWrites=true&w=majority';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB.');

    // 1. Locate Varanasi Branch
    const branch = await Branch.findOne({
      $or: [
        { name: /varanasi/i },
        { _id: '6a7c2714df7b1f6b6c3bf631' }
      ]
    });

    if (!branch) {
      console.error('Varanasi branch not found! Aborting.');
      process.exit(1);
    }
    const branchId = branch._id;
    const clinicId = branch.clinic;
    console.log(`Found branch: ${branch.name} (${branchId}), Clinic: ${clinicId}`);

    // 2. Fetch existing therapists, patients, and services for this branch
    const therapists = await User.find({ branch: branchId, role: 'THERAPIST' });
    const patients = await Patient.find({ primaryBranch: branchId });
    const services = await Service.find({ branch: branchId });

    console.log(`Available in branch: ${therapists.length} therapists, ${patients.length} patients, ${services.length} services`);

    const findTherapist = (namePart) => therapists.find(t => t.name.toLowerCase().includes(namePart.toLowerCase())) || therapists[0];
    const findPatient = (namePart) => patients.find(p => p.name.toLowerCase().includes(namePart.toLowerCase())) || patients[0];
    const findService = (namePart) => services.find(s => s.name.toLowerCase().includes(namePart.toLowerCase())) || services[0];

    // Ensure specific named patients have realistic details
    const rahulPatient = findPatient('Rahul');
    if (rahulPatient) {
      rahulPatient.patientId = 'PT-0012';
      rahulPatient.phone = '+91 98765 43210';
      rahulPatient.email = 'rahul@gmail.com';
      await rahulPatient.save();
    }

    const neerajPatient = findPatient('Neeraj');
    if (neerajPatient) {
      neerajPatient.patientId = 'PT-0021';
      await neerajPatient.save();
    }

    // 3. Clear existing payments for Varanasi branch
    await Payment.deleteMany({ branch: branchId });
    console.log('Cleared existing payments for Varanasi branch.');

    // 4. Create primary 7 payments matching reference screenshot exactly
    const primaryPayments = [
      {
        invoiceNumber: 'INV-20260925-001',
        paymentId: 'PAY001',
        date: new Date('2026-09-25T10:15:00'),
        patientName: 'Rahul Sharma',
        serviceName: 'Physiotherapy Session',
        therapistName: 'Dr. Priya Mehta',
        amount: 1000,
        subtotal: 952.38,
        taxAmount: 47.62,
        taxRate: '5% GST',
        method: 'Online (UPI)',
        status: 'Completed',
        transactionId: 'UPI987654321',
        duration: 60,
        notes: 'Payment received via UPI. Patient attended session.',
        recordedBy: 'Ananya Gupta (Receptionist)',
        appointmentNumber: 'AP-2026-001'
      },
      {
        invoiceNumber: 'INV-20260925-002',
        paymentId: 'PAY002',
        date: new Date('2026-09-25T11:30:00'),
        patientName: 'Ananya Gupta',
        serviceName: 'Follow-up Session',
        therapistName: 'Dr. Amit Verma',
        amount: 800,
        subtotal: 761.90,
        taxAmount: 38.10,
        taxRate: '5% GST',
        method: 'Cash',
        status: 'Completed',
        transactionId: '',
        duration: 30,
        notes: 'Cash payment collected at front desk upon check-in.',
        recordedBy: 'Ananya Gupta (Receptionist)',
        appointmentNumber: 'AP-2026-002'
      },
      {
        invoiceNumber: 'INV-20260924-003',
        paymentId: 'PAY003',
        date: new Date('2026-09-24T16:20:00'),
        patientName: 'Aman Singh',
        serviceName: 'Initial Consultation',
        therapistName: 'Dr. Neha Kapoor',
        amount: 700,
        subtotal: 666.67,
        taxAmount: 33.33,
        taxRate: '5% GST',
        method: 'Card',
        status: 'Completed',
        transactionId: 'CARD_789412',
        duration: 45,
        notes: 'POS card terminal transaction approved.',
        recordedBy: 'Ananya Gupta (Receptionist)',
        appointmentNumber: 'AP-2026-003'
      },
      {
        invoiceNumber: 'INV-20260924-004',
        paymentId: 'PAY004',
        date: new Date('2026-09-24T14:10:00'),
        patientName: 'Sneha Kapoor',
        serviceName: 'Sports Injury Rehab',
        therapistName: 'Dr. Karan Singh',
        amount: 1200,
        subtotal: 1142.86,
        taxAmount: 57.14,
        taxRate: '5% GST',
        method: 'Online (UPI)',
        status: 'Completed',
        transactionId: 'UPI147852369',
        duration: 60,
        notes: 'Pre-paid online via QR code at reception.',
        recordedBy: 'Ananya Gupta (Receptionist)',
        appointmentNumber: 'AP-2026-004'
      },
      {
        invoiceNumber: 'INV-20260923-005',
        paymentId: 'PAY005',
        date: new Date('2026-09-23T15:45:00'),
        patientName: 'Vivek Joshi',
        serviceName: 'Mobility Training',
        therapistName: 'Dr. Rohit Malhotra',
        amount: 800,
        subtotal: 761.90,
        taxAmount: 38.10,
        taxRate: '5% GST',
        method: 'Cash',
        status: 'Pending',
        transactionId: '',
        duration: 45,
        notes: 'Pending payment due after treatment session.',
        recordedBy: 'Ananya Gupta (Receptionist)',
        appointmentNumber: 'AP-2026-005'
      },
      {
        invoiceNumber: 'INV-20260923-006',
        paymentId: 'PAY006',
        date: new Date('2026-09-23T11:00:00'),
        patientName: 'Pooja Patel',
        serviceName: 'Post-Surgical Rehab',
        therapistName: 'Dr. Priya Mehta',
        amount: 1500,
        subtotal: 1428.57,
        taxAmount: 71.43,
        taxRate: '5% GST',
        method: 'Card',
        status: 'Completed',
        transactionId: 'CARD_984521',
        duration: 60,
        notes: 'Paid with Visa Credit Card.',
        recordedBy: 'Ananya Gupta (Receptionist)',
        appointmentNumber: 'AP-2026-006'
      },
      {
        invoiceNumber: 'INV-20260922-007',
        paymentId: 'PAY007',
        date: new Date('2026-09-22T13:15:00'),
        patientName: 'Neeraj Kumar',
        serviceName: 'Follow-up Session',
        therapistName: 'Dr. Sneha Iyer',
        amount: 800,
        subtotal: 761.90,
        taxAmount: 38.10,
        taxRate: '5% GST',
        method: 'Online (NetBanking)',
        status: 'Refunded',
        transactionId: 'NETB_556677',
        duration: 30,
        refundReason: 'Patient cancelled session',
        refundAmount: 800,
        refundNotes: 'Patient requested refund due to personal reasons.',
        refundedAt: new Date('2026-09-22T14:00:00'),
        notes: 'Online payment refunded after session cancellation.',
        recordedBy: 'Ananya Gupta (Receptionist)',
        appointmentNumber: 'AP-2026-007'
      }
    ];

    for (const p of primaryPayments) {
      const patient = findPatient(p.patientName);
      const therapist = findTherapist(p.therapistName);
      const service = findService(p.serviceName);

      // Create linked appointment if needed
      let appt = await Appointment.findOne({
        branch: branchId,
        patient: patient._id,
        service: p.serviceName
      });

      if (!appt) {
        appt = await Appointment.create({
          clinic: clinicId,
          branch: branchId,
          patient: patient._id,
          therapist: therapist._id,
          service: p.serviceName,
          date: p.date,
          time: '10:00 AM',
          duration: p.duration,
          appointmentFee: p.amount,
          status: p.status === 'Completed' ? 'Completed' : (p.status === 'Pending' ? 'Confirmed' : 'Cancelled'),
          paymentStatus: p.status === 'Completed' ? 'Paid' : (p.status === 'Pending' ? 'Unpaid' : 'Refunded'),
          paymentMethod: p.method.toLowerCase().includes('cash') ? 'cash' : (p.method.toLowerCase().includes('card') ? 'card' : 'online')
        });
      }

      await Payment.create({
        clinic: clinicId,
        branch: branchId,
        patient: patient._id,
        appointment: appt._id,
        therapist: therapist._id,
        service: service?._id,
        amount: p.amount,
        subtotal: p.subtotal,
        taxAmount: p.taxAmount,
        taxRate: p.taxRate,
        status: p.status,
        method: p.method,
        invoiceNumber: p.invoiceNumber,
        paymentId: p.paymentId,
        transactionId: p.transactionId,
        date: p.date,
        serviceNameSnapshot: p.serviceName,
        durationSnapshot: p.duration,
        therapistNameSnapshot: p.therapistName,
        patientNameSnapshot: p.patientName,
        notes: p.notes,
        recordedBy: p.recordedBy,
        refundReason: p.refundReason || '',
        refundAmount: p.refundAmount || 0,
        refundNotes: p.refundNotes || '',
        refundedAt: p.refundedAt || null,
        description: `${p.method} Payment for ${p.serviceName}`
      });
    }

    console.log('Created primary 7 payments successfully.');

    // 5. Generate remaining 41 payments to reach exact KPI figures:
    // Total payments = 48
    // Completed target = ₹1,98,000 (primary completed = ₹5,200, remaining = ₹1,92,800)
    // Pending target = ₹38,500 (primary pending = ₹800, remaining = ₹37,700)
    // Refunded target = ₹12,000 (primary refunded = ₹800, remaining = ₹11,200)
    // Total Revenue Collected = ₹2,48,500
    const servicesList = [
      'Physiotherapy Session',
      'Post-Surgical Rehab',
      'Sports Injury Rehab',
      'Initial Consultation',
      'Follow-up Session',
      'Neurological Rehabilitation',
      'Pediatric Physical Therapy',
      'Geriatric Care & Balance'
    ];

    const methods = [
      { name: 'Online (UPI)', weight: 0.45 },
      { name: 'Cash', weight: 0.25 },
      { name: 'Card', weight: 0.20 },
      { name: 'Online (NetBanking)', weight: 0.08 },
      { name: 'Wallet', weight: 0.02 }
    ];

    const pickMethod = (r) => {
      if (r < 0.45) return 'Online (UPI)';
      if (r < 0.70) return 'Cash';
      if (r < 0.90) return 'Card';
      if (r < 0.98) return 'Online (NetBanking)';
      return 'Wallet';
    };

    // 30 remaining Completed payments summing to ₹1,92,800 (~₹6,426 average)
    let completedRemaining = 192800;
    const completedItems = 30;
    for (let i = 1; i <= completedItems; i++) {
      const day = Math.min(30, Math.max(1, Math.floor(Math.random() * 25) + 1));
      const date = new Date(2026, 8, day, Math.floor(Math.random() * 8) + 9, Math.floor(Math.random() * 60));
      const sName = servicesList[i % servicesList.length];
      const pIndex = i % patients.length;
      const tIndex = i % therapists.length;
      const pt = patients[pIndex];
      const th = therapists[tIndex];
      const srv = findService(sName);

      let amt = 0;
      if (i === completedItems) {
        amt = completedRemaining;
      } else {
        const base = Math.floor(completedRemaining / (completedItems - i + 1));
        const variance = Math.floor((Math.random() - 0.5) * 4000);
        amt = Math.max(800, Math.min(12000, base + variance));
        completedRemaining -= amt;
      }

      const subtotal = Math.round((amt / 1.05) * 100) / 100;
      const taxAmount = Math.round((amt - subtotal) * 100) / 100;
      const m = pickMethod(Math.random());
      const invNum = `INV-202609${String(day).padStart(2, '0')}-${String(100 + i)}`;

      await Payment.create({
        clinic: clinicId,
        branch: branchId,
        patient: pt._id,
        therapist: th._id,
        service: srv?._id,
        amount: amt,
        subtotal,
        taxAmount,
        taxRate: '5% GST',
        status: 'Completed',
        method: m,
        invoiceNumber: invNum,
        paymentId: `PAY-${100 + i}`,
        transactionId: m === 'Cash' ? '' : `TXN${Date.now()}${i}`,
        date,
        serviceNameSnapshot: sName,
        durationSnapshot: srv?.duration || 60,
        therapistNameSnapshot: th.name,
        patientNameSnapshot: pt.name,
        notes: `Payment received via ${m}.`,
        recordedBy: 'Reception Desk',
        description: `${m} Payment for ${sName}`
      });
    }

    // 7 remaining Pending payments summing to ₹37,700 (~₹5,385 average)
    let pendingRemaining = 37700;
    const pendingItems = 7;
    for (let i = 1; i <= pendingItems; i++) {
      const day = Math.min(30, Math.max(1, Math.floor(Math.random() * 25) + 1));
      const date = new Date(2026, 8, day, Math.floor(Math.random() * 8) + 9, Math.floor(Math.random() * 60));
      const sName = servicesList[i % servicesList.length];
      const pt = patients[(i + 3) % patients.length];
      const th = therapists[(i + 2) % therapists.length];
      const srv = findService(sName);

      let amt = 0;
      if (i === pendingItems) {
        amt = pendingRemaining;
      } else {
        const base = Math.floor(pendingRemaining / (pendingItems - i + 1));
        const variance = Math.floor((Math.random() - 0.5) * 2000);
        amt = Math.max(1000, Math.min(8000, base + variance));
        pendingRemaining -= amt;
      }

      const subtotal = Math.round((amt / 1.05) * 100) / 100;
      const taxAmount = Math.round((amt - subtotal) * 100) / 100;
      const invNum = `INV-202609${String(day).padStart(2, '0')}-${String(200 + i)}`;

      await Payment.create({
        clinic: clinicId,
        branch: branchId,
        patient: pt._id,
        therapist: th._id,
        service: srv?._id,
        amount: amt,
        subtotal,
        taxAmount,
        taxRate: '5% GST',
        status: 'Pending',
        method: pickMethod(Math.random()),
        invoiceNumber: invNum,
        paymentId: `PAY-${200 + i}`,
        transactionId: '',
        date,
        serviceNameSnapshot: sName,
        durationSnapshot: srv?.duration || 60,
        therapistNameSnapshot: th.name,
        patientNameSnapshot: pt.name,
        notes: 'Payment scheduled upon appointment check-in.',
        recordedBy: 'Front Desk',
        description: `Pending Payment for ${sName}`
      });
    }

    // 4 remaining Refunded payments summing to ₹11,200 (~₹2,800 average)
    let refundedRemaining = 11200;
    const refundItems = 4;
    for (let i = 1; i <= refundItems; i++) {
      const day = Math.min(30, Math.max(1, Math.floor(Math.random() * 25) + 1));
      const date = new Date(2026, 8, day, Math.floor(Math.random() * 8) + 9, Math.floor(Math.random() * 60));
      const sName = servicesList[i % servicesList.length];
      const pt = patients[(i + 5) % patients.length];
      const th = therapists[(i + 1) % therapists.length];
      const srv = findService(sName);

      let amt = 0;
      if (i === refundItems) {
        amt = refundedRemaining;
      } else {
        const base = Math.floor(refundedRemaining / (refundItems - i + 1));
        const variance = Math.floor((Math.random() - 0.5) * 1000);
        amt = Math.max(1500, Math.min(4500, base + variance));
        refundedRemaining -= amt;
      }

      const subtotal = Math.round((amt / 1.05) * 100) / 100;
      const taxAmount = Math.round((amt - subtotal) * 100) / 100;
      const invNum = `INV-202609${String(day).padStart(2, '0')}-${String(300 + i)}`;

      await Payment.create({
        clinic: clinicId,
        branch: branchId,
        patient: pt._id,
        therapist: th._id,
        service: srv?._id,
        amount: amt,
        subtotal,
        taxAmount,
        taxRate: '5% GST',
        status: 'Refunded',
        method: pickMethod(Math.random()),
        invoiceNumber: invNum,
        paymentId: `PAY-${300 + i}`,
        transactionId: `REF_${Date.now()}${i}`,
        date,
        serviceNameSnapshot: sName,
        durationSnapshot: srv?.duration || 60,
        therapistNameSnapshot: th.name,
        patientNameSnapshot: pt.name,
        refundReason: i % 2 === 0 ? 'Patient cancelled session' : 'Doctor unavailable',
        refundAmount: amt,
        refundNotes: 'Approved refund transferred back to original payment method.',
        refundedAt: new Date(date.getTime() + 3600000),
        notes: 'Session cancelled and refunded.',
        recordedBy: 'Branch Admin',
        description: `Refunded Payment for ${sName}`
      });
    }

    const totalCount = await Payment.countDocuments({ branch: branchId });
    console.log(`SEEDING COMPLETE! Total payments in branch: ${totalCount}`);
    process.exit(0);
  } catch (err) {
    console.error('Error seeding payments:', err);
    process.exit(1);
  }
}

seedBranchAdminPayments();
