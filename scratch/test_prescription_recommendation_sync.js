const mongoose = require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/node_modules/mongoose');
const http = require('http');

const MONGO_URI = 'mongodb://localhost:27017/multi_tenant_clinic';

// Register models
require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/src/models/Clinic');
require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/src/models/Patient');
require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/src/models/Appointment');
require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/src/models/ClinicalSession');
require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/src/models/Visit');
require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/src/models/Prescription');
require('c:/Users/welco/OneDrive/Desktop/multi_tenant_project/backend/src/models/TreatmentPlan');

const requestJSON = (method, path, body = null, token = '') => {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';
    const req = http.request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/v1${path}`,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(postData ? { 'Content-Length': Buffer.byteLength(postData) } : {}),
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (postData) {
      req.write(postData);
    }
    req.end();
  });
};

const run = async () => {
  try {
    console.log('1. Connecting to database...');
    await mongoose.connect(MONGO_URI);
    console.log('DB Connected.');

    console.log('\n2. Logging in as Therapist...');
    const therapistLogin = await requestJSON('POST', '/auth/login-staff', { email: 'john.therapist@apex.com', password: 'therapist123' });
    const therapistToken = therapistLogin.body.token;
    const therapistId = therapistLogin.body.user._id || therapistLogin.body.user.id;
    console.log(`Therapist Logged In. ID: ${therapistId}`);

    // Find patient Robert Downey in DB
    const Patient = mongoose.model('Patient');
    const patient = await Patient.findOne({ email: 'patient1@apex.com' }).populate('clinic');
    if (!patient) {
      console.error('Patient not found in DB.');
      await mongoose.disconnect();
      return;
    }
    const patientId = patient._id;
    const clinicCode = patient.clinic.code;
    console.log(`Found Patient ID: ${patientId}, Clinic Code: ${clinicCode}`);

    console.log('\n3. Logging in as Patient to get token...');
    const patientLogin = await requestJSON('POST', '/auth/login-patient', { 
      clinicCode,
      email: 'patient1@apex.com', 
      password: 'patient123' 
    });
    const patientToken = patientLogin.body.token;
    console.log(`Patient Logged In successfully.`);

    // Find / Assign active treatment plan for Robert Downey
    const TreatmentPlan = mongoose.model('TreatmentPlan');
    let plan = await TreatmentPlan.findOne({ patientId, status: 'ACTIVE' });
    if (!plan) {
      plan = await TreatmentPlan.create({
        clinic: patient.clinic._id,
        patientId,
        timeline: { startDate: new Date(), endDate: new Date(Date.now() + 6 * 7 * 24 * 3600 * 1000) },
        diagnosis: 'Lower back stiffness',
        plannedSessions: 12,
        status: 'ACTIVE'
      });
    }

    // Find / Assign appointment for Robert Downey
    const Appointment = mongoose.model('Appointment');
    let appt = await Appointment.findOne({ patient: patientId });
    if (!appt) {
      appt = await Appointment.create({
        clinic: patient.clinic._id,
        patient: patientId,
        therapist: new mongoose.Types.ObjectId(therapistId),
        branch: patient.primaryBranch,
        date: new Date(),
        startTime: '10:00',
        endTime: '10:30',
        treatment: 'Physiotherapy',
        status: 'Checked In',
        checkInStatus: 'CHECKED_IN',
        paymentStatus: 'Paid',
        sessionStatus: 'NOT_STARTED'
      });
    } else {
      appt.set('therapist', new mongoose.Types.ObjectId(therapistId));
      appt.set('status', 'Checked In');
      appt.set('checkInStatus', 'CHECKED_IN');
      appt.set('paymentStatus', 'Paid');
      appt.set('date', new Date());
      appt.set('sessionStatus', 'NOT_STARTED');
      await appt.save();
    }

    console.log('\n4. Starting clinical session via REST API...');
    const startRes = await requestJSON('POST', '/sessions', { appointmentId: appt._id.toString() }, therapistToken);
    const sessionId = startRes.body.data._id;
    console.log(`Session ID: ${sessionId}`);

    // Update active plan ID on session
    const ClinicalSession = mongoose.model('ClinicalSession');
    await ClinicalSession.findByIdAndUpdate(sessionId, { $set: { treatmentPlanId: plan._id } });

    console.log('\n5. Prescribing medications and rehab recommendations arrays...');
    const prescribedMedications = [
      { medicine: 'Ibuprofen', dosage: '400 mg', frequency: '2 times daily', duration: '5 days', instructions: 'Take after food' },
      { medicine: 'Gel-Pack Cold Compress', dosage: 'Apply 15 mins', frequency: '3 times daily', duration: '1 week', instructions: 'Apply to lower back' }
    ];

    const prescribedRecommendations = [
      { type: 'Activity', details: 'Avoid heavy lifting and prolonged sitting.' },
      { type: 'Lifestyle', details: 'Maintain proper posture while working.' },
      { type: 'Diet', details: 'Drink at least 3 liters of water daily.' }
    ];

    const draftPayload = {
      assessment: {
        symptoms: 'Lower back pain',
        painLevel: 6,
        mobilityScore: 4,
        observations: 'Stiff lumbar region',
        notes: 'Conducting session'
      },
      treatment: [],
      treatmentNotes: 'None',
      exercises: [],
      prescription: {
        title: 'Lumbar Stiffness Pain Management',
        notes: 'Take all medications with water after food.',
        documentUrl: 'https://apex-clinic.com/docs/rx-robert-928.pdf'
      },
      prescriptions: prescribedMedications,
      recommendations: prescribedRecommendations,
      followUp: {
        required: 'Yes',
        recommended: 'Follow up in 1 week',
        nextVisit: new Date(Date.now() + 7 * 24 * 3600 * 1000)
      },
      notes: 'Session notes.'
    };
    
    console.log('\n6. Completing the clinical session via REST API...');
    const completeRes = await requestJSON('POST', `/sessions/${sessionId}/complete`, draftPayload, therapistToken);
    console.log('Complete Session Response status:', completeRes.status);

    console.log('\n7. Querying patient mobile endpoint /prescriptions/my-prescriptions...');
    const patientRxRes = await requestJSON('GET', '/prescriptions/my-prescriptions', null, patientToken);
    console.log('Get Patient Prescriptions Status:', patientRxRes.status);
    
    const rxList = patientRxRes.body.data || [];
    console.log(`Prescriptions fetched by Patient Mobile App: ${rxList.length}`);

    const latestRx = rxList[0];
    if (!latestRx) {
      console.error('ERROR: No prescription fetched.');
      await mongoose.disconnect();
      return;
    }

    console.log('\n--- Synced Prescription & Recommendations Details ---');
    console.log(`- Title: ${latestRx.title}`);
    console.log(`- Notes: ${latestRx.notes}`);
    console.log(`- Document URL: ${latestRx.documentUrl}`);
    console.log(`- Medications Count: ${latestRx.medications.length}`);
    latestRx.medications.forEach((m, idx) => {
      console.log(`  Medication #${idx + 1}: ${m.name} | ${m.dosage} | ${m.frequency} | ${m.duration} | ${m.instructions}`);
    });
    console.log(`- Recommendations Count: ${latestRx.recommendations ? latestRx.recommendations.length : 0}`);
    if (latestRx.recommendations) {
      latestRx.recommendations.forEach((r, idx) => {
        console.log(`  Recommendation #${idx + 1} (${r.type}): ${r.details}`);
      });
    }
    console.log(`- Home Care Recommendation (back-compat field): ${latestRx.homeCare}`);
    console.log(`- Lifestyle Recommendation (back-compat field): ${latestRx.lifestyle}`);
    console.log(`- Restrictions Recommendation (back-compat field): ${latestRx.restrictions}`);

    const isMatch = latestRx.title === 'Lumbar Stiffness Pain Management' && 
                    latestRx.medications.length === 2 &&
                    latestRx.medications[0].name === 'Ibuprofen' &&
                    latestRx.recommendations.length === 3 &&
                    latestRx.homeCare.startsWith('Avoid heavy lifting') &&
                    latestRx.lifestyle.startsWith('Maintain proper posture') &&
                    latestRx.lifestyle.includes('Drink at least 3 liters');

    if (isMatch) {
      console.log('\nSUCCESS! Array-based Prescriptions & Recommendations synced end-to-end perfectly!');
    } else {
      console.error('ERROR: Synced prescription/recommendations fields mismatch.');
    }

    await mongoose.disconnect();
  } catch (err) {
    console.error('Error during test:', err);
    await mongoose.disconnect();
  }
};

run();
