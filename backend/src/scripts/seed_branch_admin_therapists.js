const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const Clinic = require('../models/Clinic');
const ClinicBranch = require('../models/Branch');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

async function seedBranchAdminTherapists() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas for Branch Admin seeding');

    // 1. Find or verify APEX01 Clinic
    let clinic = await Clinic.findOne({ code: 'APEX01' });
    if (!clinic) clinic = await Clinic.findOne();
    if (!clinic) {
      console.error('No clinic found');
      process.exit(1);
    }

    // 2. Find or create Varanasi Branch (as shown in branch_admin_therapist_page.png)
    let branch = await ClinicBranch.findOne({ clinic: clinic._id, name: 'Varanasi Branch' });
    if (!branch) {
      // Check if there is an existing branch to update or create new
      let existingBranch = await ClinicBranch.findOne({ clinic: clinic._id });
      if (existingBranch) {
        existingBranch.name = 'Varanasi Branch';
        existingBranch.address = 'Varanasi, Uttar Pradesh';
        await existingBranch.save();
        branch = existingBranch;
      } else {
        branch = await ClinicBranch.create({
          clinic: clinic._id,
          name: 'Varanasi Branch',
          address: 'Varanasi, Uttar Pradesh'
        });
      }
    }
    console.log(`Branch configured: ${branch.name} (${branch._id})`);

    // 3. Ensure Branch Admin user exists and is tied to this branch
    let branchAdmin = await User.findOne({ email: 'rahul@apex.com' });
    if (branchAdmin) {
      branchAdmin.branch = branch._id;
      branchAdmin.clinic = clinic._id;
      branchAdmin.role = 'BRANCH_ADMIN';
      await branchAdmin.save();
    } else {
      branchAdmin = await User.create({
        name: 'Rahul Sharma',
        email: 'rahul@apex.com',
        password: 'admin123',
        role: 'BRANCH_ADMIN',
        clinic: clinic._id,
        branch: branch._id,
        status: 'Active'
      });
    }
    console.log(`Branch Admin configured: ${branchAdmin.email} (${branchAdmin._id})`);

    // 4. Also find or create patients for appointments
    let samplePatient = await Patient.findOne({ clinic: clinic._id });
    if (!samplePatient) {
      samplePatient = await Patient.create({
        clinic: clinic._id,
        primaryBranch: branch._id,
        name: 'Rahul Sharma',
        email: 'patient.rahul@example.com',
        password: 'patient123',
        phone: '+91 98111 22233',
        gender: 'Male',
        age: 32
      });
    }

    // 5. The 12 Therapists from branch_admin_therapist_page.png and subpages
    const therapistsList = [
      {
        name: 'Dr. Amit Verma',
        email: 'amit.verma@carestack.com',
        phone: '+91 87654 32109',
        title: 'Dr.',
        gender: 'Male',
        designation: 'Occupational Therapist',
        specialization: 'Neurological',
        qualification: 'BOT, MOT (Neuro)',
        experience: '6 Years',
        appointmentFee: 900,
        sessionDuration: 45,
        workingHours: '10:00 AM – 6:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Specializes in neurological rehabilitation and occupational therapy for stroke and neuro-trauma recovery.'
      },
      {
        name: 'Dr. Ananya Rao',
        email: 'ananya.rao@carestack.com',
        phone: '+91 32109 87654',
        title: 'Dr.',
        gender: 'Female',
        designation: 'Speech Therapist',
        specialization: 'Speech Therapy',
        qualification: 'BASLP, MASLP',
        experience: '4 Years',
        appointmentFee: 800,
        sessionDuration: 45,
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Fri',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Passionate speech-language pathologist dedicated to communicative independence and cognitive rehabilitation.'
      },
      {
        name: 'Dr. Karan Singh',
        email: 'karan.singh@carestack.com',
        phone: '+91 43210 98765',
        title: 'Dr.',
        gender: 'Male',
        designation: 'Physiotherapist',
        specialization: 'Orthopedic',
        qualification: 'BPT, MPT (Ortho)',
        experience: '7 Years',
        appointmentFee: 1000,
        sessionDuration: 60,
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Senior orthopedic specialist focusing on spine rehabilitation and joint mobilizations.'
      },
      {
        name: 'Dr. Neha Kapoor',
        email: 'neha.kapoor@carestack.com',
        phone: '+91 76543 21098',
        title: 'Dr.',
        gender: 'Female',
        designation: 'Clinical Psychologist',
        specialization: 'Mental Health',
        qualification: 'M.Phil Clinical Psychology',
        experience: '5 Years',
        appointmentFee: 1200,
        sessionDuration: 60,
        workingHours: '10:00 AM – 6:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'On Leave',
        profilePic: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Clinical psychologist specialized in pain psychology, stress management, and trauma counseling.',
        leaves: [{
          startDate: new Date('2026-09-08'),
          endDate: new Date('2026-09-14'),
          reason: 'Personal Leave',
          leaveType: 'Personal',
          status: 'On Leave'
        }]
      },
      {
        name: 'Dr. Priya Mehta',
        email: 'priya.mehta@carestack.com',
        phone: '+91 98765 43210',
        title: 'Dr.',
        gender: 'Female',
        designation: 'Physiotherapist',
        specialization: 'Orthopedic',
        qualification: 'MPT (Orthopedic), BPT',
        experience: '5 Years',
        appointmentFee: 1000,
        sessionDuration: 60,
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1594824813501-483017f8b9e6?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Specializes in orthopedic rehabilitation, sports injuries and post-surgical recovery. Focused on patient-centric care and functional movement therapy.',
        languages: ['English', 'Hindi'],
        joiningDate: new Date('2024-01-15'),
        servicesOffered: [
          { name: 'Physiotherapy Session', duration: 60, fee: 1000, status: 'Active' },
          { name: 'Post-Surgical Rehab', duration: 60, fee: 1000, status: 'Active' },
          { name: 'Sports Injury Rehab', duration: 45, fee: 900, status: 'Active' },
          { name: 'Mobility Training', duration: 45, fee: 800, status: 'Active' }
        ],
        weeklySchedule: [
          { day: 'Monday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
          { day: 'Tuesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
          { day: 'Wednesday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
          { day: 'Thursday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
          { day: 'Friday', startTime: '9:00 AM', endTime: '5:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '1:00 PM', breakEnd: '2:00 PM', isWorking: true },
          { day: 'Saturday', startTime: '9:00 AM', endTime: '1:00 PM', breakTime: '-', breakStart: '', breakEnd: '', isWorking: true },
          { day: 'Sunday', startTime: '-', endTime: '-', breakTime: '-', breakStart: '', breakEnd: '', isWorking: false }
        ],
        leaves: [
          { startDate: new Date('2026-10-10'), endDate: new Date('2026-10-12'), reason: 'Personal', leaveType: 'Personal', status: 'On Leave' },
          { startDate: new Date('2026-11-05'), endDate: new Date('2026-11-07'), reason: 'Conference', leaveType: 'Conference', status: 'Pending' },
          { startDate: new Date('2026-12-24'), endDate: new Date('2026-12-26'), reason: 'Holiday', leaveType: 'Holiday', status: 'Approved' }
        ],
        activityLogs: [
          { action: 'Updated session fee', performedBy: 'Branch Admin', details: '₹800 → ₹1,000', timestamp: new Date('2026-09-20T10:32:00Z') },
          { action: 'Updated working hours', performedBy: 'Branch Admin', details: 'Changed Friday hours', timestamp: new Date('2026-09-18T16:15:00Z') },
          { action: 'Added new service', performedBy: 'Branch Admin', details: 'Sports Injury Rehab', timestamp: new Date('2026-09-10T11:20:00Z') },
          { action: 'Marked on leave', performedBy: 'Branch Admin', details: 'Oct 10 – Oct 12, 2026', timestamp: new Date('2026-08-28T09:12:00Z') },
          { action: 'Created therapist account', performedBy: 'Branch Admin', details: 'Dr. Priya Mehta account created', timestamp: new Date('2026-08-15T14:40:00Z') }
        ]
      },
      {
        name: 'Dr. Rohit Malhotra',
        email: 'rohit.malhotra@carestack.com',
        phone: '+91 65432 10987',
        title: 'Dr.',
        gender: 'Male',
        designation: 'Speech Therapist',
        specialization: 'Pediatrics',
        qualification: 'BASLP',
        experience: '4 Years',
        appointmentFee: 900,
        sessionDuration: 45,
        workingHours: '10:00 AM – 6:00 PM',
        workingDays: 'Mon – Fri',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Pediatric speech therapist focusing on childhood articulation and developmental milestone therapies.'
      },
      {
        name: 'Dr. Sneha Iyer',
        email: 'sneha.iyer@carestack.com',
        phone: '+91 54321 09876',
        title: 'Dr.',
        gender: 'Female',
        designation: 'Occupational Therapist',
        specialization: 'Rehabilitation',
        qualification: 'BOT',
        experience: '3 Years',
        appointmentFee: 800,
        sessionDuration: 45,
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Functional restoration specialist providing ergonomics and activities of daily living training.'
      },
      {
        name: 'Dr. Vikram Patel',
        email: 'vikram.patel@carestack.com',
        phone: '+91 21098 76543',
        title: 'Dr.',
        gender: 'Male',
        designation: 'Physiotherapist',
        specialization: 'Sports Therapy',
        qualification: 'BPT',
        experience: '6 Years',
        appointmentFee: 1100,
        sessionDuration: 60,
        workingHours: '11:00 AM – 7:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'Inactive',
        profilePic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Sports physiotherapist focusing on athletic conditioning and endurance rehab.'
      },
      {
        name: 'Dr. Pooja Desai',
        email: 'pooja.desai@carestack.com',
        phone: '+91 32145 67890',
        title: 'Dr.',
        gender: 'Female',
        designation: 'Therapy Assistant',
        specialization: 'Pediatric',
        qualification: 'Diploma in Physical Therapy',
        experience: '2 Years',
        appointmentFee: 700,
        sessionDuration: 45,
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Fri',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Assisting senior therapists with pediatric posture training and sensory integration.'
      },
      {
        name: 'Dr. Arjun Mehta',
        email: 'arjun.mehta@carestack.com',
        phone: '+91 43256 78901',
        title: 'Dr.',
        gender: 'Male',
        designation: 'Physiotherapist',
        specialization: 'Orthopedic',
        qualification: 'BPT, MPT',
        experience: '8 Years',
        appointmentFee: 1000,
        sessionDuration: 60,
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Orthopedic rehab specialist experienced in geriatric balance training and joint replacement rehab.'
      },
      {
        name: 'Dr. Shreya Sharma',
        email: 'shreya.sharma@carestack.com',
        phone: '+91 54367 89012',
        title: 'Dr.',
        gender: 'Female',
        designation: 'Manual Therapist',
        specialization: 'Sports Therapy',
        qualification: 'BPT, COMT',
        experience: '5 Years',
        appointmentFee: 1000,
        sessionDuration: 45,
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Fri',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Certified orthopedic manual therapist using Mulligan and Maitland techniques.'
      },
      {
        name: 'Dr. Rajesh Kumar',
        email: 'rajesh.kumar@carestack.com',
        phone: '+91 65478 90123',
        title: 'Dr.',
        gender: 'Male',
        designation: 'Neuro Physiotherapist',
        specialization: 'Neurological',
        qualification: 'MPT (Neurology)',
        experience: '9 Years',
        appointmentFee: 1100,
        sessionDuration: 60,
        workingHours: '10:00 AM – 6:00 PM',
        workingDays: 'Mon – Sat',
        therapistStatus: 'Active',
        profilePic: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
        aboutMe: 'Experienced in motor relearning programmes, balance re-education, and vestibular rehabilitation.'
      }
    ];

    for (const tData of therapistsList) {
      let tUser = await User.findOne({ email: tData.email });
      if (tUser) {
        Object.assign(tUser, tData);
        tUser.clinic = clinic._id;
        tUser.branch = branch._id;
        tUser.role = 'THERAPIST';
        await tUser.save();
      } else {
        await User.create({
          ...tData,
          password: 'therapist123',
          role: 'THERAPIST',
          clinic: clinic._id,
          branch: branch._id,
          status: 'Active'
        });
      }
    }

    console.log(`Seeded ${therapistsList.length} therapists for ${branch.name}`);

    // 6. Create sample appointments for Dr. Priya Mehta (matching subpages Appointments tab)
    const priya = await User.findOne({ email: 'priya.mehta@carestack.com' });
    if (priya && samplePatient) {
      // Clear previous appointments for today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const apptSamples = [
        { time: '09:00 AM', startTime: '09:00', endTime: '10:00', patientName: 'Rahul Sharma', service: 'Physiotherapy', type: 'Follow-up', status: 'Completed' },
        { time: '10:30 AM', startTime: '10:30', endTime: '11:30', patientName: 'Ananya Gupta', service: 'Consultation', type: 'Initial', status: 'Scheduled' },
        { time: '12:00 PM', startTime: '12:00', endTime: '01:00', patientName: 'Aman Singh', service: 'Therapy Session', type: 'Follow-up', status: 'Checked In' },
        { time: '02:00 PM', startTime: '14:00', endTime: '15:00', patientName: 'Sneha Kapoor', service: 'Physiotherapy', type: 'Follow-up', status: 'Scheduled' },
        { time: '04:00 PM', startTime: '16:00', endTime: '17:00', patientName: 'Vivek Joshi', service: 'Assessment', type: 'Initial', status: 'Scheduled' }
      ];

      for (const item of apptSamples) {
        let p = await Patient.findOne({ name: item.patientName, clinic: clinic._id });
        if (!p) {
          p = await Patient.create({
            clinic: clinic._id,
            primaryBranch: branch._id,
            name: item.patientName,
            phone: '+91 98000 11223',
            email: `${item.patientName.toLowerCase().replace(' ', '.')}@example.com`,
            password: 'patient123',
            gender: 'Female',
            age: 29
          });
        }

        const existingAppt = await Appointment.findOne({
          therapist: priya._id,
          startTime: item.startTime,
          date: { $gte: today, $lt: tomorrow }
        });

        if (!existingAppt) {
          await Appointment.create({
            clinic: clinic._id,
            branch: branch._id,
            patient: p._id,
            therapist: priya._id,
            date: today,
            startTime: item.startTime,
            endTime: item.endTime,
            duration: 60,
            service: item.service,
            notes: `${item.type} session`,
            appointmentFee: 1000,
            status: item.status,
            paymentStatus: item.status === 'Completed' ? 'Paid' : 'Unpaid'
          });
        }
      }
      console.log('Seeded sample appointments for Dr. Priya Mehta');
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seedBranchAdminTherapists();
