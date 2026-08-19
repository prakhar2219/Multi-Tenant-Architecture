const mongoose = require('mongoose');

async function testCompleteSession() {
  try {
    await mongoose.connect('mongodb://localhost:27017/multi_tenant_clinic');
    console.log('Connected to MongoDB');

    // Register all schemas to avoid lookup errors
    require('./src/models/User');
    require('./src/models/Branch');
    require('./src/models/Patient');
    require('./src/models/Clinic');
    const ClinicalSession = require('./src/models/ClinicalSession');
    const Appointment = require('./src/models/Appointment');
    const Visit = require('./src/models/Visit');
    const Exercise = require('./src/models/Exercise');
    const Prescription = require('./src/models/Prescription');

    const activeSession = await ClinicalSession.findOne({ status: 'IN_PROGRESS' });
    if (!activeSession) {
      console.log('No active session in progress.');
      await mongoose.connection.close();
      return;
    }

    console.log(`Found active session in progress: ${activeSession._id} for patient ${activeSession.patientId}`);

    // Mock therapist request user
    const req = {
      user: {
        id: activeSession.therapistId.toString(),
        clinic: activeSession.clinic.toString()
      },
      params: {
        id: activeSession._id.toString()
      },
      body: {
        assessment: {
          symptoms: "Back pain",
          painLevel: 5,
          mobilityScore: 5,
          observations: "Observations",
          notes: "Notes"
        },
        treatment: [],
        treatmentNotes: "Treatment notes",
        treatmentSummary: {
          overallResponse: "Good"
        },
        exercises: [],
        prescriptions: [],
        recommendations: [],
        prescription: {
          title: "",
          notes: "",
          medications: []
        },
        followUp: {
          required: "No",
          recommended: "",
          nextVisit: null
        },
        notes: "Notes"
      }
    };

    const res = {
      status(code) {
        console.log(`Response Code: ${code}`);
        return this;
      },
      json(obj) {
        console.log('Response JSON:', JSON.stringify(obj, null, 2));
      }
    };

    const next = (err) => {
      console.error('Next middleware called with error:', err);
    };

    const sessionController = require('./src/modules/sessions/session.controller');
    await sessionController.completeSession(req, res, next);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error during test execution:', error);
  }
}

testCompleteSession();
