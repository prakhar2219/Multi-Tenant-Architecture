const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Clinic = require('../models/Clinic');
const ClinicBranch = require('../models/Branch');
const User = require('../models/User');

dotenv.config({ path: './.env' });

const seedBranches = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/multi_tenant_db';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding branches...');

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

    let rahulAdmin = await User.findOne({ email: 'rahul@apex.com' });
    if (!rahulAdmin) {
      rahulAdmin = await User.findOne({ role: 'BRANCH_ADMIN' });
    }

    const branchSeedData = [
      {
        name: 'Varanasi Branch',
        code: 'VAR-001',
        city: 'Varanasi',
        state: 'Uttar Pradesh',
        pincode: '221001',
        country: 'India',
        address: '123, Civil Lines, Varanasi, Uttar Pradesh - 221001',
        phone: '+91 87654 32109',
        email: 'varanasi@carestack.com',
        website: 'https://carestack.com',
        description: 'A modern physiotherapy and rehabilitation centre focused on personalized care and faster recovery.',
        logo: '/sidebar_logo.png',
        coverImage: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80',
        status: 'Active',
        branchAdmin: rahulAdmin ? rahulAdmin._id : null
      },
      {
        name: 'Raipur Branch',
        code: 'RAI-002',
        city: 'Raipur',
        state: 'Chhattisgarh',
        pincode: '492001',
        country: 'India',
        address: '45, VIP Road, Raipur, Chhattisgarh - 492001',
        phone: '+91 76543 21098',
        email: 'raipur@carestack.com',
        website: 'https://carestack.com',
        description: 'Comprehensive sports injury and orthopedic rehabilitation clinic.',
        logo: '/sidebar_logo.png',
        coverImage: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80',
        status: 'Active'
      },
      {
        name: 'Delhi Branch',
        code: 'DEL-003',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001',
        country: 'India',
        address: '88, Connaught Place, New Delhi - 110001',
        phone: '+91 98765 43210',
        email: 'delhi@carestack.com',
        website: 'https://carestack.com',
        description: 'State of the art advanced neuro and pediatric therapy center.',
        logo: '/sidebar_logo.png',
        coverImage: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80',
        status: 'Active'
      },
      {
        name: 'Mumbai Branch',
        code: 'MUM-004',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        country: 'India',
        address: '12, Marine Drive, Nariman Point, Mumbai - 400001',
        phone: '+91 91234 56789',
        email: 'mumbai@carestack.com',
        website: 'https://carestack.com',
        description: 'Multi-specialty wellness and therapeutic care center.',
        logo: '/sidebar_logo.png',
        coverImage: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80',
        status: 'Inactive',
        deactivationReason: 'Temporary relocation and facility renovation.'
      }
    ];

    for (const b of branchSeedData) {
      const existing = await ClinicBranch.findOne({ clinic: clinic._id, name: b.name });
      if (existing) {
        Object.assign(existing, b);
        await existing.save();
        console.log(`Updated branch: ${b.name}`);
      } else {
        await ClinicBranch.create({
          ...b,
          clinic: clinic._id
        });
        console.log(`Created branch: ${b.name}`);
      }
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding branches:', err);
    process.exit(1);
  }
};

seedBranches();
