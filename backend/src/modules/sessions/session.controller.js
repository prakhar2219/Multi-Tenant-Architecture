const ClinicalSession = require('../../models/ClinicalSession');
const Appointment = require('../../models/Appointment');
const Notification = require('../../models/Notification');
const Visit = require('../../models/Visit');
const Exercise = require('../../models/Exercise');
const Prescription = require('../../models/Prescription');

// @desc    Start/Create a clinical session for an appointment
// @route   POST /api/v1/sessions
// @access  Private (Therapist only)
exports.startSession = async (req, res, next) => {
  const { appointmentId } = req.body;

  try {
    if (!appointmentId) {
      return res.status(400).json({ success: false, error: 'Please provide an appointmentId' });
    }

    // Find the appointment
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ success: false, error: 'Appointment not found' });
    }

    // Verify it is assigned to this therapist
    if (appointment.therapist.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized: This appointment is assigned to another therapist' });
    }

    // Verify it is checked in
    if (appointment.checkInStatus !== 'CHECKED_IN') {
      return res.status(400).json({ success: false, error: 'Cannot start session for an appointment that has not been checked in' });
    }

    // Verify session not already completed/started
    if (appointment.sessionStatus !== 'NOT_STARTED') {
      // Find existing session if in progress
      const existingSession = await ClinicalSession.findOne({ appointmentId, status: 'IN_PROGRESS' });
      if (existingSession) {
        return res.status(200).json({ success: true, data: existingSession, message: 'Session is already in progress' });
      }
      return res.status(400).json({ success: false, error: 'Session is already completed or in progress' });
    }

    // Find active treatment plan for the patient
    const TreatmentPlan = require('../../models/TreatmentPlan');
    const activePlan = await TreatmentPlan.findOne({
      clinic: req.user.clinic,
      patientId: appointment.patient,
      status: 'ACTIVE'
    });

    // Create session
    const session = await ClinicalSession.create({
      clinic: req.user.clinic,
      appointmentId,
      patientId: appointment.patient,
      therapistId: appointment.therapist,
      branchId: appointment.branch,
      treatmentPlanId: activePlan ? activePlan._id : null,
      startedAt: new Date(),
      status: 'IN_PROGRESS'
    });

    // Update appointment
    appointment.sessionStatus = 'IN_PROGRESS';
    appointment.status = 'In Session';
    await appointment.save();

    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Update/Save session progress
// @route   PATCH /api/v1/sessions/:id
// @access  Private (Therapist only)
exports.updateSession = async (req, res, next) => {
  try {
    let session = await ClinicalSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, error: 'Clinical Session not found' });
    }

    // Verify therapist
    if (session.therapistId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized: This session belongs to another therapist' });
    }

    // Verify in progress
    if (session.status !== 'IN_PROGRESS') {
      return res.status(400).json({ success: false, error: 'Cannot update a completed session' });
    }

    // Update session fields
    session = await ClinicalSession.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (req.body.exercises !== undefined && session.treatmentPlanId) {
      const TreatmentPlan = require('../../models/TreatmentPlan');
      await TreatmentPlan.findByIdAndUpdate(session.treatmentPlanId, {
        $set: { exercises: req.body.exercises }
      });
    }

    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Complete clinical session
