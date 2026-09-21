const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const Service = require('../models/Service');
const TherapistService = require('../models/TherapistService');
const User = require('../models/User');
const ClinicBranch = require('../models/Branch');

async function seedServices() {
  try {
    const mongoUri = process.env.MONGO_URI;
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);

    // 1. Find Varanasi Branch
    const branch = await ClinicBranch.findOne({ name: /Varanasi/i });
    if (!branch) {
      console.error('Varanasi Branch not found in database!');
      process.exit(1);
    }
    const branchId = branch._id;
    const clinicId = branch.clinic;

    console.log(`Found branch: ${branch.name} (${branchId}), Clinic: ${clinicId}`);

    // 2. Fetch Varanasi branch therapists
    const therapists = await User.find({
      branch: branchId,
      role: 'THERAPIST'
    });
    console.log(`Found ${therapists.length} therapists for Varanasi branch.`);

    // Helper map to find therapist by name
    const findTherapist = (namePart) => {
      return therapists.find(t => t.name.toLowerCase().includes(namePart.toLowerCase()));
    };

    const priya = findTherapist('Priya');
    const amit = findTherapist('Amit');
    const neha = findTherapist('Neha');
    const karan = findTherapist('Karan');
    const sneha = findTherapist('Sneha');
    const rohit = findTherapist('Rohit');
    const ananya = findTherapist('Ananya');

    // 3. Clear existing services for this branch
    await Service.deleteMany({ branch: branchId });
    await TherapistService.deleteMany({ branch: branchId });
    console.log('Cleared existing branch services & therapist assignments.');

    // 4. Definitions for 12 Services matching reference UI
    const servicesData = [
      {
        name: 'Physiotherapy Session',
        category: 'Physiotherapy',
        duration: 60,
        basePrice: 1000,
        defaultTherapistFee: 1000,
        tax: '5% GST',
        onlineBooking: true,
        status: 'Active',
        description: 'A one-on-one physiotherapy session focused on pain relief, improving mobility, and functional recovery.'
      },
      {
        name: 'Post-Surgical Rehab',
        category: 'Physiotherapy',
        duration: 60,
        basePrice: 1200,
        defaultTherapistFee: 1200,
        tax: '5% GST',
        onlineBooking: true,
        status: 'Active',
        description: 'Targeted post-operative rehabilitation to safely restore joint biomechanics, muscular strength, and range of motion.'
      },
      {
        name: 'Sports Injury Rehab',
        category: 'Physiotherapy',
        duration: 45,
        basePrice: 900,
        defaultTherapistFee: 900,
        tax: '5% GST',
        onlineBooking: true,
        status: 'Active',
        description: 'Specialized athletic therapy and functional rehabilitation protocols for sprains, strains, ligament tears, and return-to-sport readiness.'
      },
      {
        name: 'Initial Consultation',
        category: 'Consultation',
        duration: 30,
        basePrice: 700,
        defaultTherapistFee: 700,
        tax: 'None',
        onlineBooking: true,
        status: 'Active',
        description: 'Comprehensive musculoskeletal assessment, clinical posture evaluation, and customized treatment planning.'
      },
      {
        name: 'Follow-up Session',
        category: 'Consultation',
        duration: 30,
        basePrice: 600,
        defaultTherapistFee: 600,
        tax: 'None',
        onlineBooking: true,
        status: 'Active',
        description: 'Progress review, treatment plan adjustment, and manual physical check for ongoing therapy cases.'
      },
      {
        name: 'Occupational Therapy',
        category: 'Occupational Therapy',
        duration: 60,
        basePrice: 1000,
        defaultTherapistFee: 1000,
        tax: '5% GST',
        onlineBooking: false,
        status: 'Inactive',
        description: 'Therapeutic assistance for activities of daily living, fine motor coordination, and ergonomic adaptations.'
      },
      {
        name: 'Speech Therapy',
        category: 'Speech Therapy',
        duration: 45,
        basePrice: 900,
        defaultTherapistFee: 900,
        tax: 'None',
        onlineBooking: true,
        status: 'Active',
        description: 'Speech-language pathology and vocal rehabilitation for articulation, dysarthria, and communication enhancement.'
      },
      {
        name: 'Mobility Training',
        category: 'Physiotherapy',
        duration: 45,
        basePrice: 800,
        defaultTherapistFee: 800,
        tax: '5% GST',
        onlineBooking: true,
        status: 'Coming Soon',
        description: 'Group and individual joint mobility, balance restoration, and functional flexibility training.'
      },
      {
        name: 'Neurological Rehabilitation',
        category: 'Rehabilitation',
        duration: 60,
        basePrice: 1500,
        defaultTherapistFee: 1500,
        tax: '5% GST',
        onlineBooking: true,
        status: 'Active',
        description: 'Intensive physical neuro-rehab for stroke recovery, Parkinson disease, and neuromuscular re-education.'
      },
      {
        name: 'Pediatric Physical Therapy',
        category: 'Physiotherapy',
        duration: 45,
        basePrice: 1100,
        defaultTherapistFee: 1100,
        tax: '5% GST',
        onlineBooking: true,
        status: 'Active',
        description: 'Gentle developmental physical therapy for pediatric motor milestones, torticollis, and posture correction.'
      },
      {
        name: 'Geriatric Care & Balance',
        category: 'Rehabilitation',
        duration: 45,
        basePrice: 850,
        defaultTherapistFee: 850,
        tax: 'None',
        onlineBooking: true,
        status: 'Active',
        description: 'Senior-focused conditioning, fall prevention, osteoarthritic pain management, and gait stability.'
      },
      {
        name: 'Manual Therapy & Dry Needling',
        category: 'Physiotherapy',
        duration: 30,
        basePrice: 950,
        defaultTherapistFee: 950,
        tax: '5% GST',
        onlineBooking: false,
        status: 'Inactive',
        description: 'Trigger point dry needling and myofascial manual release for acute muscle spasm and chronic stiffness.'
      }
    ];

    // 5. Insert Services with Activity Log
    const createdServices = [];
    for (const sData of servicesData) {
      const s = await Service.create({
        ...sData,
        clinic: clinicId,
        branch: branchId,
        activityLog: [
          {
            action: 'Service Created',
            performedByName: 'Rahul Sharma (Branch Admin)',
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            details: `Initialized ${sData.name} with duration ${sData.duration} min and base price ₹${sData.basePrice}.`
          }
        ]
      });
      createdServices.push(s);
    }
    console.log(`Created ${createdServices.length} services successfully.`);

    // 6. Assign Therapists to Physiotherapy Session (Matching Screen 5 & 6)
    const physioService = createdServices.find(s => s.name === 'Physiotherapy Session');
    if (physioService) {
      const physioPricing = [
        { therapist: priya, fee: 1000, useDefault: false },
        { therapist: amit, fee: 900, useDefault: false },
        { therapist: neha, fee: 1100, useDefault: false },
        { therapist: karan, fee: 950, useDefault: false },
        { therapist: sneha, fee: 1000, useDefault: true },
        { therapist: rohit, fee: 800, useDefault: false }
      ];

      for (const item of physioPricing) {
        if (item.therapist) {
          await TherapistService.create({
            clinic: clinicId,
            branch: branchId,
            service: physioService._id,
            therapist: item.therapist._id,
            customFee: item.fee,
            useDefaultFee: item.useDefault,
            status: 'Active'
          });
        }
      }
      console.log('Assigned 6 therapists to "Physiotherapy Session".');
    }

    // Assign therapists to Post-Surgical Rehab
    const postSurg = createdServices.find(s => s.name === 'Post-Surgical Rehab');
    if (postSurg) {
      for (const t of [priya, amit, neha].filter(Boolean)) {
        await TherapistService.create({
          clinic: clinicId,
          branch: branchId,
          service: postSurg._id,
          therapist: t._id,
          customFee: 1200,
          useDefaultFee: true,
          status: 'Active'
        });
      }
    }

    // Assign therapists to Sports Injury Rehab
    const sports = createdServices.find(s => s.name === 'Sports Injury Rehab');
    if (sports) {
      for (const t of [amit, karan, rohit].filter(Boolean)) {
        await TherapistService.create({
          clinic: clinicId,
          branch: branchId,
          service: sports._id,
          therapist: t._id,
          customFee: 900,
          useDefaultFee: true,
          status: 'Active'
        });
      }
    }

    // Assign therapists to Initial Consultation & Follow-up Session
    for (const sName of ['Initial Consultation', 'Follow-up Session']) {
      const s = createdServices.find(x => x.name === sName);
      if (s) {
        for (const t of [priya, amit, neha, karan, sneha].filter(Boolean)) {
          await TherapistService.create({
            clinic: clinicId,
            branch: branchId,
            service: s._id,
            therapist: t._id,
            customFee: s.basePrice,
            useDefaultFee: true,
            status: 'Active'
          });
        }
      }
    }

    // Assign Speech Therapy
    const speech = createdServices.find(s => s.name === 'Speech Therapy');
    if (speech && ananya) {
      await TherapistService.create({
        clinic: clinicId,
        branch: branchId,
        service: speech._id,
        therapist: ananya._id,
        customFee: 900,
        useDefaultFee: true,
        status: 'Active'
      });
    }

    console.log('SEEDING COMPLETE! Total 12 services and therapist relationships created.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error seeding services:', err);
    process.exit(1);
  }
}

seedServices();
