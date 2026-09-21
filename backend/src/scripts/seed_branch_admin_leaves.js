const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const Clinic = require('../models/Clinic');
const Branch = require('../models/Branch');
const LeaveRequest = require('../models/LeaveRequest');
const LeaveBalance = require('../models/LeaveBalance');
const LeaveType = require('../models/LeaveType');
const Holiday = require('../models/Holiday');

const seedLeaves = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/multi_tenant_db';
    console.log('Connecting to MongoDB at:', mongoUri);
    await mongoose.connect(mongoUri);

    // Find Varanasi Branch
    const branch = await Branch.findOne({
      $or: [{ _id: '6a7c2714df7b1f6b6c3bf631' }, { name: /Varanasi/i }],
    });

    if (!branch) {
      console.error('Varanasi Branch not found!');
      process.exit(1);
    }

    const clinicId = branch.clinic;
    const branchId = branch._id;
    console.log(`Using Branch: ${branch.name} (${branchId}), Clinic: ${clinicId}`);

    // Fetch staff for this branch
    const staffMembers = await User.find({
      branch: branchId,
      role: { $in: ['Therapist', 'Receptionist', 'Doctor', 'THERAPIST', 'RECEPTIONIST'] },
    });

    console.log(`Found ${staffMembers.length} staff members in branch.`);

    // Find admin user for approvals
    const adminUser = await User.findOne({
      branch: branchId,
      role: { $in: ['Clinic Admin', 'CLINIC_ADMIN', 'Branch Admin', 'BRANCH_ADMIN'] },
    });

    // Clear existing leave requests, balances, leave types, and holidays for this branch
    await Promise.all([
      LeaveRequest.deleteMany({ branch: branchId }),
      LeaveBalance.deleteMany({ branch: branchId }),
      LeaveType.deleteMany({ branch: branchId }),
      Holiday.deleteMany({ branch: branchId }),
    ]);

    console.log('Cleared existing leaves, balances, leave types, and holidays for Varanasi branch.');

    // 1. Seed Leave Types
    const leaveTypesData = [
      {
        name: 'Casual Leave',
        code: 'CL',
        daysPerYear: 12,
        paid: true,
        carryForward: false,
        maxCarryForwardDays: 0,
        appliesTo: 'All Staff',
        color: '#3B82F6',
        description: 'Standard casual leave for personal work or emergencies.',
        status: 'Active',
      },
      {
        name: 'Sick Leave',
        code: 'SL',
        daysPerYear: 8,
        paid: true,
        carryForward: false,
        maxCarryForwardDays: 0,
        appliesTo: 'All Staff',
        color: '#EF4444',
        description: 'Medical leave with medical certificate requirement if > 2 days.',
        status: 'Active',
      },
      {
        name: 'Annual Leave',
        code: 'AL',
        daysPerYear: 15,
        paid: true,
        carryForward: true,
        maxCarryForwardDays: 5,
        appliesTo: 'All Staff',
        color: '#10B981',
        description: 'Planned vacation and annual relaxation leave.',
        status: 'Active',
      },
      {
        name: 'Maternity Leave',
        code: 'ML',
        daysPerYear: 90,
        paid: true,
        carryForward: false,
        maxCarryForwardDays: 0,
        appliesTo: 'All Staff',
        color: '#EC4899',
        description: 'Statutory maternity leave for female employees.',
        status: 'Active',
      },
      {
        name: 'Paternity Leave',
        code: 'PL',
        daysPerYear: 15,
        paid: true,
        carryForward: false,
        maxCarryForwardDays: 0,
        appliesTo: 'All Staff',
        color: '#8B5CF6',
        description: 'Statutory paternity leave for male employees upon childbirth.',
        status: 'Active',
      },
      {
        name: 'Unpaid Leave',
        code: 'LWP',
        daysPerYear: 0,
        paid: false,
        carryForward: false,
        maxCarryForwardDays: 0,
        appliesTo: 'All Staff',
        color: '#6B7280',
        description: 'Leave without pay subject to special administrative approval.',
        status: 'Active',
      },
      {
        name: 'Comp Off',
        code: 'CO',
        daysPerYear: 0,
        paid: true,
        carryForward: false,
        maxCarryForwardDays: 0,
        appliesTo: 'All Staff',
        color: '#F59E0B',
        description: 'Compensatory off earned for working on designated clinic holidays.',
        status: 'Active',
      },
    ];

    await LeaveType.insertMany(
      leaveTypesData.map((lt) => ({ ...lt, clinic: clinicId, branch: branchId }))
    );
    console.log('Seeded 7 Leave Types.');

    // 2. Seed Holidays
    const holidaysData = [
      {
        name: 'Gandhi Jayanti',
        date: new Date('2026-10-02'),
        day: 'Friday',
        type: 'National Holiday',
        status: 'Upcoming',
        description: 'National holiday in honor of Mahatma Gandhi.',
      },
      {
        name: 'Dussehra / Vijayadashami',
        date: new Date('2026-10-20'),
        day: 'Tuesday',
        type: 'National Holiday',
        status: 'Upcoming',
        description: 'Celebration of victory of good over evil.',
      },
      {
        name: 'Diwali (Deepavali)',
        date: new Date('2026-11-08'),
        day: 'Sunday',
        type: 'National Holiday',
        status: 'Upcoming',
        description: 'Festival of lights.',
      },
      {
        name: 'Guru Nanak Jayanti',
        date: new Date('2026-11-24'),
        day: 'Tuesday',
        type: 'Regional Holiday',
        status: 'Upcoming',
        description: 'Birth anniversary of Guru Nanak Dev Ji.',
      },
      {
        name: 'Christmas Day',
        date: new Date('2026-12-25'),
        day: 'Friday',
        type: 'National Holiday',
        status: 'Upcoming',
        description: 'Christmas celebration.',
      },
      {
        name: "New Year's Day",
        date: new Date('2027-01-01'),
        day: 'Friday',
        type: 'Clinic Holiday',
        status: 'Upcoming',
        description: 'First day of the new calendar year.',
      },
      {
        name: 'Republic Day',
        date: new Date('2027-01-26'),
        day: 'Tuesday',
        type: 'National Holiday',
        status: 'Upcoming',
        description: 'Indian Republic Day.',
      },
    ];

    await Holiday.insertMany(
      holidaysData.map((h) => ({ ...h, clinic: clinicId, branch: branchId }))
    );
    console.log('Seeded 7 Holidays.');

    // 3. Seed Staff Balances
    const currentYear = 2026;
    for (const staff of staffMembers) {
      let clUsed = 2;
      let slUsed = 1;
      let alUsed = 0;

      if (staff.name.includes('Priya')) {
        clUsed = 6;
        slUsed = 2;
        alUsed = 0;
      } else if (staff.name.includes('Rahul') || staff.name.includes('Sharma')) {
        clUsed = 4;
        slUsed = 1;
        alUsed = 0;
      } else if (staff.name.includes('Sandeep')) {
        clUsed = 8;
        slUsed = 3;
        alUsed = 5;
      } else if (staff.name.includes('Amit')) {
        clUsed = 2;
        slUsed = 0;
        alUsed = 0;
      } else if (staff.name.includes('Neha')) {
        clUsed = 5;
        slUsed = 2;
        alUsed = 0;
      }

      await LeaveBalance.create({
        clinic: clinicId,
        branch: branchId,
        staff: staff._id,
        year: currentYear,
        casualLeave: { total: 12, used: clUsed },
        sickLeave: { total: 8, used: slUsed },
        annualLeave: { total: 15, used: alUsed },
        maternityLeave: { total: 90, used: 0 },
        paternityLeave: { total: 15, used: 0 },
        unpaidLeave: { used: 0 },
        compOff: { total: 2, used: 0 },
      });
    }
    console.log(`Seeded Leave Balances for ${staffMembers.length} staff.`);

    // 4. Seed 12 Leave Requests matching mockup
    // Helper to get staff or fallback
    const getStaff = (nameKeyword, defaultIndex = 0) => {
      const match = staffMembers.find((s) => s.name.toLowerCase().includes(nameKeyword.toLowerCase()));
      return match || staffMembers[defaultIndex] || adminUser;
    };

    const priya = getStaff('Priya', 0);
    const rahul = getStaff('Rahul', 1);
    const sandeep = getStaff('Sandeep', 2);
    const amit = getStaff('Amit', 3);
    const neha = getStaff('Neha', 4);
    const vikram = getStaff('Vikram', 5);
    const ananya = getStaff('Ananya', 6);
    const sneha = getStaff('Sneha', 7);

    const leaveRequestsData = [
      // 1. Dr. Priya Mehta (Pending) - Oct 5 - Oct 7
      {
        staff: priya._id,
        staffSnapshot: {
          name: priya.name || 'Dr. Priya Mehta',
          email: priya.email || 'priya@carestack.com',
          phone: priya.phone || '+91 98765 43210',
          role: priya.role || 'Therapist',
          avatar: priya.avatar,
          specialty: priya.specialty || 'Senior Physiotherapist',
        },
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-10-05'),
        toDate: new Date('2026-10-07'),
        totalDays: 3,
        isHalfDay: false,
        reason: 'Attending National Physiotherapy Conference in New Delhi.',
        notes: 'Clinical case study presentation scheduled for Oct 6th.',
        status: 'Pending',
      },
      // 2. Dr. Rahul Sharma (Pending) - Oct 12 - Oct 13
      {
        staff: rahul._id,
        staffSnapshot: {
          name: rahul.name || 'Dr. Rahul Sharma',
          email: rahul.email || 'rahul.doc@carestack.com',
          phone: rahul.phone || '+91 98765 43211',
          role: rahul.role || 'Therapist',
          avatar: rahul.avatar,
          specialty: rahul.specialty || 'Orthopedic Rehabilitation',
        },
        leaveType: 'Sick Leave',
        fromDate: new Date('2026-10-12'),
        toDate: new Date('2026-10-13'),
        totalDays: 2,
        isHalfDay: false,
        reason: 'Undergoing dental surgery and recovery.',
        notes: 'Doctor prescription attached.',
        status: 'Pending',
      },
      // 3. Ananya Sen (Pending) - Oct 15 - Oct 15
      {
        staff: ananya._id,
        staffSnapshot: {
          name: ananya.name || 'Ananya Sen',
          email: ananya.email || 'ananya@carestack.com',
          phone: ananya.phone || '+91 98765 43212',
          role: ananya.role || 'Receptionist',
          avatar: ananya.avatar,
        },
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-10-15'),
        toDate: new Date('2026-10-15'),
        totalDays: 1,
        isHalfDay: false,
        reason: 'Family function in hometown.',
        notes: 'Shift handover given to Sneha.',
        status: 'Pending',
      },
      // 4. Dr. Amit Patel (Pending) - Oct 18 - Oct 19
      {
        staff: amit._id,
        staffSnapshot: {
          name: amit.name || 'Dr. Amit Patel',
          email: amit.email || 'amit@carestack.com',
          phone: amit.phone || '+91 98765 43213',
          role: amit.role || 'Therapist',
          avatar: amit.avatar,
          specialty: amit.specialty || 'Sports Injury Specialist',
        },
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-10-18'),
        toDate: new Date('2026-10-19'),
        totalDays: 2,
        isHalfDay: false,
        reason: 'Urgent personal errand.',
        notes: 'Will be available on phone for urgent cases.',
        status: 'Pending',
      },
      // 5. Sneha Kapoor (Pending) - Oct 22 - Oct 23
      {
        staff: sneha._id,
        staffSnapshot: {
          name: sneha.name || 'Sneha Kapoor',
          email: sneha.email || 'sneha@carestack.com',
          phone: sneha.phone || '+91 98765 43214',
          role: sneha.role || 'Receptionist',
          avatar: sneha.avatar,
        },
        leaveType: 'Annual Leave',
        fromDate: new Date('2026-10-22'),
        toDate: new Date('2026-10-23'),
        totalDays: 2,
        isHalfDay: false,
        reason: 'Out of station for Diwali preparations.',
        status: 'Pending',
      },
      // 6. Dr. Vikram Rao (Pending) - Oct 28 - Oct 29
      {
        staff: vikram._id,
        staffSnapshot: {
          name: vikram.name || 'Dr. Vikram Rao',
          email: vikram.email || 'vikram@carestack.com',
          phone: vikram.phone || '+91 98765 43215',
          role: vikram.role || 'Therapist',
          avatar: vikram.avatar,
          specialty: vikram.specialty || 'Neurological Rehabilitation',
        },
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-10-28'),
        toDate: new Date('2026-10-29'),
        totalDays: 2,
        isHalfDay: false,
        reason: 'Annual medical health checkup for parents.',
        status: 'Pending',
      },
      // 7. Dr. Sandeep Verma (Approved) - Sep 22 - Sep 24
      {
        staff: sandeep._id,
        staffSnapshot: {
          name: sandeep.name || 'Dr. Sandeep Verma',
          email: sandeep.email || 'sandeep@carestack.com',
          phone: sandeep.phone || '+91 98765 43216',
          role: sandeep.role || 'Therapist',
          avatar: sandeep.avatar,
          specialty: sandeep.specialty || 'Pediatric Physiotherapy',
        },
        leaveType: 'Annual Leave',
        fromDate: new Date('2026-09-22'),
        toDate: new Date('2026-09-24'),
        totalDays: 3,
        isHalfDay: false,
        reason: 'Pre-planned vacation with family.',
        status: 'Approved',
        approvedBy: adminUser?._id,
        approvedAt: new Date('2026-09-20'),
        approvalNotes: 'Approved as per annual quota.',
      },
      // 8. Dr. Priya Mehta (Approved) - Sep 10 - Sep 11
      {
        staff: priya._id,
        staffSnapshot: {
          name: priya.name || 'Dr. Priya Mehta',
          email: priya.email || 'priya@carestack.com',
          phone: priya.phone || '+91 98765 43210',
          role: priya.role || 'Therapist',
          avatar: priya.avatar,
          specialty: priya.specialty || 'Senior Physiotherapist',
        },
        leaveType: 'Sick Leave',
        fromDate: new Date('2026-09-10'),
        toDate: new Date('2026-09-11'),
        totalDays: 2,
        isHalfDay: false,
        reason: 'Severe viral fever and migraine.',
        status: 'Approved',
        approvedBy: adminUser?._id,
        approvedAt: new Date('2026-09-10'),
        approvalNotes: 'Get well soon. Medical certificate submitted.',
      },
      // 9. Sneha Kapoor (Approved) - Sep 14 - Sep 14
      {
        staff: sneha._id,
        staffSnapshot: {
          name: sneha.name || 'Sneha Kapoor',
          email: sneha.email || 'sneha@carestack.com',
          phone: sneha.phone || '+91 98765 43214',
          role: sneha.role || 'Receptionist',
          avatar: sneha.avatar,
        },
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-09-14'),
        toDate: new Date('2026-09-14'),
        totalDays: 1,
        isHalfDay: true,
        halfDayPeriod: 'Second Half',
        reason: 'College administrative work.',
        status: 'Approved',
        approvedBy: adminUser?._id,
        approvedAt: new Date('2026-09-13'),
        approvalNotes: 'Approved.',
      },
      // 10. Dr. Neha Reddy (Approved) - Sep 18 - Sep 19
      {
        staff: neha._id,
        staffSnapshot: {
          name: neha.name || 'Dr. Neha Reddy',
          email: neha.email || 'neha@carestack.com',
          phone: neha.phone || '+91 98765 43217',
          role: neha.role || 'Therapist',
          avatar: neha.avatar,
          specialty: neha.specialty || 'Chiropractic Specialist',
        },
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-09-18'),
        toDate: new Date('2026-09-19'),
        totalDays: 2,
        isHalfDay: false,
        reason: 'Sibling wedding in Hyderabad.',
        status: 'Approved',
        approvedBy: adminUser?._id,
        approvedAt: new Date('2026-09-15'),
        approvalNotes: 'Approved. Advance schedule cleared.',
      },
      // 11. Dr. Sandeep Verma (Approved) - Sep 28 - Sep 29
      {
        staff: sandeep._id,
        staffSnapshot: {
          name: sandeep.name || 'Dr. Sandeep Verma',
          email: sandeep.email || 'sandeep@carestack.com',
          phone: sandeep.phone || '+91 98765 43216',
          role: sandeep.role || 'Therapist',
          avatar: sandeep.avatar,
          specialty: sandeep.specialty || 'Pediatric Physiotherapy',
        },
        leaveType: 'Comp Off',
        fromDate: new Date('2026-09-28'),
        toDate: new Date('2026-09-29'),
        totalDays: 2,
        isHalfDay: false,
        reason: 'Compensatory off for Sunday emergency clinic duty.',
        status: 'Approved',
        approvedBy: adminUser?._id,
        approvedAt: new Date('2026-09-26'),
        approvalNotes: 'Comp off verified against duty roster.',
      },
      // 12. Dr. Amit Patel (Rejected) - Sep 05 - Sep 08
      {
        staff: amit._id,
        staffSnapshot: {
          name: amit.name || 'Dr. Amit Patel',
          email: amit.email || 'amit@carestack.com',
          phone: amit.phone || '+91 98765 43213',
          role: amit.role || 'Therapist',
          avatar: amit.avatar,
          specialty: amit.specialty || 'Sports Injury Specialist',
        },
        leaveType: 'Casual Leave',
        fromDate: new Date('2026-09-05'),
        toDate: new Date('2026-09-08'),
        totalDays: 4,
        isHalfDay: false,
        reason: 'Short vacation trip.',
        status: 'Rejected',
        rejectedBy: adminUser?._id,
        rejectedAt: new Date('2026-09-04'),
        rejectionReason: 'Critical staffing shortage during peak weekend clinic hours.',
        rejectionNotes: 'Multiple patient appointments were already scheduled and other therapists were on leave.',
      },
    ];

    await LeaveRequest.insertMany(
      leaveRequestsData.map((lr) => ({
        ...lr,
        clinic: clinicId,
        branch: branchId,
        appliedBy: lr.staff,
      }))
    );

    console.log('Seeded 12 Leave Requests (6 Pending, 5 Approved, 1 Rejected).');
    console.log('Leave Management seeding complete successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding leaves:', error);
    process.exit(1);
  }
};

seedLeaves();