// @route   POST /api/v1/sessions/:id/complete
// @access  Private (Therapist only)
exports.completeSession = async (req, res, next) => {
  try {
    const session = await ClinicalSession.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ success: false, error: 'Clinical Session not found' });
    }

    // Verify therapist
    if (session.therapistId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Unauthorized' });
    }

    if (session.status !== 'IN_PROGRESS') {
      return res.status(400).json({ success: false, error: 'Session is already completed' });
    }

    // Update session status
    session.status = 'COMPLETED';
    session.completedAt = new Date();
    
    // If request body contains final data, apply it
    if (req.body) {
      const fields = ['assessment', 'treatment', 'exercises', 'notes', 'prescription', 'prescriptions', 'recommendations', 'followUp'];
      fields.forEach(f => {
        if (req.body[f] !== undefined) {
          session[f] = req.body[f];
        }
      });
    }

    await session.save();

    // Update appointment status and auto-generate Visit record
    const appointment = await Appointment.findById(session.appointmentId)
      .populate('therapist')
      .populate('patient')
      .populate('branch');

    if (appointment) {
      appointment.status = 'Completed';
      appointment.sessionStatus = 'COMPLETED';
      await appointment.save();

      // Create a Visit entry automatically linked to this session
      const rand = Math.floor(1000 + Math.random() * 9000);
      const visitId = `VIS-${rand}`;
      const startStr = appointment.startTime || "10:00";
      const endStr = appointment.endTime || appointment.startTime || "10:30";
      const visitType = appointment.therapist?.role?.toLowerCase().includes('chiro') ? 'Chiropractic Adjustment' : 'Physiotherapy Session';

      const TreatmentPlan = require('../../models/TreatmentPlan');
      const plan = session.treatmentPlanId ? await TreatmentPlan.findById(session.treatmentPlanId) : null;
      const planTitle = plan ? plan.diagnosis : (appointment.patient?.treatmentPlan?.condition || 'Rehabilitation Care');

      await Visit.create({
        clinic: session.clinic,
        visitId,
        patient: session.patientId,
        appointment: session.appointmentId,
        therapist: session.therapistId,
        branch: session.branchId,
        treatmentPlanId: session.treatmentPlanId || null,
        date: appointment.date,
        startTime: startStr,
        endTime: endStr,
        visitType,
        status: 'Completed',
        bodyArea: session.assessment?.symptoms || 'Lower Back',
        clinicalAssessment: session.assessment?.notes || 'Clinical progress check',
        treatmentProvided: session.treatment && session.treatment.length > 0 ? session.treatment.map(t => t.name).join(', ') : 'Therapy & rehabilitation',
        description: session.treatmentNotes || (session.treatment && session.treatment.length > 0 ? session.treatment.map(t => `${t.name} (${t.duration} min)`).join(', ') : 'Therapy and rehabilitation performed.'),
        duration: session.treatment ? session.treatment.reduce((sum, t) => sum + (t.duration || 0), 0) : 30,
        exercisesAssignedCount: session.exercises?.length || 0,
        treatmentPlanTitle: planTitle,
        followUp: session.followUp?.recommended || 'Continue exercises',
        finalNotes: session.notes || 'Patient tolerated treatment well.',
        invoiceAmount: appointment.appointmentFee || 0,
        invoiceStatus: appointment.paymentStatus || 'Paid'
      });
    }

    // Sync active TreatmentPlan exercises and the Exercise collection
    if (session.treatmentPlanId) {
      const TreatmentPlan = require('../../models/TreatmentPlan');
      await TreatmentPlan.findByIdAndUpdate(session.treatmentPlanId, {
        $set: { exercises: session.exercises }
      });
    }

    if (session.exercises && session.exercises.length > 0) {
      const activeTitles = session.exercises.map(ex => ex.title);
      // Clean up exercises that are no longer assigned
      await Exercise.deleteMany({ patient: session.patientId, title: { $nin: activeTitles } });

      for (const ex of session.exercises) {
        const existing = await Exercise.findOne({ patient: session.patientId, title: ex.title });
        if (existing) {
          // Update details
          existing.description = ex.description || ex.instructions || 'Perform as instructed';
          existing.videoUrl = ex.videoUrl || '';
          existing.duration = ex.duration || 5;
          existing.difficulty = ex.difficulty || 'Medium';
          existing.repetitions = ex.repetitions || '10';
          existing.sets = ex.sets || 3;
          existing.restTime = ex.restTime || '30 sec';
          existing.equipment = ex.equipment || 'None';
          existing.frequency = ex.frequency || 'Daily';
          await existing.save();
        } else {
          // Create new
          await Exercise.create({
            clinic: session.clinic,
            patient: session.patientId,
            assignedBy: session.therapistId,
            title: ex.title,
            description: ex.description || ex.instructions || 'Perform as instructed',
            videoUrl: ex.videoUrl || '',
            duration: ex.duration || 5,
            difficulty: ex.difficulty || 'Medium',
            repetitions: ex.repetitions || '10',
            sets: ex.sets || 3,
            restTime: ex.restTime || '30 sec',
            equipment: ex.equipment || 'None',
            frequency: ex.frequency || 'Daily'
          });
        }
      }
    } else {
      // Clear exercises if none assigned
      await Exercise.deleteMany({ patient: session.patientId });
    }

    // Auto-create prescription in the Prescription collection
    if ((session.prescriptions && session.prescriptions.length > 0) || (session.prescription && session.prescription.title)) {
      const rxRand = Math.floor(1000 + Math.random() * 9000);
      const todayString = new Date().toISOString().split('T')[0];
      const prescriptionId = `RXN-${todayString}-${rxRand}`;

      let medications = [];
      if (session.prescriptions && session.prescriptions.length > 0) {
        medications = session.prescriptions.map(p => ({
          name: p.medicine,
          dosage: p.dosage || '',
          frequency: p.frequency || '',
          duration: p.duration || '',
          instructions: p.instructions || ''
        }));
      } else if (session.prescription?.medications) {
        medications = session.prescription.medications;
      }

      let homeCare = '';
      let lifestyle = '';
      let restrictions = '';
      
      if (session.recommendations && Array.isArray(session.recommendations) && session.recommendations.length > 0) {
        homeCare = session.recommendations
          .filter(r => r.type === 'Home-care' || r.type === 'Activity')
          .map(r => r.details)
          .join('\n');
        lifestyle = session.recommendations
          .filter(r => r.type === 'Lifestyle' || r.type === 'Diet')
          .map(r => r.details)
          .join('\n');
        restrictions = session.recommendations
          .filter(r => r.type === 'Restrictions' || r.type === 'Physical restrictions')
          .map(r => r.details)
          .join('\n');
      } else if (session.recommendations) {
        homeCare = session.recommendations.homeCare || '';
        lifestyle = session.recommendations.lifestyle || '';
        restrictions = session.recommendations.restrictions || '';
      }

      await Prescription.create({
        clinic: session.clinic,
        patient: session.patientId,
        therapist: session.therapistId,
        prescriptionId,
        title: session.prescription?.title || 'Session Prescription',
        date: new Date(),
        duration: '7 days',
        status: 'Active',
        notes: session.prescription?.notes || '',
        medications,
        documentUrl: session.prescription?.documentUrl || '',
        homeCare,
        lifestyle,
        restrictions,
        recommendations: session.recommendations || []
      });
    }

    // Create notifications for the patient
    // 1. Session Completed notification
    await Notification.create({
      clinic: session.clinic,
      recipient: session.patientId,
      recipientType: 'Patient',
      message: 'Your treatment session has been completed. Your updated information is available in CareStack.',
      type: 'Appointment',
      status: 'Unread'
    });

    // 2. Prescription notification (if added)
    if ((session.prescriptions && session.prescriptions.length > 0) || (session.prescription && session.prescription.title)) {
      await Notification.create({
        clinic: session.clinic,
        recipient: session.patientId,
        recipientType: 'Patient',
        message: 'A new prescription has been added to your account.',
        type: 'FollowUp',
        status: 'Unread'
      });
    }

    // 3. Recommendation notification (if recommendations exist)
    if ((session.recommendations && session.recommendations.length > 0) || (session.recommendations && (session.recommendations.homeCare || session.recommendations.lifestyle || session.recommendations.restrictions))) {
      await Notification.create({
        clinic: session.clinic,
        recipient: session.patientId,
        recipientType: 'Patient',
        message: 'Your therapist has added new recommendations.',
        type: 'FollowUp',
        status: 'Unread'
      });
    }

    // 4. Follow-up notification (if required)
    if (session.followUp && session.followUp.required === 'Yes' && session.followUp.nextVisit) {
      const formattedDate = new Date(session.followUp.nextVisit).toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      await Notification.create({
        clinic: session.clinic,
        recipient: session.patientId,
        recipientType: 'Patient',
        message: `Your therapist has recommended a follow-up appointment for you on ${formattedDate}.`,
        type: 'FollowUp',
        status: 'Unread'
      });
    }

    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Get session details by ID
// @route   GET /api/v1/sessions/:id
// @access  Private (Staff only)
exports.getSessionDetails = async (req, res, next) => {
  try {
    const session = await ClinicalSession.findById(req.params.id)
      .populate('patientId', 'name email dob gender phone patientId')
      .populate('therapistId', 'name role')
      .populate('branchId', 'name');

    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};

// @desc    Get session details by Appointment ID
// @route   GET /api/v1/sessions/appointment/:appointmentId
// @access  Private (Staff/Patient)
exports.getSessionByAppointment = async (req, res, next) => {
  try {
    const session = await ClinicalSession.findOne({ appointmentId: req.params.appointmentId })
      .populate('patientId', 'name email dob gender phone patientId')
      .populate('therapistId', 'name role')
      .populate('branchId', 'name');

    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found for this appointment' });
    }

    res.status(200).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
};
// End of Session Controller logic
