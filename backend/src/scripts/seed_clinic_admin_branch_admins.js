const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Clinic = require('../models/Clinic');
const ClinicBranch = require('../models/Branch');
const User = require('../models/User');

dotenv.config({ path: './.env' });

const seedBranchAdmins = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/multi_tenant_db';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding branch admins...');

    let clinic = await Clinic.findOne();
    if (!clinic) {
      clinic = await Clinic.create({
        name: 'CareStack Clinic',
        code: 'APEX01',
        email: 'admin@carestack.com',
        phone: '+91 98765 43210',
        address: 'Headquarters, New Delhi'
      });
    }

    // Find branches
    const varanasi = await ClinicBranch.findOne({ name: 'Varanasi Branch', clinic: clinic._id });
    const raipur = await ClinicBranch.findOne({ name: 'Raipur Branch', clinic: clinic._id });
    const delhi = await ClinicBranch.findOne({ name: 'Delhi Branch', clinic: clinic._id });
    const mumbai = await ClinicBranch.findOne({ name: 'Mumbai Branch', clinic: clinic._id });

    const adminSeedList = [
      {
        name: 'Rahul Sharma',
        email: 'rahul@carestack.com',
        phone: '+91 98765 43210',
        branch: varanasi ? varanasi._id : null,
        status: 'Active',
        lastLogin: new Date('2026-09-18T10:30:00.000Z'),
        password: 'admin123'
      },
      {
        name: 'Priya Gupta',
        email: 'priya@carestack.com',
        phone: '+91 87654 32109',
        branch: raipur ? raipur._id : null,
        status: 'Active',
        lastLogin: new Date('2026-09-17T16:12:00.000Z'),
        password: 'admin123'
      },
      {
        name: 'Amit Verma',
        email: 'amit@carestack.com',
        phone: '+91 99887 66554',
        branch: delhi ? delhi._id : null,
        status: 'Active',
        lastLogin: new Date('2026-09-16T11:05:00.000Z'),
        password: 'admin123'
      },
      {
        name: 'Neha Kapoor',
        email: 'neha@carestack.com',
        phone: '+91 91234 56789',
        branch: mumbai ? mumbai._id : null,
        status: 'Active',
        lastLogin: new Date('2026-09-15T09:48:00.000Z'),
        password: 'admin123'
      }
    ];

    for (const item of adminSeedList) {
      let user = await User.findOne({ email: item.email });
      if (user) {
        user.name = item.name;
        user.phone = item.phone;
        user.branch = item.branch;
        user.clinic = clinic._id;
        user.role = 'BRANCH_ADMIN';
        user.status = item.status;
        user.lastLogin = item.lastLogin;
        await user.save();
        console.log(`Updated Branch Admin: ${item.name}`);
      } else {
        user = await User.create({
          name: item.name,
          email: item.email,
          phone: item.phone,
          password: item.password,
          branch: item.branch,
          clinic: clinic._id,
          role: 'BRANCH_ADMIN',
          status: item.status,
          lastLogin: item.lastLogin
        });
        console.log(`Created Branch Admin: ${item.name}`);
      }

      // Link branch to this user
      if (item.branch) {
        await ClinicBranch.findByIdAndUpdate(item.branch, { branchAdmin: user._id });
      }
    }

    console.log('Branch admins successfully seeded!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding branch admins:', err);
    process.exit(1);
  }
};

seedBranchAdmins();
