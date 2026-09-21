const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const Clinic = require('../models/Clinic');
const ClinicBranch = require('../models/Branch');
const User = require('../models/User');
const Receptionist = require('../models/Receptionist');

async function seedBranchAdminReceptionists() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas for Receptionist seeding');

    // 1. Find or verify APEX01 Clinic
    let clinic = await Clinic.findOne({ code: 'APEX01' });
    if (!clinic) clinic = await Clinic.findOne();
    if (!clinic) {
      console.error('No clinic found');
      process.exit(1);
    }

    // 2. Find Varanasi Branch
    let branch = await ClinicBranch.findOne({ clinic: clinic._id, name: 'Varanasi Branch' });
    if (!branch) {
      branch = await ClinicBranch.findOne({ clinic: clinic._id });
    }
    if (!branch) {
      console.error('No branch found');
      process.exit(1);
    }
    console.log(`Using branch: ${branch.name} (${branch._id})`);

    // 3. Receptionists list exactly matching branch_admin_receptionist_pages.png
    const receptionistsSeedData = [
      {
        name: 'Rahul Sharma',
        email: 'rahul@carestack.com',
        phone: '+91 98765 43210',
        employeeId: 'EMP-001',
        status: 'Active',
        workingHours: '9:00 AM – 6:00 PM',
        workingDays: 'Mon – Sat',
        joiningDate: new Date('2023-11-15'),
        notes: 'Senior front-desk coordinator. Handles main clinic reception and billing workflows.',
        weeklySchedule: [
          { day: 'Monday', isWorking: true, startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Tuesday', isWorking: true, startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Wednesday', isWorking: true, startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Thursday', isWorking: true, startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Friday', isWorking: true, startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Saturday', isWorking: true, startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Sunday', isWorking: false, startTime: '09:00 AM', endTime: '06:00 PM', breakTime: '-', breakStart: '', breakEnd: '', breaks: [] }
        ],
        activityLogs: [
          { action: 'Account activated', performedBy: 'Branch Admin', details: 'Account set to active', timestamp: new Date('2026-08-10T10:00:00Z') },
          { action: 'Receptionist created', performedBy: 'Branch Admin', details: 'New receptionist added', timestamp: new Date('2026-08-01T09:00:00Z') }
        ]
      },
      {
        name: 'Ananya Gupta',
        email: 'ananya@carestack.com',
        phone: '+91 87654 32109',
        employeeId: 'EMP-002',
        status: 'Active',
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Sat',
        joiningDate: new Date('2024-03-10'),
        notes: 'Handles front desk operations and patient coordination. Trained in appointment scheduling and payments.',
        weeklySchedule: [
          { day: 'Monday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Tuesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Wednesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Thursday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Friday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Saturday', isWorking: true, startTime: '09:00 AM', endTime: '01:00 PM', breakTime: '-', breakStart: '', breakEnd: '', breaks: [] },
          { day: 'Sunday', isWorking: false, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '-', breakStart: '', breakEnd: '', breaks: [] }
        ],
        activityLogs: [
          { action: 'Schedule updated', performedBy: 'Branch Admin', details: 'Working hours changed', timestamp: new Date('2026-09-20T14:15:00Z') },
          { action: 'Password reset', performedBy: 'Branch Admin', details: 'Password reset link sent', timestamp: new Date('2026-09-18T11:30:00Z') },
          { action: 'Updated profile', performedBy: 'Branch Admin', details: 'Phone number updated', timestamp: new Date('2026-09-12T16:45:00Z') },
          { action: 'Marked on leave', performedBy: 'Branch Admin', details: 'Sep 01 – Sep 03, 2026', timestamp: new Date('2026-09-01T10:00:00Z') },
          { action: 'Account activated', performedBy: 'Branch Admin', details: 'Account set to active', timestamp: new Date('2026-08-25T09:30:00Z') },
          { action: 'Receptionist created', performedBy: 'Branch Admin', details: 'New receptionist added', timestamp: new Date('2026-08-15T15:00:00Z') }
        ]
      },
      {
        name: 'Pooja Patel',
        email: 'pooja@carestack.com',
        phone: '+91 91209 87654',
        employeeId: 'EMP-003',
        status: 'On Leave',
        workingHours: '10:00 AM – 6:00 PM',
        workingDays: 'Mon – Sat',
        joiningDate: new Date('2024-01-20'),
        notes: 'Front office executive managing patient check-in queues and feedback collection.',
        weeklySchedule: [
          { day: 'Monday', isWorking: true, startTime: '10:00 AM', endTime: '06:00 PM', breakTime: '1:30 PM – 2:30 PM', breakStart: '01:30 PM', breakEnd: '02:30 PM', breaks: [{ startTime: '01:30 PM', endTime: '02:30 PM' }] },
          { day: 'Tuesday', isWorking: true, startTime: '10:00 AM', endTime: '06:00 PM', breakTime: '1:30 PM – 2:30 PM', breakStart: '01:30 PM', breakEnd: '02:30 PM', breaks: [{ startTime: '01:30 PM', endTime: '02:30 PM' }] },
          { day: 'Wednesday', isWorking: true, startTime: '10:00 AM', endTime: '06:00 PM', breakTime: '1:30 PM – 2:30 PM', breakStart: '01:30 PM', breakEnd: '02:30 PM', breaks: [{ startTime: '01:30 PM', endTime: '02:30 PM' }] },
          { day: 'Thursday', isWorking: true, startTime: '10:00 AM', endTime: '06:00 PM', breakTime: '1:30 PM – 2:30 PM', breakStart: '01:30 PM', breakEnd: '02:30 PM', breaks: [{ startTime: '01:30 PM', endTime: '02:30 PM' }] },
          { day: 'Friday', isWorking: true, startTime: '10:00 AM', endTime: '06:00 PM', breakTime: '1:30 PM – 2:30 PM', breakStart: '01:30 PM', breakEnd: '02:30 PM', breaks: [{ startTime: '01:30 PM', endTime: '02:30 PM' }] },
          { day: 'Saturday', isWorking: true, startTime: '10:00 AM', endTime: '06:00 PM', breakTime: '1:30 PM – 2:30 PM', breakStart: '01:30 PM', breakEnd: '02:30 PM', breaks: [{ startTime: '01:30 PM', endTime: '02:30 PM' }] },
          { day: 'Sunday', isWorking: false, startTime: '10:00 AM', endTime: '06:00 PM', breakTime: '-', breakStart: '', breakEnd: '', breaks: [] }
        ],
        activityLogs: [
          { action: 'Marked on leave', performedBy: 'Branch Admin', details: 'Personal leave requested', timestamp: new Date('2026-09-14T09:00:00Z') },
          { action: 'Receptionist created', performedBy: 'Branch Admin', details: 'New receptionist added', timestamp: new Date('2026-07-20T11:00:00Z') }
        ]
      },
      {
        name: 'Vivek Joshi',
        email: 'vivek@carestack.com',
        phone: '+91 76543 21098',
        employeeId: 'EMP-004',
        status: 'Active',
        workingHours: '9:00 AM – 5:00 PM',
        workingDays: 'Mon – Fri',
        joiningDate: new Date('2024-05-02'),
        notes: 'Evening and weekday shifts coordinator. Specializes in tele-consultation scheduling.',
        weeklySchedule: [
          { day: 'Monday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Tuesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Wednesday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Thursday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Friday', isWorking: true, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '1:00 PM – 2:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM', breaks: [{ startTime: '01:00 PM', endTime: '02:00 PM' }] },
          { day: 'Saturday', isWorking: false, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '-', breakStart: '', breakEnd: '', breaks: [] },
          { day: 'Sunday', isWorking: false, startTime: '09:00 AM', endTime: '05:00 PM', breakTime: '-', breakStart: '', breakEnd: '', breaks: [] }
        ],
        activityLogs: [
          { action: 'Account activated', performedBy: 'Branch Admin', details: 'Account set to active', timestamp: new Date('2026-08-30T10:00:00Z') },
          { action: 'Receptionist created', performedBy: 'Branch Admin', details: 'New receptionist added', timestamp: new Date('2026-08-20T09:30:00Z') }
        ]
      }
    ];

    for (const rData of receptionistsSeedData) {
      // 1. Check or create User
      let user = await User.findOne({ email: rData.email });
      if (user) {
        user.name = rData.name;
        user.phone = rData.phone;
        user.branch = branch._id;
        user.clinic = clinic._id;
        user.role = 'RECEPTIONIST';
        user.status = rData.status === 'Inactive' ? 'Suspended' : 'Active';
        await user.save();
      } else {
        user = await User.create({
          name: rData.name,
          email: rData.email,
          phone: rData.phone,
          password: 'receptionist123',
          role: 'RECEPTIONIST',
          clinic: clinic._id,
          branch: branch._id,
          status: rData.status === 'Inactive' ? 'Suspended' : 'Active'
        });
      }

      // 2. Check or create Receptionist Profile
      let receptionist = await Receptionist.findOne({
        $or: [
          { email: rData.email, branch: branch._id },
          { user: user._id }
        ]
      });

      if (receptionist) {
        Object.assign(receptionist, {
          user: user._id,
          clinic: clinic._id,
          branch: branch._id,
          employeeId: rData.employeeId,
          name: rData.name,
          email: rData.email,
          phone: rData.phone,
          status: rData.status,
          workingHours: rData.workingHours,
          workingDays: rData.workingDays,
          joiningDate: rData.joiningDate,
          notes: rData.notes,
          weeklySchedule: rData.weeklySchedule,
          activityLogs: rData.activityLogs
        });
        await receptionist.save();
      } else {
        await Receptionist.create({
          user: user._id,
          clinic: clinic._id,
          branch: branch._id,
          employeeId: rData.employeeId,
          name: rData.name,
          email: rData.email,
          phone: rData.phone,
          status: rData.status,
          workingHours: rData.workingHours,
          workingDays: rData.workingDays,
          joiningDate: rData.joiningDate,
          notes: rData.notes,
          weeklySchedule: rData.weeklySchedule,
          activityLogs: rData.activityLogs
        });
      }
    }

    console.log(`Successfully seeded ${receptionistsSeedData.length} receptionists for branch ${branch.name}`);
    process.exit(0);
  } catch (err) {
    console.error('Error seeding receptionists:', err);
    process.exit(1);
  }
}

seedBranchAdminReceptionists();
