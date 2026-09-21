const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const Clinic = require('../models/Clinic');
const ClinicBranch = require('../models/Branch');
const Holiday = require('../models/Holiday');

async function seedBranchSettings() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/multi_tenant_db';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully');

    // 1. Locate Clinic
    const clinic = await Clinic.findOne({ code: 'APEX01' }) || await Clinic.findOne();
    if (!clinic) {
      console.error('Clinic not found! Aborting.');
      process.exit(1);
    }

    // 2. Locate or create Varanasi Branch
    let branch = await ClinicBranch.findOne({ clinic: clinic._id, name: /Varanasi/i });
    if (!branch) {
      branch = await ClinicBranch.findOne({ clinic: clinic._id });
    }

    if (!branch) {
      branch = new ClinicBranch({
        clinic: clinic._id,
        name: 'Varanasi Branch',
        address: '123, Civil Lines, Varanasi, Uttar Pradesh - 221001'
      });
    }

    // 3. Update branch general info & operating hours schedule
    branch.name = 'Varanasi Branch';
    branch.code = 'VAR-001';
    branch.email = 'varanasi@carestack.com';
    branch.phone = '+91 87654 32109';
    branch.address = '123, Civil Lines, Varanasi\nUttar Pradesh - 221001';
    branch.website = 'https://carestack.com';
    branch.description = 'A modern physiotherapy and rehabilitation centre focused on personalized care and faster recovery.';
    branch.logo = '/sidebar_logo.png';
    branch.coverImage = 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80';
    branch.timezone = 'Asia/Kolkata';
    branch.status = 'Active';

    branch.operatingHoursSchedule = [
      { day: 'Monday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Tuesday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Wednesday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Thursday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Friday', isOpen: true, openingTime: '09:00 AM', closingTime: '06:00 PM', breaks: [] },
      { day: 'Saturday', isOpen: true, openingTime: '09:00 AM', closingTime: '02:00 PM', breaks: [] },
      { day: 'Sunday', isOpen: false, openingTime: '--', closingTime: '--', breaks: [] }
    ];

    branch.settings = {
      appointmentDuration: 60,
      bookingWindowDays: 30,
      cancellationPolicyHours: 24,
      emergencyBufferMinutes: 15,
      currency: 'INR',
      taxRate: 18,
      invoicePrefix: 'INV-VAR',
      emailNotifications: true,
      smsNotifications: true,
      whatsappNotifications: true
    };

    await branch.save();
    console.log(`Updated branch: ${branch.name} (${branch._id})`);

    // 4. Seed Holidays for this branch
    await Holiday.deleteMany({ branch: branch._id });

    const holidaysData = [
      {
        name: 'Republic Day',
        date: new Date('2026-01-26T00:00:00.000Z'),
        day: 'Mon',
        type: 'National Holiday',
        description: 'Branch closed for Republic Day celebration'
      },
      {
        name: 'Holi',
        date: new Date('2026-03-08T00:00:00.000Z'),
        day: 'Sun',
        type: 'National Holiday',
        description: 'Branch closed for Festival of Colors'
      },
      {
        name: 'Good Friday',
        date: new Date('2026-04-10T00:00:00.000Z'),
        day: 'Fri',
        type: 'National Holiday',
        description: 'Branch closed for Good Friday'
      },
      {
        name: 'Independence Day',
        date: new Date('2026-08-15T00:00:00.000Z'),
        day: 'Sat',
        type: 'National Holiday',
        description: 'Branch closed for Independence Day celebration'
      },
      {
        name: 'Gandhi Jayanti',
        date: new Date('2026-10-02T00:00:00.000Z'),
        day: 'Fri',
        type: 'National Holiday',
        description: 'Branch closed for Mahatma Gandhi Birthday'
      },
      {
        name: 'Diwali',
        date: new Date('2026-11-12T00:00:00.000Z'),
        day: 'Thu',
        type: 'National Holiday',
        description: 'Branch closed for Festival of Lights'
      },
      {
        name: 'Christmas',
        date: new Date('2026-12-25T00:00:00.000Z'),
        day: 'Fri',
        type: 'National Holiday',
        description: 'Branch closed for Christmas celebration'
      }
    ];

    const seededHolidays = await Holiday.insertMany(
      holidaysData.map(h => ({
        clinic: clinic._id,
        branch: branch._id,
        ...h,
        status: h.date >= new Date() ? 'Upcoming' : 'Passed'
      }))
    );

    console.log(`Seeded ${seededHolidays.length} holidays for ${branch.name}`);
    console.log('Branch Settings Seeding Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding Error:', err);
    process.exit(1);
  }
}

seedBranchSettings();
