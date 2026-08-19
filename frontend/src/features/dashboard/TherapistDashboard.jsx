import React from 'react';
import { useAppContext } from '../../context/AppContext';

export default function TherapistDashboard() {
  const {
    currentView, setCurrentView,
    appointments, patients,
    selectedPatient, setSelectedPatient,
    patientFileTab, setPatientFileTab,
    patientAllergies, setPatientAllergies,
    patientMedications, setPatientMedications,
    patientInjuries, setPatientInjuries,
    patientClinicalInfo, setPatientClinicalInfo,
    patientSmoking, setPatientSmoking,
    patientAlcohol, setPatientAlcohol,
    patientHeight, setPatientHeight,
    patientWeight, setPatientWeight,
    patientSurgeries, setPatientSurgeries,
    patientMedicalConditions, setPatientMedicalConditions,
    newDocTitle, setNewDocTitle,
    newDocUrl, setNewDocUrl,
    docUploadFile, setDocUploadFile,
    planCondition, setPlanCondition,
    planGoals, setPlanGoals,
    planApproach, setPlanApproach,
    planFrequency, setPlanFrequency,
    planDuration, setPlanDuration,
    planStatus, setPlanStatus,
    planPlannedSessions, setPlanPlannedSessions,
    patientProgress, setPatientProgress,
    patientExercises, setPatientExercises,
    patientPrescriptions, setPatientPrescriptions,
    prescTitle, setPrescTitle,
    prescDuration, setPrescDuration,
    prescStatus, setPrescStatus,
    prescNotes, setPrescNotes,
    prescDocUrl, setPrescDocUrl,
    prescUploadFile, setPrescUploadFile,
    prescMedications, setPrescMedications,
    newExTitle, setNewExTitle,
    newExDesc, setNewExDesc,
    newExVideoUrl, setNewExVideoUrl,
    newExReps, setNewExReps,
    newExFreq, setNewExFreq,
    newExDuration, setNewExDuration,
    newExDifficulty, setNewExDifficulty,
    newProgressPain, setNewProgressPain,
    newProgressMobility, setNewProgressMobility,
    newProgressRecovery, setNewProgressRecovery,
    newProgressNotes, setNewProgressNotes,
    newBillPatient, setNewBillPatient,
    newBillAmount, setNewBillAmount,
    newBillDesc, setNewBillDesc,
    selectedRequest, setSelectedRequest,
    selectedRequestSlots, setSelectedRequestSlots,
    selectedSlotTime, setSelectedSlotTime,
    rejectionReasonText, setRejectionReasonText,
    rejectionSuggestions, setRejectionSuggestions,
    activeConductAppointmentId, setActiveConductAppointmentId,
    sessionStep, setSessionStep,
    activeSessionNotes, setActiveSessionNotes,
    therapistApptSubTab, setTherapistApptSubTab,
    therapistUpcomingAppts,
    therapistCompletedAppts,
    fetchTherapistAppointments,
    handleStartSession,
    activeSession, setActiveSession,
    activeTreatmentPlan, setActiveTreatmentPlan,
    fetchActiveTreatmentPlan,
    handleCreateTreatmentPlan,
    handleUpdateTreatmentPlan,
    handleEndTreatmentPlan,
    activeComplaint, setActiveComplaint,
    activePainLevel, setActivePainLevel,
    activeMobilityScore, setActiveMobilityScore,
    activeRecoveryPercentage, setActiveRecoveryPercentage,
    activePatientReports, setActivePatientReports,
    activeAssessmentNotes, setActiveAssessmentNotes,
    activeTreatmentProvided, setActiveTreatmentProvided,
    activeTreatmentNotes, setActiveTreatmentNotes,
    activeSessionTreatments, setActiveSessionTreatments,
    activeTreatmentOverallResponse, setActiveTreatmentOverallResponse,
    activeFollowUpRequired, setActiveFollowUpRequired,
    activeFollowUpRecommended, setActiveFollowUpRecommended,
    activeHomeCare, setActiveHomeCare,
    activeLifestyle, setActiveLifestyle,
    activeRestrictions, setActiveRestrictions,
    activePrescriptions, setActivePrescriptions,
    activeRecommendations, setActiveRecommendations,
    activeNextVisit, setActiveNextVisit,
    activeAffectedArea, setActiveAffectedArea,
    activePatientResponse, setActivePatientResponse,
    activePastSurgeries, setActivePastSurgeries,
    activeSmoking, setActiveSmoking,
    activeAlcohol, setActiveAlcohol,
    activeAllergies, setActiveAllergies,
    activeCurrentMedications, setActiveCurrentMedications,
    appointmentRequests, setAppointmentRequests,
    caExerciseTemplates,
    user,
    apiFetch,
    showToast,
    
    // Handlers
    handleViewPatientDetails,
    handleSaveClinicalProfile,
    handleSaveTreatmentPlan,
    handleAddMedicalDoc,
    handleAddPrescriptionMedication,
    handleRemovePrescriptionMedication,
    handlePrescriptionMedicationChange,
    handleSavePrescription,
    handleDeletePrescription,
    handleTogglePrescriptionStatus,
    handlePrescribeExercise,
    handleAddProgressLog,
    handleUpdateApptStatus,
    handlePayCash,
    handleAuthorizeException,
    handleSaveSessionProgress,
    handleCompleteSession,
    handleAcceptRequest,
    handleRejectRequest,
    handleCreateAppointment,
    handleCreatePayment,
    handleSelectRequest,
    formatTime12h
  } = useAppContext();

  const getFallbackAppts = () => [];

  const handleUploadSessionDocument = async () => {
    if (!sessionDocFile) {
      showToast('Please select a file to upload first.');
      return;
    }
    if (!sessionDocTitle.trim()) {
      showToast('Please enter a document title.');
      return;
    }
    const sessionAppt = appointments.find(a => a._id === activeConductAppointmentId) || {};
    const sessionPatient = activeSession?.patient || sessionAppt.patient;
    const patientId = sessionPatient?._id || activeSession?.patientId;
    if (!patientId) {
      showToast('Error: Patient profile not found in active session.');
      return;
    }

    setIsUploadingSessionDoc(true);
    try {
      const formData = new FormData();
      formData.append('document', sessionDocFile);

      const uploadRes = await apiFetch('/patients/upload-document', {
        method: 'POST',
        body: formData
      });

      if (!uploadRes || !uploadRes.url) {
        throw new Error('Upload failed: Did not return file URL');
      }

      const finalUrl = uploadRes.url;
      const currentDocs = sessionPatient?.medicalDocuments || [];
      const newDocs = [...currentDocs, { title: sessionDocTitle.trim(), url: finalUrl }];

      // Update patient in the database
      const res = await apiFetch(`/patients/${patientId}`, {
        method: 'PUT',
        body: JSON.stringify({ medicalDocuments: newDocs })
      });

      // Update local active session state
      setActiveSession({
        ...activeSession,
        patient: res.data
      });

      // Refresh therapist appointments to sync the patient record everywhere
      if (typeof fetchTherapistAppointments === 'function') {
        await fetchTherapistAppointments();
      }

      showToast('Document uploaded and linked to patient file successfully!');
      setSessionDocTitle('');
      setSessionDocFile(null);
      // Clear file input
      const fileInput = document.getElementById('session-doc-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsUploadingSessionDoc(false);
    }
  };

  const [sessionDocTitle, setSessionDocTitle] = React.useState('');
  const [sessionDocFile, setSessionDocFile] = React.useState(null);
  const [isUploadingSessionDoc, setIsUploadingSessionDoc] = React.useState(false);
  const [previewDoc, setPreviewDoc] = React.useState(null);
  const [availSelectedDate, setAvailSelectedDate] = React.useState(new Date());
  const [selectedAppt, setSelectedAppt] = React.useState(null);
  const [sessionApptExercises, setSessionApptExercises] = React.useState([]);
  const [isEditingPlan, setIsEditingPlan] = React.useState(false);
  const [isCreatingPlan, setIsCreatingPlan] = React.useState(false);
  const [planFormStartDate, setPlanFormStartDate] = React.useState('');
  const [planFormEndDate, setPlanFormEndDate] = React.useState('');
  const [planFormDiagnosis, setPlanFormDiagnosis] = React.useState('');
  const [planFormGoals, setPlanFormGoals] = React.useState([]);
  const [planFormApproaches, setPlanFormApproaches] = React.useState([]);
  const [planFormPlannedSessions, setPlanFormPlannedSessions] = React.useState(12);
  const [newGoalText, setNewGoalText] = React.useState('');
  const [newApproachText, setNewApproachText] = React.useState('');

  const [showTreatmentModal, setShowTreatmentModal] = React.useState(false);
  const [editingTreatmentIndex, setEditingTreatmentIndex] = React.useState(null);
  const [treatmentFormName, setTreatmentFormName] = React.useState('');
  const [treatmentFormCategory, setTreatmentFormCategory] = React.useState('Manual Therapy');
  const [treatmentFormDuration, setTreatmentFormDuration] = React.useState(15);
  const [treatmentFormIntensity, setTreatmentFormIntensity] = React.useState('Moderate');
  const [treatmentFormResponse, setTreatmentFormResponse] = React.useState('Good');

  const [showExerciseModal, setShowExerciseModal] = React.useState(false);
  const [editingExerciseIndex, setEditingExerciseIndex] = React.useState(null);
  const [exerciseFormTitle, setExerciseFormTitle] = React.useState('');
  const [exerciseFormDesc, setExerciseFormDesc] = React.useState('');
  const [exerciseFormSets, setExerciseFormSets] = React.useState(3);
  const [exerciseFormReps, setExerciseFormReps] = React.useState('10');
  const [exerciseFormRestTime, setExerciseFormRestTime] = React.useState('30 sec');
  const [exerciseFormEquipment, setExerciseFormEquipment] = React.useState('None');
  const [exerciseFormDifficulty, setExerciseFormDifficulty] = React.useState('Medium');
  const [exerciseFormFrequency, setExerciseFormFrequency] = React.useState('Daily');
  const [exerciseFormDuration, setExerciseFormDuration] = React.useState(5);
  const [exerciseFormVideoUrl, setExerciseFormVideoUrl] = React.useState('');

  const [showMedicationModal, setShowMedicationModal] = React.useState(false);
  const [editingMedicationIndex, setEditingMedicationIndex] = React.useState(null);
  const [medicationFormName, setMedicationFormName] = React.useState('');
  const [medicationFormDosage, setMedicationFormDosage] = React.useState('');
  const [medicationFormFrequency, setMedicationFormFrequency] = React.useState('');
  const [medicationFormDuration, setMedicationFormDuration] = React.useState('');
  const [medicationFormInstructions, setMedicationFormInstructions] = React.useState('');

  const [showRecommendationModal, setShowRecommendationModal] = React.useState(false);
  const [editingRecommendationIndex, setEditingRecommendationIndex] = React.useState(null);
  const [recommendationFormType, setRecommendationFormType] = React.useState('Activity');
  const [recommendationFormDetails, setRecommendationFormDetails] = React.useState('');

  const [patientPastVisits, setPatientPastVisits] = React.useState([]);
  const [loadingVisits, setLoadingVisits] = React.useState(false);
  const [viewingPastVisit, setViewingPastVisit] = React.useState(null);

  React.useEffect(() => {
    const isMock = activeConductAppointmentId?.toString().startsWith('mock-') || activeConductAppointmentId?.toString().startsWith('demo-');
    const patientId = activeSession?.patient?._id || (appointments.find(a => a._id === activeConductAppointmentId) || mockAppts.find(a => a._id === activeConductAppointmentId) || getFallbackAppts().find(a => a._id === activeConductAppointmentId) || {}).patient?._id;
    
    if (!patientId || isMock) {
      if (isMock) {
        setPatientPastVisits([
          {
            date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
            therapist: { name: 'Dr. James Carter', role: 'Physiotherapist' },
            description: 'Improved mobility.',
            finalNotes: 'Recommended continued strengthening.',
            bodyArea: 'Lower Back',
            clinicalAssessment: 'Lumbar spine extension improved by 15 degrees. Flexion causes mild tightness.',
            treatmentProvided: 'Manual therapy, dry needling, therapeutic exercises',
            exercisesAssignedCount: 3
          }
        ]);
      } else {
        setPatientPastVisits([]);
      }
      return;
    }
    
    const fetchVisits = async () => {
      setLoadingVisits(true);
      try {
        const res = await apiFetch(`/visits?patient=${patientId}`);
        const completedVisits = (res.data || []).filter(v => v.status === 'Completed' || !v.status);
        setPatientPastVisits(completedVisits);
      } catch (err) {
        console.error("Failed to fetch past visits:", err);
      } finally {
        setLoadingVisits(false);
      }
    };
    
    fetchVisits();
  }, [activeConductAppointmentId, activeSession?.patient?._id, apiFetch]);
  
  const mockAppts = [];

  const [myAvailability, setMyAvailability] = React.useState([]);
  const [loadingAvail, setLoadingAvail] = React.useState(false);
  const [scheduleSelectedDate, setScheduleSelectedDate] = React.useState(new Date());
  const [dayAvailability, setDayAvailability] = React.useState([]);
  const [weeklyAvailability, setWeeklyAvailability] = React.useState([]);
  const [loadingSchedule, setLoadingSchedule] = React.useState(false);
  const [weekOffset, setWeekOffset] = React.useState(0);

  const timeSlots = [
    { start: '09:00', end: '09:30', display: '09:00 AM - 09:30 AM' },
    { start: '09:30', end: '10:00', display: '09:30 AM - 10:00 AM' },
    { start: '10:00', end: '10:30', display: '10:00 AM - 10:30 AM' },
    { start: '10:30', end: '11:00', display: '10:30 AM - 11:00 AM' },
    { start: '11:00', end: '11:30', display: '11:00 AM - 11:30 AM' },
    { start: '11:30', end: '12:00', display: '11:30 AM - 12:00 PM' },
    { start: '12:00', end: '12:30', display: '12:00 PM - 12:30 PM' },
    { start: '12:30', end: '13:00', display: '12:30 PM - 01:00 PM' },
    { start: '13:00', end: '13:30', display: '01:00 PM - 01:30 PM' },
    { start: '13:30', end: '14:00', display: '01:30 PM - 02:00 PM' },
    { start: '14:00', end: '14:30', display: '02:00 PM - 02:30 PM' },
    { start: '14:30', end: '15:00', display: '02:30 PM - 03:00 PM' },
    { start: '15:00', end: '15:30', display: '03:00 PM - 03:30 PM' },
    { start: '15:30', end: '16:00', display: '03:30 PM - 04:00 PM' },
    { start: '16:00', end: '16:30', display: '04:00 PM - 04:30 PM' },
    { start: '16:30', end: '17:00', display: '04:30 PM - 05:00 PM' },
  ];

  const timeGridSlots = [
    { start: '08:00', end: '08:30', display: '08:00 AM' },
    { start: '08:30', end: '09:00', display: '08:30 AM' },
    { start: '09:00', end: '09:30', display: '09:00 AM' },
    { start: '09:30', end: '10:00', display: '09:30 AM' },
    { start: '10:00', end: '10:30', display: '10:00 AM' },
    { start: '10:30', end: '11:00', display: '10:30 AM' },
    { start: '11:00', end: '11:30', display: '11:00 AM' },
    { start: '11:30', end: '12:00', display: '11:30 AM' },
    { start: '12:00', end: '12:30', display: '12:00 PM' },
    { start: '12:30', end: '13:00', display: '12:30 PM' },
    { start: '13:00', end: '13:30', display: '01:00 PM' },
    { start: '13:30', end: '14:00', display: '01:30 PM' },
    { start: '14:00', end: '14:30', display: '02:00 PM' },
    { start: '14:30', end: '15:00', display: '02:30 PM' },
    { start: '15:00', end: '15:30', display: '03:00 PM' },
    { start: '15:30', end: '16:00', display: '03:30 PM' },
    { start: '16:00', end: '16:30', display: '04:00 PM' },
    { start: '16:30', end: '17:00', display: '04:30 PM' },
    { start: '17:00', end: '17:30', display: '05:00 PM' },
    { start: '17:30', end: '18:00', display: '05:30 PM' },
    { start: '18:00', end: '18:30', display: '06:00 PM' },
    { start: '18:30', end: '19:00', display: '06:30 PM' },
  ];

  const formatTimeStr = (time24) => {
    const [h, m] = time24.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  const formatDateStr = (d) => {
    if (!d) return '';
    if (typeof d === 'string') {
      return d.split('T')[0];
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const fetchAvailabilityForDate = async (dateObj) => {
    setLoadingAvail(true);
    try {
      const dateStr = formatDateStr(dateObj);
      const res = await apiFetch(`/therapist/availability?date=${dateStr}`);
      setMyAvailability(res.data);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingAvail(false);
    }
  };

  const fetchDayAvailability = async (dateObj) => {
    try {
      const dateStr = formatDateStr(dateObj);
      const res = await apiFetch(`/therapist/availability?date=${dateStr}`);
      setDayAvailability(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWeeklyAvailability = async () => {
    setLoadingSchedule(true);
    try {
      const res = await apiFetch('/therapist/availability');
      setWeeklyAvailability(res.data);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const getNext7Days = () => {
    const dates = [];
    const today = new Date();
    today.setDate(today.getDate() + (weekOffset * 7));
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const handleToggleSlot = (slot) => {
    const isSelected = myAvailability.some(a => a.startTime === slot.start);
    if (isSelected) {
      setMyAvailability(myAvailability.filter(a => a.startTime !== slot.start));
    } else {
      setMyAvailability([...myAvailability, { startTime: slot.start, endTime: slot.end }]);
    }
  };

  const handleToggleGridSlot = (dateObj, slot) => {
    const dateStr = formatDateStr(dateObj);
    const matchIdx = weeklyAvailability.findIndex(a => {
      const aDateStr = formatDateStr(a.date);
      return aDateStr === dateStr && a.startTime === slot.start;
    });

    if (matchIdx > -1) {
      setWeeklyAvailability(weeklyAvailability.filter((_, idx) => idx !== matchIdx));
    } else {
      setWeeklyAvailability([
        ...weeklyAvailability,
        {
          date: dateStr,
          startTime: slot.start,
          endTime: slot.end
        }
      ]);
    }
  };

  const handleSaveAvailability = async () => {
    setLoadingAvail(true);
    try {
      const dateStr = formatDateStr(availSelectedDate);
      const slotsPayload = myAvailability.map(a => ({ startTime: a.startTime, endTime: a.endTime }));
      await apiFetch('/therapist/availability', {
        method: 'POST',
        body: JSON.stringify({
          date: dateStr,
          slots: slotsPayload
        })
      });
      showToast('Availability saved successfully!');
      fetchAvailabilityForDate(availSelectedDate);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingAvail(false);
    }
  };

  const handleSaveWeeklyAvailability = async () => {
    setLoadingSchedule(true);
    try {
      const datesList = getNext7Days().map(d => formatDateStr(d));
      const payload = weeklyAvailability.map(a => ({
        date: formatDateStr(a.date),
        startTime: a.startTime,
        endTime: a.endTime
      }));

      await apiFetch('/therapist/availability', {
        method: 'POST',
        body: JSON.stringify({
          availability: payload,
          clearDates: datesList
        })
      });
      showToast('Weekly availability schedule updated successfully!');
      fetchWeeklyAvailability();
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingSchedule(false);
    }
  };

  React.useEffect(() => {
    if (currentView === 'therapist-schedule') {
      fetchWeeklyAvailability();
    }
  }, [currentView]);

  React.useEffect(() => {
    if (currentView === 'therapist-appointments' || currentView === 'dashboard') {
      fetchTherapistAppointments();
    }
  }, [currentView]);

  React.useEffect(() => {
    if (currentView === 'therapist-appointments') {
      fetchDayAvailability(scheduleSelectedDate);
    }
  }, [scheduleSelectedDate, currentView, appointments]);

  React.useEffect(() => {
    if (currentView === 'conduct-session' && activeConductAppointmentId) {
      const appt = appointments.find(a => a._id === activeConductAppointmentId) || getFallbackAppts().find(a => a._id === activeConductAppointmentId) || {};
      const pId = appt.patient?._id || appt.patient;
      const isMock = activeConductAppointmentId?.toString().startsWith('mock-') || activeConductAppointmentId?.toString().startsWith('demo-');
      if (pId && !isMock) {
        fetchActiveTreatmentPlan(pId);
      } else {
        // Simulation mode treatment plan prefill matching specs
        setActiveTreatmentPlan({
          _id: 'TP001',
          patientId: pId,
          timeline: {
            startDate: new Date("2026-08-18").toISOString(),
            endDate: new Date("2026-09-29").toISOString()
          },
          diagnosis: appt.treatment || "Chronic Lower Back Pain",
          goals: ["Reduce pain", "Improve mobility", "Increase strength", "Improve daily function"],
          treatmentApproach: ["Manual therapy", "Therapeutic exercises", "Mobility training", "Strengthening"],
          sessionProgress: {
            completed: 5,
            total: 12
          },
          progressPercent: 42,
          status: "ACTIVE"
        });
      }
    }
  }, [currentView, activeConductAppointmentId, appointments]);

  return (
    <>
          {currentView === 'dashboard' && (() => {
  const today = new Date();
  const allTherapistAppts = [...(therapistUpcomingAppts || []), ...(therapistCompletedAppts || [])];
  const todayApptsReal = allTherapistAppts.filter(a => new Date(a.date).toDateString() === today.toDateString());

  const fallbackAppts = getFallbackAppts();

  // Merge real and demo data (giving preference to real data)
  const todayAppts = todayApptsReal.length > 0 ? todayApptsReal : fallbackAppts;
  const upcomingAppts = todayAppts.filter(a => ["Scheduled", "Checked In", "In Progress", "Confirmed"].includes(a.status));
  const completedToday = todayAppts.filter(a => a.status === "Completed");

  // Dynamic calculations for days of the week row
  const getWeekDays = () => {
    const current = new Date();
    const week = [];
    const first = current.getDate() - current.getDay() + (current.getDay() === 0 ? -6 : 1);
    for (let i = 0; i < 7; i++) {
      const d = new Date(current.getFullYear(), current.getMonth(), first + i);
      week.push({
        name: d.toLocaleDateString("en-US", { weekday: "short" }),
        date: d.getDate(),
        isToday: d.toDateString() === new Date().toDateString(),
        rawDate: d
      });
    }
    return week;
  };
  const weekDays = getWeekDays();

  return (
    <div>
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
        <div>
          <h1 style={{ fontSize: '2.1rem', color: 'var(--text-primary)', fontWeight: '700', letterSpacing: '-0.02em' }}>
            Welcome back, {user.name.startsWith('Dr.') ? user.name : 'Dr. ' + user.name} 👋
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
            Here's what's happening in your practice today.
          </p>
        </div>
        
        {/* Right tools: Date Picker Mock */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <span style={{ fontSize: '1rem' }}>📅</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '500' }}>
              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>▼</span>
          </div>
        </div>
      </div>

      {/* METRICS ROW (4 Cards Grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '35px' }}>
        {/* Metric 1 */}
        <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            📅
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Today's Appointments</p>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', fontWeight: '700', marginTop: '2px' }}>{todayAppts.length}</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--secondary)' }}>{upcomingAppts.length} upcoming</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            👥
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Patients</p>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', fontWeight: '700', marginTop: '2px' }}>{patients.length || 128}</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>+5 this month</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            📋
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Completed Sessions</p>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', fontWeight: '700', marginTop: '2px' }}>{completedToday.length || 12}</h3>
            <span style={{ fontSize: '0.75rem', color: 'rgba(139, 92, 246, 0.8)' }}>Today</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            ⌛
          </div>
          <div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pending Actions</p>
            <h3 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', fontWeight: '700', marginTop: '2px' }}>4</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent)', cursor: 'pointer' }}>View tasks →</span>
          </div>
        </div>
      </div>

      {/* MID SECTION (Appointments vs Agenda Calendar) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px', marginBottom: '35px' }}>
        {/* Today's Appointments List */}
        <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: '600' }}>Today's Appointments</h3>
            <span 
              onClick={() => setCurrentView('therapist-appointments')} 
              style={{ color: 'var(--primary)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: '600' }}
            >
              View all
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {todayAppts.map((a, idx) => {
              const patientName = a.patient ? a.patient.name : 'N/A';
              const diagnosis = a.patient?.injuryNotes || 'Physiotherapy';
              const timeStr = formatTime12h(a.startTime);
              
              return (
                <div key={a._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                      {patientName[0] || 'P'}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: '600' }}>{patientName}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{diagnosis}</p>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: '600' }}>{timeStr}</span>
                    <span className={`badge ${
                      a.status === 'Completed' ? 'badge-success' : 
                      a.status === 'In Progress' || a.status === 'In Session' ? 'badge-info' : 
                      a.status === 'Confirmed' ? 'badge-secondary' : 'badge-warning'
                    }`} style={{ fontSize: '0.75rem' }}>
                      {a.status}
                    </span>
                    
                    {/* Action buttons matching status */}
                    {a.status === 'In Progress' || a.status === 'In Session' || a.status === 'Checked In' || a.checkInStatus === 'CHECKED_IN' ? (
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          const isMock = a._id.toString().startsWith('mock-') || a._id.toString().startsWith('demo-');
                          if (isMock) {
                            showToast(`Starting session for mock patient ${patientName} (simulation mode)...`);
                            setActiveConductAppointmentId(a._id);
                            setSessionStep(1);
                            setCurrentView('conduct-session');
                          } else {
                            handleStartSession(a._id);
                          }
                        }}
                        style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                      >
                        Start Session
                      </button>
                    ) : (
                      <div style={{ width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-muted)' }}>
                        ⋮
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '25px', paddingTop: '20px', textAlign: 'center' }}>
            <button 
              className="btn btn-outline" 
              onClick={() => setCurrentView('therapist-appointments')}
              style={{ padding: '10px 20px', width: '100%', fontSize: '0.85rem', gap: '10px' }}
            >
              📅 View Full Schedule
            </button>
          </div>
        </div>

        {/* Upcoming Week Schedule Calendar */}
        <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: '600' }}>Upcoming Schedule</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <select style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', padding: '4px 10px', fontSize: '0.8rem' }} defaultValue="Week">
                <option value="Week">Week</option>
                <option value="Day">Day</option>
              </select>
              <div style={{ display: 'flex', border: '1px solid var(--border-light)', borderRadius: '6px' }}>
                <button style={{ background: 'none', border: 'none', color: 'var(--text-primary)', padding: '4px 8px', cursor: 'pointer' }}>&lt;</button>
                <button style={{ background: 'none', border: 'none', color: 'var(--text-primary)', padding: '4px 8px', cursor: 'pointer' }}>&gt;</button>
              </div>
            </div>
          </div>
          
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '25px' }}>
            {weekDays[0].name} {weekDays[0].date} – {weekDays[6].name} {weekDays[6].date}, {new Date().getFullYear()}
          </p>

          {/* Days row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginBottom: '30px', borderBottom: '1px solid var(--border-light)', paddingBottom: '20px' }}>
            {weekDays.map((w, idx) => (
              <div key={idx} style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', fontWeight: '500' }}>{w.name}</span>
                {w.isToday ? (
                  <div style={{ background: 'var(--secondary)', color: 'var(--text-primary)', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '0.85rem', margin: '6px auto 0 auto' }}>
                    {w.date}
                  </div>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', display: 'block', marginTop: '12px', fontWeight: '600' }}>{w.date}</span>
                )}
              </div>
            ))}
          </div>

          {/* Timeline events */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {todayAppts.slice(0, 3).map((a, idx) => {
              const patientName = a.patient ? a.patient.name : 'N/A';
              const diagnosis = a.patient?.injuryNotes || 'Physiotherapy';
              const timeStr = formatTime12h(a.startTime);
              
              return (
                <div key={a._id} style={{ display: 'flex', gap: '15px' }}>
                  <span style={{ width: '65px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600', paddingTop: '4px' }}>
                    {timeStr}
                  </span>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: a.status === 'Completed' ? 'var(--secondary)' : 'var(--primary)', marginTop: '8px' }}></div>
                    {idx < 2 && <div style={{ width: '1px', flex: 1, background: 'var(--border-light)', margin: '4px 0' }}></div>}
                  </div>
                  
                  <div style={{ flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '600' }}>{patientName}</h4>
                      <span className={`badge ${
                        a.status === 'Completed' ? 'badge-success' : 'badge-info'
                      }`} style={{ scale: '0.85', transformOrigin: 'right' }}>
                        {a.status}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{diagnosis}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '25px', paddingTop: '20px', textAlign: 'center' }}>
            <button 
              className="btn btn-outline" 
              onClick={() => setCurrentView('therapist-appointments')}
              style={{ padding: '10px 20px', width: '100%', fontSize: '0.85rem', gap: '10px' }}
            >
              📅 Go to Schedule
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION (Recent Patients vs Pending Actions) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        {/* Recent Patients */}
        <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: '600' }}>Recent Patients</h3>
            <span 
              onClick={() => setCurrentView('patients')} 
              style={{ color: 'var(--primary)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: '600' }}
            >
              View all
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {(patients.length > 0 ? patients.slice(0, 3) : [
              { _id: "p-1", name: "Robert Anderson", injuryNotes: "Shoulder Pain", lastVisit: "May 14, 2025" },
              { _id: "p-2", name: "Linda Martinez", injuryNotes: "Knee Rehabilitation", lastVisit: "May 13, 2025" },
              { _id: "p-3", name: "William Thompson", injuryNotes: "Neck Pain", lastVisit: "May 12, 2025" }
            ]).map((p, idx) => {
              const lastVisitDate = p.lastVisit || new Date(Date.now() - idx * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              return (
                <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 'bold' }}>
                      {p.name[0]}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '600' }}>{p.name}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.injuryNotes || 'Active Care'}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{lastVisitDate}</span>
                    <span 
                      onClick={() => handleViewPatientDetails(p)} 
                      style={{ color: 'var(--primary)', cursor: 'pointer', fontSize: '1rem' }}
                    >
                      &gt;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pending Actions */}
        <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: '600' }}>Pending Actions</h3>
            <span style={{ color: 'var(--primary)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: '600' }}>
              View all
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                📋
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '600' }}>Complete session notes for 2 patients</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Sarah Johnson, Michael Brown</p>
              </div>
              <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>Due Today</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                ⌛
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '600' }}>Follow up for 1 patient</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>David Wilson</p>
              </div>
              <span className="badge badge-danger" style={{ fontSize: '0.7rem' }}>Due Tomorrow</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)', borderRadius: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                📄
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: '600' }}>Review medical documents</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Emily Davis</p>
              </div>
              <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>Due in 2 days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
})()}

          {currentView === 'therapist-appointments' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                  <h1 style={{ fontSize: '2.2rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Appointments</h1>
                  <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '0.95rem' }}>
                    View and manage your upcoming and completed appointments.
                  </p>
                </div>
              </div>

              {/* Segmented Tab Headers */}
              <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                <button 
                  className={`btn ${therapistApptSubTab === 'upcoming' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => {
                    setTherapistApptSubTab('upcoming');
                    setSelectedAppt(null); // Clear selected on tab change
                  }}
                  style={{ padding: '10px 24px', fontSize: '0.9rem', fontWeight: '600', borderRadius: '10px' }}
                >
                  Upcoming
                </button>
                <button 
                  className={`btn ${therapistApptSubTab === 'completed' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => {
                    setTherapistApptSubTab('completed');
                    setSelectedAppt(null); // Clear selected on tab change
                  }}
                  style={{ padding: '10px 24px', fontSize: '0.9rem', fontWeight: '600', borderRadius: '10px' }}
                >
                  Completed
                </button>
              </div>

              {/* Grid Split Content */}
              <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start', flex: 1 }}>
                
                {/* Left Panel: Appointments Table */}
                <div className="glass-panel" style={{ flex: selectedAppt ? '0 0 65%' : '1 1 100%', padding: '24px', transition: 'all 0.3s ease', overflow: 'hidden' }}>
                  <div className="table-container">
                    <table className="custom-table" style={{ width: '100%' }}>
                      <thead>
                        <tr>
                          <th>Date & Time</th>
                          <th>Patient</th>
                          <th>Type</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(() => {
                          const getPatientAge = (dob) => {
                            if (!dob) return '28 yrs';
                            const birthYear = parseInt(dob.substring(dob.length - 4), 10) || parseInt(dob.substring(0, 4), 10);
                            if (!isNaN(birthYear)) {
                              return `${2026 - birthYear} yrs`;
                            }
                            return '28 yrs';
                          };

                          // Filter database list
                          const realUpcoming = therapistUpcomingAppts || [];
                          const realCompleted = therapistCompletedAppts || [];

                          // Select and filter mock list
                          const combinedMock = [...mockAppts, ...getFallbackAppts()];
                          let filteredMock = [];
                          if (therapistApptSubTab === 'upcoming') {
                            filteredMock = combinedMock.filter(a => !['Completed', 'Cancelled', 'REJECTED'].includes(a.status));
                          } else {
                            filteredMock = combinedMock.filter(a => ['Completed', 'Cancelled'].includes(a.status));
                          }

                          // Select real list
                          const realList = therapistApptSubTab === 'upcoming' ? realUpcoming : realCompleted;

                          // Combine list
                          const combined = [...realList, ...filteredMock];

                          // Sort by date & time
                          const sortedAppts = combined.sort((a, b) => {
                            const dateA = new Date(a.date);
                            const dateB = new Date(b.date);
                            if (dateA.getTime() !== dateB.getTime()) {
                              return therapistApptSubTab === 'upcoming' ? dateA - dateB : dateB - dateA;
                            }
                            return therapistApptSubTab === 'upcoming' 
                              ? a.startTime.localeCompare(b.startTime)
                              : b.startTime.localeCompare(a.startTime);
                          });

                          return sortedAppts.map((a) => {
                            const isMock = a._id.toString().startsWith('mock-') || a._id.toString().startsWith('demo-');
                            const patientObj = a.patient || {};
                            const patientName = patientObj.name || 'N/A';
                            const patientId = patientObj.patientId || 'P10000';
                            const dob = patientObj.dob || '';
                            const gender = patientObj.gender || 'Female';
                            
                            // Type of visit
                            const visitType = a.treatment || a.notes || 'Follow-up';

                            // Format Date
                            const apptDate = new Date(a.date);
                            const dateString = apptDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                            const timeString = formatTime12h(a.startTime);

                            // Initials for avatar bubble
                            const initials = patientName
                              .split(' ')
                              .map(n => n[0])
                              .join('')
                              .substring(0, 2)
                              .toUpperCase();

                            return (
                              <tr 
                                key={a._id}
                                style={{ 
                                  cursor: 'pointer',
                                  background: selectedAppt && selectedAppt._id === a._id ? 'rgba(13, 148, 136, 0.05)' : 'transparent',
                                  transition: 'background-color 0.2s'
                                }}
                                onClick={() => setSelectedAppt(a)}
                              >
                                <td>
                                  <div style={{ fontWeight: '700', fontSize: '0.92rem', color: 'var(--text-primary)' }}>{dateString}</div>
                                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: '500' }}>
                                    {timeString}
                                  </div>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ 
                                      width: '38px', 
                                      height: '38px', 
                                      borderRadius: '50%', 
                                      background: 'linear-gradient(135deg, var(--primary) 0%, #0d9488 100%)', 
                                      color: '#ffffff', 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      justifyContent: 'center', 
                                      fontSize: '0.88rem', 
                                      fontWeight: '700',
                                      boxShadow: 'var(--shadow-sm)'
                                    }}>
                                      {initials}
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: '700', fontSize: '0.92rem', color: 'var(--text-primary)' }}>{patientName}</div>
                                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: '500' }}>
                                        {patientId} • {getPatientAge(dob)} • {gender[0].toUpperCase()}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span style={{ fontWeight: '600', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    {visitType.length > 25 ? visitType.substring(0, 22) + '...' : visitType}
                                  </span>
                                </td>
                                <td>
                                  <span className={`badge ${
                                    a.status === 'Completed' || a.status === 'Completed' ? 'badge-success' : 
                                    a.status === 'Checked In' || a.status === 'Checked In' ? 'badge-info' : 
                                    a.status === 'In Session' || a.status === 'In Session' ? 'badge-secondary' : 
                                    a.status === 'Cancelled' || a.status === 'Missed' ? 'badge-danger' : 
                                    a.status === 'REQUESTED' ? 'badge-warning' : 'badge-warning'
                                  }`} style={{ fontSize: '0.78rem', padding: '5px 12px', fontWeight: '600' }}>
                                    {a.status === 'REQUESTED' ? 'Pending' : (a.status === 'Checked In' ? 'Checked In' : a.status)}
                                  </span>
                                </td>
                                <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                    <button
                                      className="btn btn-outline"
                                      onClick={() => setSelectedAppt(a)}
                                      style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '8px', fontWeight: '600' }}
                                    >
                                      View
                                    </button>
                                    {(a.checkInStatus === 'CHECKED_IN' || a.status === 'Checked In' || isMock) && a.status !== 'Completed' && a.status !== 'Cancelled' && a.status !== 'REJECTED' && (
                                      <button
                                        className="btn btn-primary"
                                        onClick={() => {
                                          if (isMock) {
                                            showToast(`Starting session for mock patient ${patientName} (simulation mode)...`);
                                            setActiveConductAppointmentId(a._id);
                                            setSessionStep(1);
                                            setCurrentView('conduct-session');
                                          } else {
                                            handleStartSession(a._id);
                                          }
                                        }}
                                        style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '8px', fontWeight: '600' }}
                                      >
                                        Start Session
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          });
                        })()}
                        {((therapistApptSubTab === 'upcoming' ? (therapistUpcomingAppts || []) : (therapistCompletedAppts || [])).length === 0 && 
                          mockAppts.filter(a => therapistApptSubTab === 'upcoming' ? !['Completed', 'Cancelled', 'REJECTED'].includes(a.status) : ['Completed', 'Cancelled'].includes(a.status)).length === 0) && (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '40px 0', fontSize: '0.95rem' }}>
                              No appointments found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right Panel: Drawer details view */}
                {selectedAppt && (
                  <div className="glass-panel" style={{ 
                    flex: '0 0 35%', 
                    padding: '24px', 
                    border: '1px solid var(--border-light)', 
                    borderRadius: '16px',
                    boxShadow: 'var(--shadow-md)',
                    maxHeight: 'calc(100vh - 200px)',
                    overflowY: 'auto',
                    position: 'sticky',
                    top: '20px',
                    transition: 'all 0.3s ease'
                  }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <span className={`badge ${
                        selectedAppt.status === 'Completed' ? 'badge-success' : 
                        selectedAppt.status === 'Checked In' ? 'badge-info' : 
                        selectedAppt.status === 'In Session' ? 'badge-secondary' : 
                        selectedAppt.status === 'Cancelled' || selectedAppt.status === 'Missed' ? 'badge-danger' : 'badge-warning'
                      }`} style={{ fontSize: '0.8rem', padding: '5px 12px', fontWeight: '600' }}>
                        {selectedAppt.status === 'REQUESTED' ? 'Pending' : (selectedAppt.status === 'Checked In' ? 'Checked In' : selectedAppt.status)}
                      </span>
                      <button 
                        onClick={() => setSelectedAppt(null)}
                        style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      >
                        ✕
                      </button>
                    </div>

                    <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '16px', fontWeight: '500' }}>
                      Requested on {new Date(selectedAppt.requestedAt || selectedAppt.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at {selectedAppt.requestedAt ? new Date(selectedAppt.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:15 AM'}
                    </div>

                    {/* Patient Header Card */}
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '20px', marginBottom: '20px' }}>
                      <div style={{ 
                        width: '50px', 
                        height: '50px', 
                        borderRadius: '50%', 
                        background: 'linear-gradient(135deg, var(--primary) 0%, #0d9488 100%)', 
                        color: '#ffffff', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: '1.1rem', 
                        fontWeight: '700',
                        boxShadow: 'var(--shadow-sm)'
                      }}>
                        {(selectedAppt.patient?.name || 'N/A').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>{selectedAppt.patient?.name}</h3>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: '500' }}>
                          {(() => {
                            const getPatientAge = (dob) => {
                              if (!dob) return '28 yrs';
                              const birthYear = parseInt(dob.substring(dob.length - 4), 10) || parseInt(dob.substring(0, 4), 10);
                              if (!isNaN(birthYear)) {
                                return `${2026 - birthYear} yrs`;
                              }
                              return '28 yrs';
                            };
                            return `ID: ${selectedAppt.patient?.patientId || 'P10024'} • ${getPatientAge(selectedAppt.patient?.dob)} • ${selectedAppt.patient?.gender || 'Female'}`;
                          })()}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px', fontWeight: '500' }}>
                          {selectedAppt.patient?.phone || '+1 (555) 123-4567'}
                        </div>
                      </div>
                    </div>

                    {/* Sections */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      
                      {/* Appt Info */}
                      <div>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: '700' }}>
                          Appointment Information
                        </h4>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
                          <div>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Date:</span>{' '}
                            <strong style={{ color: 'var(--text-primary)' }}>
                              {new Date(selectedAppt.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                            </strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Time:</span>{' '}
                            <strong style={{ color: 'var(--text-primary)' }}>
                              {formatTime12h(selectedAppt.startTime)} - {formatTime12h(selectedAppt.endTime || selectedAppt.startTime)} ({selectedAppt.duration || 30} min)
                            </strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Type:</span>{' '}
                            <strong style={{ color: 'var(--text-primary)' }}>{selectedAppt.treatment || selectedAppt.notes || 'Follow-up'}</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Therapist:</span>{' '}
                            <strong style={{ color: 'var(--text-primary)' }}>{selectedAppt.therapist?.name || user.name}</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>Branch:</span>{' '}
                            <strong style={{ color: 'var(--text-primary)' }}>{selectedAppt.branch?.name || 'CareStack Clinic Office'}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Reason for Visit */}
                      <div>
                        <h4 style={{ margin: '0 0 8px 0', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: '700' }}>
                          Reason for Visit
                        </h4>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                          {selectedAppt.notes || 'Routine consultation and therapy progress assessment.'}
                        </p>
                      </div>

                      {/* Diagnostic Notes */}
                      {selectedAppt.patient?.injuryNotes && (
                        <div>
                          <h4 style={{ margin: '0 0 8px 0', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: '700' }}>
                            Notes (Patient Profile)
                          </h4>
                          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                            {selectedAppt.patient.injuryNotes}
                          </p>
                        </div>
                      )}

                      {/* Start Session Action Button */}
                      {(selectedAppt.checkInStatus === 'CHECKED_IN' || selectedAppt.status === 'Checked In' || selectedAppt._id.toString().startsWith('mock-') || selectedAppt._id.toString().startsWith('demo-')) && selectedAppt.status !== 'Completed' && selectedAppt.status !== 'Cancelled' && selectedAppt.status !== 'REJECTED' && (
                        <button
                          className="btn btn-primary"
                          onClick={() => {
                            const isMock = selectedAppt._id.toString().startsWith('mock-') || selectedAppt._id.toString().startsWith('demo-');
                            if (isMock) {
                              showToast(`Starting session for mock patient ${selectedAppt.patient?.name || 'Lisa Anderson'} (simulation mode)...`);
                              setActiveConductAppointmentId(selectedAppt._id);
                              setSessionStep(1);
                              setCurrentView('conduct-session');
                            } else {
                              handleStartSession(selectedAppt._id);
                            }
                          }}
                          style={{ width: '100%', padding: '12px', fontSize: '0.95rem', fontWeight: '700', borderRadius: '10px', marginTop: '10px' }}
                        >
                          Start Session
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {currentView === 'conduct-session' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              {/* Session Header */}
              {(() => {
                const sessionAppt = appointments.find(a => a._id === activeConductAppointmentId) || mockAppts.find(a => a._id === activeConductAppointmentId) || getFallbackAppts().find(a => a._id === activeConductAppointmentId) || {};
                const sessionPatient = activeSession?.patient || sessionAppt.patient || {};
                const isMock = activeConductAppointmentId?.toString().startsWith('mock-') || activeConductAppointmentId?.toString().startsWith('demo-');

                const handleLocalSaveProgress = () => {
                  if (isMock) {
                    showToast("Progress saved (simulation)!");
                  } else if (activeSession) {
                    handleSaveSessionProgress(activeSession._id, {
                      assessment: {
                        symptoms: activeComplaint,
                        painLevel: Number(activePainLevel),
                        mobilityScore: Number(activeMobilityScore),
                        observations: activePatientReports,
                        notes: activeAssessmentNotes
                      },
                      treatment: activeSessionTreatments,
                      treatmentNotes: activeTreatmentNotes,
                      treatmentSummary: {
                        overallResponse: activeTreatmentOverallResponse
                      },
                      exercises: sessionApptExercises,
                      prescriptions: activePrescriptions,
                      recommendations: activeRecommendations,
                      prescription: {
                        title: prescTitle || 'Session Prescription',
                        notes: prescNotes,
                        medications: activePrescriptions.map(p => ({
                          name: p.medicine,
                          dosage: p.dosage,
                          frequency: p.frequency,
                          duration: p.duration,
                          instructions: p.instructions
                        }))
                      },
                      followUp: {
                        required: activeFollowUpRequired,
                        recommended: activeFollowUpRecommended,
                        nextVisit: activeNextVisit ? new Date(activeNextVisit) : null
                      },
                      notes: activeTreatmentNotes
                    });
                  }
                };

                const handleLocalCompleteSession = (e) => {
                  e.preventDefault();
                  const payload = {
                    assessment: {
                      symptoms: activeComplaint,
                      painLevel: Number(activePainLevel),
                      mobilityScore: Number(activeMobilityScore),
                      observations: activePatientReports,
                      notes: activeAssessmentNotes
                    },
                    treatment: activeSessionTreatments,
                    treatmentNotes: activeTreatmentNotes,
                    treatmentSummary: {
                      overallResponse: activeTreatmentOverallResponse
                    },
                    exercises: sessionApptExercises,
                    prescriptions: activePrescriptions,
                    recommendations: activeRecommendations,
                    prescription: {
                      title: prescTitle || 'Session Prescription',
                      notes: prescNotes,
                      medications: activePrescriptions.map(p => ({
                        name: p.medicine,
                        dosage: p.dosage,
                        frequency: p.frequency,
                        duration: p.duration,
                        instructions: p.instructions
                      }))
                    },
                    followUp: {
                      required: activeFollowUpRequired,
                      recommended: activeFollowUpRecommended,
                      nextVisit: activeNextVisit ? new Date(activeNextVisit) : null
                    },
                    notes: activeTreatmentNotes
                  };

                  if (isMock) {
                    sessionAppt.status = 'Completed';
                    showToast("Clinical session completed successfully (simulation mode)!");
                    setActiveConductAppointmentId(null);
                    setCurrentView('therapist-appointments');
                  } else if (activeSession) {
                    handleCompleteSession(activeSession._id, payload);
                  }
                };

                const handleUpdatePatientOverview = async (updatedFields) => {
                  if (isMock) {
                    Object.assign(sessionPatient, updatedFields);
                    showToast("Patient record updated (simulation)!");
                  } else {
                    try {
                      const res = await apiFetch(`/patients/${sessionPatient._id}`, {
                        method: 'PUT',
                        body: JSON.stringify(updatedFields)
                      });
                      setActiveSession({
                        ...activeSession,
                        patient: res.data
                      });
                      showToast('Patient record updated successfully!');
                    } catch (err) {
                      showToast(err.message);
                    }
                  }
                };

                const handleAddLocalExercise = () => {
                  if (!newExTitle || !newExDesc) {
                    showToast("Please provide at least a title and description");
                    return;
                  }
                  const newEx = {
                    title: newExTitle,
                    description: newExDesc,
                    repetitions: newExReps || '3 sets of 10',
                    frequency: newExFreq || 'Daily',
                    duration: Number(newExDuration) || 4,
                    difficulty: newExDifficulty || 'Medium',
                    instructions: newExDesc,
                    videoUrl: newExVideoUrl
                  };
                  setSessionApptExercises([...sessionApptExercises, newEx]);
                  
                  // Clear form fields
                  setNewExTitle('');
                  setNewExDesc('');
                  setNewExVideoUrl('');
                  setNewExReps('3 sets of 10');
                  setNewExFreq('Daily');
                  setNewExDuration('4');
                  setNewExDifficulty('Medium');
                  showToast("Exercise added to routine!");
                };

                return (
                  <div>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                      <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                          Clinical Session Workspace
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.95rem' }}>
                          Conducting active treatment session for {sessionPatient.name || 'Patient'}.
                        </p>
                      </div>
                      <button 
                        className="btn btn-outline"
                        onClick={() => {
                          if (confirm("Are you sure you want to leave the active session? Your changes will remain in progress.")) {
                            setCurrentView('therapist-appointments');
                          }
                        }}
                        style={{ padding: '8px 16px', borderRadius: '8px' }}
                      >
                        ← Back to Appointments
                      </button>
                    </div>

                    {/* Patient Header Card */}
                    <div className="glass-panel" style={{ padding: '24px', display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '30px' }}>
                      <div style={{ 
                        width: '56px', 
                        height: '56px', 
                        borderRadius: '50%', 
                        background: 'linear-gradient(135deg, var(--secondary) 0%, #0d9488 100%)', 
                        color: '#ffffff', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        fontSize: '1.25rem', 
                        fontWeight: '700',
                        boxShadow: 'var(--shadow-sm)'
                      }}>
                        {(sessionPatient.name || 'P').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)' }}>{sessionPatient.name}</h3>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: '500' }}>
                          ID: {sessionPatient.patientId || 'P10024'} • {sessionPatient.gender || 'Female'} • Phone: {sessionPatient.phone || 'N/A'}
                        </div>
                      </div>
                      <div style={{ borderLeft: '1px solid var(--border-light)', paddingLeft: '24px' }}>
                        <h5 style={{ margin: 0, fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Initial Injury Diagnosis</h5>
                        <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', fontWeight: '600', color: 'var(--accent)' }}>
                          {sessionPatient.injuryNotes || 'General Rehabilitation'}
                        </p>
                      </div>
                    </div>

                    {/* Workspace Card */}
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      {/* Step Progress indicators */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', gap: '8px', overflowX: 'auto', paddingBottom: '10px' }}>
                        {[
                          { step: 1, label: 'Overview' },
                          { step: 2, label: 'Treatment Plan' },
                          { step: 3, label: 'Assessment' },
                          { step: 4, label: 'Treatment' },
                          { step: 5, label: 'Exercises' },
                          { step: 6, label: 'Prescription & Recommendations' },
                          { step: 7, label: 'Notes' },
                          { step: 8, label: 'Follow-up' }
                        ].map((s) => {
                          const isActive = sessionStep === s.step;
                          const isCompleted = sessionStep > s.step;
                          return (
                            <div key={s.step} style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 'fit-content' }}>
                              <button
                                type="button"
                                onClick={() => setSessionStep(s.step)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '14px',
                                  backgroundColor: isActive ? 'var(--secondary)' : (isCompleted ? 'var(--primary)' : 'rgba(255,255,255,0.05)'),
                                  color: '#ffffff',
                                  border: 'none',
                                  fontWeight: 'bold',
                                  fontSize: '0.8rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  marginRight: '6px',
                                  transition: 'all 0.2s'
                                }}
                              >
                                {isCompleted ? '✓' : s.step}
                              </button>
                              <span style={{ 
                                fontSize: '0.78rem', 
                                color: isActive ? 'var(--secondary)' : (isCompleted ? 'var(--text)' : 'var(--text-secondary)'),
                                fontWeight: isActive ? 'bold' : '500',
                                whiteSpace: 'nowrap'
                              }}>
                                {s.label}
                              </span>
                              {s.step < 8 && (
                                <div style={{ 
                                  flex: 1, 
                                  height: '2px', 
                                  backgroundColor: isCompleted ? 'var(--primary)' : 'rgba(255,255,255,0.1)', 
                                  marginLeft: '8px',
                                  marginRight: '8px',
                                  minWidth: '15px'
                                }} />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Main Stepper Form */}
                      <form onSubmit={handleLocalCompleteSession}>
                        
                        {/* STEP 1: PATIENT OVERVIEW */}
                        {sessionStep === 1 && (() => {
                          const getAge = (dobString) => {
                            if (!dobString) return 'N/A';
                            const birth = new Date(dobString);
                            if (isNaN(birth)) return dobString;
                            const diff = Date.now() - birth.getTime();
                            const ageDate = new Date(diff);
                            return Math.abs(ageDate.getUTCFullYear() - 1970) + ' years';
                          };

                          const completed = activeTreatmentPlan?.sessionProgress?.completed || patientPastVisits.length || 0;
                          const total = activeTreatmentPlan?.sessionProgress?.total || (sessionPatient.treatmentPlan?.plannedSessions) || 0;
                          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

                          const latestVisit = patientPastVisits[0];

                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                              
                              {/* 2-Column Overview Grid */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '30px' }}>
                                
                                {/* Left Column: Detailed Read-Only Summary Cards */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                  
                                  {/* Demographics Summary Card */}
                                  <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'var(--bg-card)' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      Patient Information
                                    </h3>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 24px', fontSize: '0.9rem' }}>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Patient ID:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.patientId || 'N/A'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Full Name:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.name || 'N/A'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Date of Birth / Age:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.dob || 'N/A'} ({getAge(sessionPatient.dob)})</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Gender:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.gender || 'N/A'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Blood Group:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.bloodGroup || 'O+'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Height / Weight:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.height || 'N/A'} / {sessionPatient.weight || 'N/A'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Past Surgeries:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.pastSurgeries || 'None'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Smoking Status:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.smoking || 'N/A'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Alcohol Status:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.alcohol || 'N/A'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Phone Number:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.phone || 'N/A'}</strong></div>
                                      <div><span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Email Address:</span> <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>{sessionPatient.email || 'N/A'}</strong></div>
                                      <div style={{ gridColumn: 'span 2' }}>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Residential Address:</span>{' '}
                                        <strong style={{ color: 'var(--text-primary)', marginLeft: '4px' }}>
                                          {(() => {
                                            const parts = [
                                              sessionPatient.address,
                                              sessionPatient.city,
                                              sessionPatient.stateVal,
                                              sessionPatient.country
                                            ].map(p => p?.trim()).filter(Boolean);
                                            let fullAddr = parts.join(', ');
                                            if (sessionPatient.pinCode?.trim()) {
                                              fullAddr += ` - ${sessionPatient.pinCode.trim()}`;
                                            }
                                            return fullAddr || 'N/A';
                                          })()}
                                        </strong>
                                      </div>
                                    </div>
                                    
                                    {sessionPatient.emergencyContact?.name && (
                                      <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '16px', paddingTop: '16px', fontSize: '0.9rem' }}>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Emergency Contact:</span>{' '}
                                        <strong style={{ color: 'var(--text-primary)' }}>
                                          {sessionPatient.emergencyContact.name} ({sessionPatient.emergencyContact.relationship || 'Contact'}) • Phone: {sessionPatient.emergencyContact.phone}
                                        </strong>
                                      </div>
                                    )}
                                  </div>

                                  {/* Clinical Profile Summary (Primary Condition & Allergies) */}
                                  <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'var(--bg-card)' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      Clinical Summary & Allergies
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.9rem' }}>
                                      
                                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '12px', borderBottom: '1px solid var(--border-light)', paddingBottom: '14px' }}>
                                        <div>
                                          <span style={{ color: 'var(--text-muted)', fontWeight: '500', display: 'block' }}>Primary Condition:</span>
                                          <strong style={{ color: 'var(--accent)', fontSize: '0.95rem' }}>
                                            {activeTreatmentPlan?.diagnosis || sessionPatient.injuryNotes || 'General Care'}
                                          </strong>
                                        </div>
                                        <div>
                                          <span style={{ color: 'var(--text-muted)', fontWeight: '500', display: 'block' }}>Onset & Diagnosis:</span>
                                          <strong style={{ color: 'var(--text-primary)' }}>
                                            {sessionPatient.relevantClinicalInfo || 'N/A'}
                                          </strong>
                                        </div>
                                      </div>

                                      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                                        <div>
                                          <span style={{ color: 'var(--text-muted)', fontWeight: '500', display: 'block', marginBottom: '4px' }}>Existing Allergies:</span>
                                          {sessionPatient.allergies ? (
                                            <div style={{ color: '#EF4444', fontWeight: '700', padding: '6px 12px', borderRadius: '6px', backgroundColor: 'rgba(239, 68, 68, 0.05)', display: 'inline-block' }}>
                                              {sessionPatient.allergies}
                                            </div>
                                          ) : (
                                            <div style={{ color: '#0d9488', fontWeight: '700', padding: '6px 12px', borderRadius: '6px', backgroundColor: 'rgba(13, 148, 136, 0.05)', display: 'inline-block' }}>
                                              No known allergies
                                            </div>
                                          )}
                                        </div>

                                        <div>
                                          <span style={{ color: 'var(--text-muted)', fontWeight: '500', display: 'block' }}>Medical Conditions:</span>
                                          <strong style={{ color: 'var(--text-primary)' }}>{sessionPatient.medicalConditions || 'None'}</strong>
                                        </div>
                                      </div>

                                      <div>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Current Medications:</span>{' '}
                                        <span style={{ color: 'var(--text-secondary)' }}>{sessionPatient.currentMedications || 'None'}</span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Last Visit Summary Card */}
                                  <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'var(--bg-card)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                      <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Last Visit Summary
                                      </h3>
                                      {latestVisit && (
                                        <button 
                                          type="button" 
                                          className="btn btn-outline"
                                          onClick={() => setViewingPastVisit(latestVisit)}
                                          style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                                        >
                                          View Details
                                        </button>
                                      )}
                                    </div>

                                    {loadingVisits ? (
                                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Loading visit history...</div>
                                    ) : !latestVisit ? (
                                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No previous visits recorded in history.</div>
                                    ) : (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
                                        <div style={{ display: 'flex', gap: '20px' }}>
                                          <div>
                                            <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Last Visit Date:</span>
                                            <div style={{ color: 'var(--text-primary)', fontWeight: '700', marginTop: '2px' }}>
                                              {new Date(latestVisit.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                            </div>
                                          </div>
                                          <div>
                                            <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Therapist:</span>
                                            <div style={{ color: 'var(--text-primary)', fontWeight: '700', marginTop: '2px' }}>
                                              {latestVisit.therapist?.name || 'Therapist'}
                                            </div>
                                          </div>
                                        </div>
                                        <div>
                                          <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Clinical Progress Summary:</span>
                                          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                                            {latestVisit.description || latestVisit.finalNotes || 'N/A'}
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                </div>

                                {/* Right Column: Read-Only Session & Plan Summary */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                  
                                  {/* Session Summary Card */}
                                  <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      Session Summary
                                    </h3>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Patient Status:</span>
                                        <span style={{ backgroundColor: 'rgba(13, 148, 136, 0.1)', color: '#0d9488', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '800' }}>
                                          Active
                                        </span>
                                      </div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Session ID:</span>
                                        <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{activeSession?._id?.substring(0, 10).toUpperCase() || 'None'}</strong>
                                      </div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Appointment ID:</span>
                                        <strong style={{ color: 'var(--text-primary)', fontFamily: 'monospace' }}>{activeConductAppointmentId?.substring(0, 10).toUpperCase() || 'None'}</strong>
                                      </div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Treatment Plan:</span>
                                        <strong style={{ color: 'var(--text-primary)' }}>{activeTreatmentPlan?.diagnosis || 'General Care'}</strong>
                                      </div>
                                      
                                      {/* Treatment Plan Progress Widget */}
                                      <div style={{ marginTop: '6px', borderTop: '1px solid var(--border-light)', paddingTop: '14px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                          <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Plan Progress</span>
                                          <strong style={{ color: '#0d9488' }}>{completed} / {total} Completed</strong>
                                        </div>
                                        
                                        {/* Progress Bar */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                          <div style={{ flex: 1, height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #0d9488 0%, #06b6d4 100%)', borderRadius: '4px' }} />
                                          </div>
                                          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)' }}>{pct}%</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Quick Patient Snapshot Card */}
                                  <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'var(--bg-card)' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      Quick Snapshot
                                    </h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Total Sessions:</span>
                                        <strong style={{ color: 'var(--text-primary)' }}>{total} Visits Planned</strong>
                                      </div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Completed Sessions:</span>
                                        <strong style={{ color: 'var(--text-primary)' }}>{patientPastVisits.length} Completed</strong>
                                      </div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>No-show / Cancelled:</span>
                                        <strong style={{ color: '#EF4444' }}>0</strong>
                                      </div>
                                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-muted)' }}>Joined On:</span>
                                        <strong style={{ color: 'var(--text-primary)' }}>
                                          {sessionPatient.createdAt ? new Date(sessionPatient.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                                        </strong>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Patient Uploaded Documents Card */}
                                  <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                      Patient Uploaded Documents
                                    </h3>
                                    {(!sessionPatient.medicalDocuments || sessionPatient.medicalDocuments.filter(d => d.url.startsWith('data:')).length === 0) ? (
                                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                        No documents uploaded by patient yet.
                                      </div>
                                    ) : (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        {sessionPatient.medicalDocuments.filter(d => d.url.startsWith('data:')).map((doc, idx) => (
                                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                              <span style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-primary)' }}>{doc.title}</span>
                                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                                            </div>
                                            <button 
                                              type="button" 
                                              className="btn btn-outline" 
                                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                              onClick={() => setPreviewDoc(doc)}
                                            >
                                              View
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                </div>

                              </div>

                              {/* Document Preview Modal */}
                              {previewDoc && (
                                <div style={{
                                  position: 'fixed',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0,0,0,0.7)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  zIndex: 1050,
                                  backdropFilter: 'blur(5px)'
                                }}>
                                  <div className="glass-panel" style={{
                                    width: '800px',
                                    maxWidth: '95%',
                                    height: '85vh',
                                    padding: '24px',
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-light)',
                                    borderRadius: '16px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '16px'
                                  }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: '800' }}>
                                        Document Preview: {previewDoc.title}
                                      </h3>
                                      <button 
                                        type="button" 
                                        className="btn btn-outline"
                                        onClick={() => setPreviewDoc(null)}
                                        style={{ padding: '6px 16px', borderColor: '#EF4444', color: '#EF4444' }}
                                      >
                                        Close
                                      </button>
                                    </div>
                                    
                                    <div style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '8px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                      {previewDoc.url.startsWith('data:image') || previewDoc.url.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                                        <img 
                                          src={previewDoc.url} 
                                          alt={previewDoc.title} 
                                          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} 
                                        />
                                      ) : previewDoc.url.startsWith('data:application/pdf') || previewDoc.url.endsWith('.pdf') ? (
                                        <iframe 
                                          src={previewDoc.url} 
                                          title={previewDoc.title} 
                                          style={{ width: '100%', height: '100%', border: 'none' }} 
                                        />
                                      ) : (
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', color: 'var(--text-secondary)' }}>
                                          <span>Preview not supported for this file type.</span>
                                          <a 
                                            href={previewDoc.url} 
                                            download={previewDoc.title}
                                            target="_blank" 
                                            rel="noopener noreferrer" 
                                            className="btn btn-primary"
                                          >
                                            Download Document
                                          </a>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Past Visit Details Modal */}
                              {viewingPastVisit && (
                                <div style={{
                                  position: 'fixed',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0,0,0,0.5)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  zIndex: 1000,
                                  backdropFilter: 'blur(4px)'
                                }}>
                                  <div className="glass-panel" style={{
                                    width: '550px',
                                    padding: '30px',
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-light)',
                                    borderRadius: '16px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '18px'
                                  }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.25rem', fontWeight: '800' }}>
                                        Visit History Details
                                      </h3>
                                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        {new Date(viewingPastVisit.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                      </span>
                                    </div>

                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
                                      <div>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Therapist:</span>{' '}
                                        <strong style={{ color: 'var(--text-primary)' }}>
                                          {viewingPastVisit.therapist?.name || 'Dr. James Carter'} ({viewingPastVisit.therapist?.role || 'Physiotherapist'})
                                        </strong>
                                      </div>
                                      <div>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Clinical Assessment:</span>
                                        <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                                          {viewingPastVisit.clinicalAssessment || 'N/A'}
                                        </p>
                                      </div>
                                      <div>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Treatment Provided:</span>
                                        <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                                          {viewingPastVisit.treatmentProvided || 'N/A'}
                                        </p>
                                      </div>
                                      <div>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Exercises Assigned:</span>{' '}
                                        <strong style={{ color: 'var(--text-primary)' }}>
                                          {viewingPastVisit.exercisesAssignedCount || 0} Exercises
                                        </strong>
                                      </div>
                                      <div>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '500' }}>Visit Summary / Recommendations:</span>
                                        <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                                          {viewingPastVisit.description || viewingPastVisit.finalNotes || 'N/A'}
                                        </p>
                                      </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                                      <button 
                                        type="button" 
                                        className="btn btn-primary" 
                                        onClick={() => setViewingPastVisit(null)}
                                        style={{ padding: '8px 20px' }}
                                      >
                                        Close Details
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                            </div>
                          );
                        })()}

                        {/* STEP 2: TREATMENT PLAN */}
                        {sessionStep === 2 && (() => {
                          const hasActivePlan = activeTreatmentPlan && activeTreatmentPlan.status === 'ACTIVE';

                          const startPlanForm = () => {
                            if (activeTreatmentPlan) {
                              setPlanFormStartDate(activeTreatmentPlan.timeline?.startDate?.split('T')[0] || '');
                              setPlanFormEndDate(activeTreatmentPlan.timeline?.endDate?.split('T')[0] || '');
                              setPlanFormDiagnosis(activeTreatmentPlan.diagnosis || '');
                              setPlanFormGoals(activeTreatmentPlan.goals || []);
                              setPlanFormApproaches(activeTreatmentPlan.treatmentApproach || []);
                              setPlanFormPlannedSessions(activeTreatmentPlan.plannedSessions || 12);
                            } else {
                              // Prefill defaults matching Dashboard.png / user request details
                              setPlanFormStartDate(new Date().toISOString().split('T')[0]);
                              setPlanFormEndDate(new Date(Date.now() + 6 * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
                              setPlanFormDiagnosis(sessionPatient.injuryNotes || 'Chronic Lower Back Pain');
                              setPlanFormGoals(['Reduce pain', 'Improve mobility', 'Increase strength']);
                              setPlanFormApproaches(['Manual therapy', 'Therapeutic exercises', 'Mobility training']);
                              setPlanFormPlannedSessions(12);
                            }
                            setNewGoalText('');
                            setNewApproachText('');
                          };

                          const submitPlan = async () => {
                            if (!planFormStartDate || !planFormEndDate || !planFormDiagnosis) {
                              showToast('Please prefill dates and diagnosis condition.');
                              return;
                            }
                            const planPayload = {
                              timeline: { startDate: planFormStartDate, endDate: planFormEndDate },
                              diagnosis: planFormDiagnosis,
                              goals: planFormGoals,
                              treatmentApproach: planFormApproaches,
                              plannedSessions: Number(planFormPlannedSessions)
                            };

                            try {
                              const pId = sessionPatient._id || sessionPatient;
                              if (isMock) {
                                // Mock mode prefill
                                setActiveTreatmentPlan({
                                  _id: activeTreatmentPlan?._id || 'TP001',
                                  patientId: pId,
                                  timeline: {
                                    startDate: new Date(planFormStartDate).toISOString(),
                                    endDate: new Date(planFormEndDate).toISOString()
                                  },
                                  diagnosis: planFormDiagnosis,
                                  goals: planFormGoals,
                                  treatmentApproach: planFormApproaches,
                                  plannedSessions: Number(planFormPlannedSessions),
                                  sessionProgress: activeTreatmentPlan?.sessionProgress || { completed: 5, total: Number(planFormPlannedSessions) },
                                  progressPercent: Math.round(((activeTreatmentPlan?.sessionProgress?.completed || 5) / Number(planFormPlannedSessions)) * 100),
                                  status: 'ACTIVE'
                                });
                                showToast('Treatment plan updated successfully (simulation mode)!');
                              } else {
                                if (isEditingPlan) {
                                  await handleUpdateTreatmentPlan(pId, activeTreatmentPlan._id, planPayload);
                                } else {
                                  await handleCreateTreatmentPlan(pId, planPayload);
                                }
                              }
                              setIsEditingPlan(false);
                              setIsCreatingPlan(false);
                            } catch (err) {
                              console.error(err);
                            }
                          };

                          const stopPlan = async () => {
                            if (confirm('Are you sure you want to end this active treatment plan?')) {
                              const pId = sessionPatient._id || sessionPatient;
                              if (isMock) {
                                setActiveTreatmentPlan(null);
                                showToast('Treatment plan completed/ended (simulation mode)!');
                              } else {
                                await handleEndTreatmentPlan(pId, activeTreatmentPlan._id);
                              }
                              setIsEditingPlan(false);
                              setIsCreatingPlan(false);
                            }
                          };

                          if (isCreatingPlan || isEditingPlan) {
                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>
                                  {isEditingPlan ? 'Edit Treatment Plan' : 'Create Treatment Plan'}
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                  <div className="form-group">
                                    <label className="form-label">Start Date</label>
                                    <input type="date" className="form-input" value={planFormStartDate} onChange={(e) => setPlanFormStartDate(e.target.value)} />
                                  </div>
                                  <div className="form-group">
                                    <label className="form-label">End Date</label>
                                    <input type="date" className="form-input" value={planFormEndDate} onChange={(e) => setPlanFormEndDate(e.target.value)} />
                                  </div>
                                </div>
                                <div className="form-group">
                                  <label className="form-label">Diagnosis / Condition</label>
                                  <input type="text" className="form-input" value={planFormDiagnosis} onChange={(e) => setPlanFormDiagnosis(e.target.value)} placeholder="e.g. Chronic Lower Back Pain" />
                                </div>

                                {/* Dynamic Goals List */}
                                <div className="form-group">
                                  <label className="form-label">Treatment Goals</label>
                                  <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                    <input type="text" className="form-input" value={newGoalText} onChange={(e) => setNewGoalText(e.target.value)} placeholder="Add a new goal..." />
                                    <button type="button" className="btn btn-secondary" onClick={() => {
                                      if (newGoalText.trim()) {
                                        setPlanFormGoals([...planFormGoals, newGoalText.trim()]);
                                        setNewGoalText('');
                                      }
                                    }}>Add</button>
                                  </div>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {planFormGoals.map((g, idx) => (
                                      <span key={idx} className="badge badge-info" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px' }}>
                                        {g}
                                        <span style={{ cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setPlanFormGoals(planFormGoals.filter((_, i) => i !== idx))}>×</span>
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                {/* Dynamic Treatment Approach */}
                                <div className="form-group">
                                  <label className="form-label">Treatment Approach</label>
                                  <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                    <input type="text" className="form-input" value={newApproachText} onChange={(e) => setNewApproachText(e.target.value)} placeholder="Add a treatment approach..." />
                                    <button type="button" className="btn btn-secondary" onClick={() => {
                                      if (newApproachText.trim()) {
                                        setPlanFormApproaches([...planFormApproaches, newApproachText.trim()]);
                                        setNewApproachText('');
                                      }
                                    }}>Add</button>
                                  </div>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {planFormApproaches.map((a, idx) => (
                                      <span key={idx} className="badge badge-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px' }}>
                                        {a}
                                        <span style={{ cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setPlanFormApproaches(planFormApproaches.filter((_, i) => i !== idx))}>×</span>
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div className="form-group">
                                  <label className="form-label">Planned Sessions (Total Course duration)</label>
                                  <input type="number" className="form-input" value={planFormPlannedSessions} onChange={(e) => setPlanFormPlannedSessions(Number(e.target.value))} min="1" />
                                </div>

                                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                  <button type="button" className="btn btn-primary" onClick={submitPlan}>Save Plan</button>
                                  <button type="button" className="btn btn-outline" onClick={() => {
                                    setIsEditingPlan(false);
                                    setIsCreatingPlan(false);
                                  }}>Cancel</button>
                                </div>
                              </div>
                            );
                          }

                          if (!hasActivePlan) {
                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '50px 20px', gap: '20px' }}>
                                <div style={{ fontSize: '3rem' }}>📋</div>
                                <h3 style={{ margin: 0, color: 'var(--text-secondary)' }}>No Active Treatment Plan</h3>
                                <button type="button" className="btn btn-primary" onClick={() => {
                                  startPlanForm();
                                  setIsCreatingPlan(true);
                                }}>
                                  Create Treatment Plan
                                </button>
                              </div>
                            );
                          }

                          // Render active Treatment Plan Card matching spec UI
                          const timelineStartStr = new Date(activeTreatmentPlan.timeline?.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                          const timelineEndStr = new Date(activeTreatmentPlan.timeline?.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                          const startObj = new Date(activeTreatmentPlan.timeline?.startDate);
                          const endObj = new Date(activeTreatmentPlan.timeline?.endDate);
                          const weeksDiff = Math.max(1, Math.round((endObj - startObj) / (7 * 24 * 60 * 60 * 1000)));

                          const completed = activeTreatmentPlan.sessionProgress?.completed || 0;
                          const total = activeTreatmentPlan.sessionProgress?.total || 12;
                          const percent = activeTreatmentPlan.progressPercent || Math.round((completed / total) * 100);

                          // Build the Dot Progress bar
                          const dots = [];
                          for (let i = 0; i < total; i++) {
                            dots.push(
                              <span 
                                key={i} 
                                style={{ 
                                  color: i < completed ? '#0d9488' : 'rgba(13, 148, 136, 0.15)', 
                                  fontSize: '1.6rem', 
                                  marginRight: '6px',
                                  lineHeight: 1
                                }}
                              >
                                ●
                              </span>
                            );
                          }

                          // Circumference for the circular progress donut chart
                          const radius = 22;
                          const circumference = 2 * Math.PI * radius;
                          const strokeDashoffset = circumference - (percent / 100) * circumference;

                          return (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', alignItems: 'start' }}>
                              
                              {/* Left Column (Treatment Plan Details & Notes) */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                
                                {/* Section Header */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>Treatment Plan</h3>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                      View and manage the patient's ongoing treatment plan.
                                    </p>
                                  </div>
                                  <button 
                                    type="button" 
                                    className="btn btn-primary"
                                    onClick={() => {
                                      startPlanForm();
                                      setIsCreatingPlan(true);
                                    }}
                                    style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontSize: '0.9rem', fontWeight: '700', borderRadius: '8px' }}
                                  >
                                    <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>+</span> Create New Plan
                                  </button>
                                </div>

                                {/* Active Plan Card */}
                                <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '12px' }}>
                                  
                                  {/* Active Plan Header Row */}
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '20px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={{ backgroundColor: 'rgba(13, 148, 136, 0.1)', color: '#0d9488', padding: '4px 12px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                          Active Plan
                                        </span>
                                        <span style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#16a34a', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '700' }}>
                                          Active
                                        </span>
                                      </div>
                                      
                                      <h4 style={{ margin: 0, fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '8px' }}>
                                        {timelineStartStr} - {timelineEndStr}
                                      </h4>
                                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        {weeksDiff} weeks plan  •  {total} sessions total  •  {completed} sessions completed
                                      </p>
                                    </div>
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                      {/* Menu ⋮ */}
                                      <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.25rem', cursor: 'pointer', padding: '4px 8px' }}>
                                        ⋮
                                      </button>
                                    </div>
                                  </div>

                                  {/* Dotted Progress bar indicator */}
                                  <div style={{ display: 'flex', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--border-light)' }}>
                                    {dots}
                                  </div>

                                  {/* Row 1: Diagnosis / Condition */}
                                  <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-light)', padding: '20px 0', alignItems: 'flex-start' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'rgba(13, 148, 136, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                                        <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                                        <path d="M9 14h6"></path>
                                        <path d="M9 18h6"></path>
                                        <path d="M9 10h6"></path>
                                      </svg>
                                    </div>
                                    <div style={{ width: '180px', fontWeight: '700', fontSize: '0.92rem', color: 'var(--text-primary)', paddingTop: '6px' }}>
                                      Diagnosis / Condition
                                    </div>
                                    <div style={{ flex: 1, fontSize: '0.92rem', color: 'var(--text-secondary)', fontWeight: '600', paddingTop: '6px' }}>
                                      {activeTreatmentPlan.diagnosis}
                                    </div>
                                  </div>

                                  {/* Row 2: Goals */}
                                  <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-light)', padding: '20px 0', alignItems: 'flex-start' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'rgba(13, 148, 136, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <circle cx="12" cy="12" r="6"></circle>
                                        <circle cx="12" cy="12" r="2"></circle>
                                      </svg>
                                    </div>
                                    <div style={{ width: '180px', fontWeight: '700', fontSize: '0.92rem', color: 'var(--text-primary)', paddingTop: '6px' }}>
                                      Goals
                                    </div>
                                    <div style={{ flex: 1, fontSize: '0.92rem', color: 'var(--text-secondary)', paddingTop: '6px' }}>
                                      <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        {activeTreatmentPlan.goals?.map((g, idx) => (
                                          <li key={idx} style={{ fontWeight: '500' }}>{g}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>

                                  {/* Row 3: Treatment Approach */}
                                  <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border-light)', padding: '20px 0', alignItems: 'flex-start' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'rgba(13, 148, 136, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M2 22a10 10 0 0 1 20 0"></path>
                                        <circle cx="12" cy="10" r="4"></circle>
                                        <path d="M12 2v2"></path>
                                      </svg>
                                    </div>
                                    <div style={{ width: '180px', fontWeight: '700', fontSize: '0.92rem', color: 'var(--text-primary)', paddingTop: '6px' }}>
                                      Treatment Approach
                                    </div>
                                    <div style={{ flex: 1, fontSize: '0.92rem', color: 'var(--text-secondary)', paddingTop: '6px' }}>
                                      <ul style={{ margin: 0, paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        {activeTreatmentPlan.treatmentApproach?.map((a, idx) => (
                                          <li key={idx} style={{ fontWeight: '500' }}>{a}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>

                                  {/* Row 4: Session Progress */}
                                  <div style={{ display: 'flex', gap: '16px', padding: '20px 0 10px 0', alignItems: 'center' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'rgba(13, 148, 136, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M3 3v18h18"></path>
                                        <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"></path>
                                      </svg>
                                    </div>
                                    <div style={{ width: '180px', fontWeight: '700', fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                                      Session Progress
                                    </div>
                                    
                                    {/* Donut and Horizontal Bar Progress layout */}
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '20px' }}>
                                      {/* SVG circular donut chart */}
                                      <div style={{ position: 'relative', width: '56px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <svg width="56" height="56" viewBox="0 0 56 56">
                                          <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(13, 148, 136, 0.08)" strokeWidth="5" />
                                          <circle cx="28" cy="28" r="22" fill="none" stroke="#0d9488" strokeWidth="5" 
                                            strokeDasharray={circumference} 
                                            strokeDashoffset={strokeDashoffset} 
                                            strokeLinecap="round"
                                            transform="rotate(-90 28 28)" />
                                          <text x="28" y="31" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--text-primary)">
                                            {completed}/{total}
                                          </text>
                                        </svg>
                                      </div>

                                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                            {completed} sessions completed
                                          </span>
                                          <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
                                            {percent}%
                                          </span>
                                        </div>
                                        <div style={{ width: '100%', height: '8px', borderRadius: '4px', backgroundColor: 'rgba(13, 148, 136, 0.08)', overflow: 'hidden' }}>
                                          <div style={{ width: `${percent}%`, height: '100%', backgroundColor: '#0d9488', borderRadius: '4px' }} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                </div>

                                {/* Plan Notes Card */}
                                <div className="glass-panel" style={{ padding: '20px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '12px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                      <polyline points="14 2 14 8 20 8"></polyline>
                                      <line x1="16" y1="13" x2="8" y2="13"></line>
                                      <line x1="16" y1="17" x2="8" y2="17"></line>
                                      <polyline points="10 9 9 9 8 9"></polyline>
                                    </svg>
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-primary)' }}>Plan Notes</h4>
                                    <p style={{ margin: '6px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                                      Patient shows moderate improvement. Continue with current plan and monitor progress.
                                    </p>
                                    <p style={{ margin: '8px 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                      Last updated: Aug 12, 2025 by Dr. James Carter
                                    </p>
                                  </div>
                                </div>

                              </div>

                              {/* Right Column (Plan History & Actions) */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                
                                {/* Plan History panel */}
                                <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="12" cy="12" r="10"></circle>
                                      <polyline points="12 6 12 12 16 14"></polyline>
                                    </svg>
                                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                      Treatment Plan History
                                    </h4>
                                  </div>

                                  {/* Current Active Plan Item in History */}
                                  <div style={{ padding: '12px', borderRadius: '8px', border: '1px solid rgba(13, 148, 136, 0.2)', backgroundColor: 'rgba(13, 148, 136, 0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', marginBottom: '16px' }}>
                                    <div>
                                      <div style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                        Jun 20, 2025 - Aug 31, 2025
                                      </div>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                        {weeksDiff} weeks plan • {total} sessions
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#0d9488', backgroundColor: 'rgba(13, 148, 136, 0.1)', padding: '2px 8px', borderRadius: '10px' }}>
                                        Active
                                      </span>
                                      <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>&gt;</span>
                                    </div>
                                  </div>

                                  <div style={{ fontSize: '0.72rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
                                    Past Plans
                                  </div>

                                  {/* Mock Past Plan Item */}
                                  <div style={{ padding: '12px', borderRadius: '8px', border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', opacity: 0.85 }}>
                                    <div>
                                      <div style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                        Apr 10, 2025 - May 25, 2025
                                      </div>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                        6 weeks plan • 12 sessions
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                      <span style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-secondary)', backgroundColor: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '10px' }}>
                                        Completed
                                      </span>
                                      <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>&gt;</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Plan Actions Panel */}
                                <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                                  <h4 style={{ margin: '0 0 20px 0', fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                    Plan Actions
                                  </h4>

                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    
                                    {/* Action 1: Update Plan */}
                                    <div 
                                      style={{ display: 'flex', gap: '12px', alignItems: 'center', cursor: 'pointer' }}
                                      onClick={() => {
                                        startPlanForm();
                                        setIsEditingPlan(true);
                                      }}
                                    >
                                      <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <path d="M12 20h9"></path>
                                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                        </svg>
                                      </div>
                                      <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>Update This Plan</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Modify goals, approach or duration</div>
                                      </div>
                                    </div>

                                    {/* Action 2: Add Progress Note */}
                                    <div 
                                      style={{ display: 'flex', gap: '12px', alignItems: 'center', cursor: 'pointer' }}
                                      onClick={() => {
                                        setSessionStep(8); // Go to step 8 (Notes)
                                        showToast('Moved to session notes step!');
                                      }}
                                    >
                                      <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                          <polyline points="14 2 14 8 20 8"></polyline>
                                          <line x1="12" y1="18" x2="12" y2="12"></line>
                                          <line x1="9" y1="15" x2="15" y2="15"></line>
                                        </svg>
                                      </div>
                                      <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>Add Progress Note</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Add note about patient progress</div>
                                      </div>
                                    </div>

                                    {/* Action 3: End Plan */}
                                    <div 
                                      style={{ display: 'flex', gap: '12px', alignItems: 'center', cursor: 'pointer' }}
                                      onClick={stopPlan}
                                    >
                                      <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                          <line x1="16" y1="2" x2="16" y2="6"></line>
                                          <line x1="8" y1="2" x2="8" y2="6"></line>
                                          <line x1="3" y1="10" x2="21" y2="10"></line>
                                          <line x1="10" y1="14" x2="14" y2="18"></line>
                                          <line x1="14" y1="14" x2="10" y2="18"></line>
                                        </svg>
                                      </div>
                                      <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#EF4444' }}>End This Plan</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Close this treatment plan</div>
                                      </div>
                                    </div>

                                    {/* Action 4: Print Plan Summary */}
                                    <div 
                                      style={{ display: 'flex', gap: '12px', alignItems: 'center', cursor: 'pointer' }}
                                      onClick={() => window.print()}
                                    >
                                      <div style={{ width: '32px', height: '32px', borderRadius: '6px', backgroundColor: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <polyline points="6 9 6 2 18 2 18 9"></polyline>
                                          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                                          <rect x="6" y="14" width="12" height="8"></rect>
                                        </svg>
                                      </div>
                                      <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>Print Plan Summary</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Download or print plan details</div>
                                      </div>
                                    </div>

                                  </div>
                                </div>

                              </div>

                            </div>
                          );
                        })()}

                        {/* STEP 3: CLINICAL ASSESSMENT */}
                        {sessionStep === 3 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>3. Today's Assessment</h3>
                            
                            <div className="form-group">
                              <label className="form-label">Symptoms / Current Complaint</label>
                              <input 
                                type="text" 
                                className="form-input" 
                                value={activeComplaint} 
                                onChange={(e) => setActiveComplaint(e.target.value)} 
                                placeholder="e.g. Sharp pain in lower back, morning stiffness" 
                                required
                              />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                              <div className="form-group">
                                <label className="form-label">Pain Level (0 - 10): {activePainLevel}</label>
                                <input 
                                  type="range" 
                                  min="0" 
                                  max="10" 
                                  className="form-input" 
                                  value={activePainLevel} 
                                  onChange={(e) => setActivePainLevel(e.target.value)} 
                                  style={{ padding: 0 }}
                                />
                              </div>
                              <div className="form-group">
                                <label className="form-label">Mobility Score (0 - 10): {activeMobilityScore}</label>
                                <input 
                                  type="range" 
                                  min="0" 
                                  max="10" 
                                  className="form-input" 
                                  value={activeMobilityScore} 
                                  onChange={(e) => setActiveMobilityScore(e.target.value)} 
                                  style={{ padding: 0 }}
                                />
                              </div>
                            </div>

                            <div className="form-group">
                              <label className="form-label">Therapist Clinical Observations</label>
                              <textarea 
                                className="form-textarea" 
                                value={activePatientReports} 
                                onChange={(e) => setActivePatientReports(e.target.value)} 
                                placeholder="e.g. Tender points near L4-L5 vertebrae, restricted lateral flexion..." 
                                rows="3"
                              />
                            </div>

                            <div className="form-group">
                              <label className="form-label">Assessment Notes</label>
                              <textarea 
                                className="form-textarea" 
                                value={activeAssessmentNotes} 
                                onChange={(e) => setActiveAssessmentNotes(e.target.value)} 
                                placeholder="e.g. Patient shows 10% progress in flexion range since last week." 
                                rows="3"
                              />
                          </div>
                          </div>
                        )}

                        {/* STEP 4: TREATMENT */}
                        {sessionStep === 4 && (() => {
                          const totalDuration = activeSessionTreatments.reduce((sum, t) => sum + (t.duration || 0), 0);
                          const totalTreatments = activeSessionTreatments.length;

                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                              
                              {/* Header */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                    Treatment Performed
                                  </h3>
                                  <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                    Record the treatment and interventions performed during this session.
                                  </p>
                                </div>
                                <button 
                                  type="button"
                                  className="btn btn-outline"
                                  onClick={() => {
                                    setEditingTreatmentIndex(null);
                                    setTreatmentFormName('');
                                    setTreatmentFormCategory('Manual Therapy');
                                    setTreatmentFormDuration(15);
                                    setTreatmentFormIntensity('Moderate');
                                    setTreatmentFormResponse('Good');
                                    setShowTreatmentModal(true);
                                  }}
                                  style={{
                                    borderColor: '#0d9488',
                                    color: '#0d9488',
                                    fontWeight: '700',
                                    padding: '8px 16px',
                                    fontSize: '0.88rem',
                                    borderRadius: '8px',
                                    backgroundColor: 'transparent'
                                  }}
                                >
                                  + Add Treatment
                                </button>
                              </div>

                              {/* Table */}
                              <div className="glass-panel" style={{ overflowX: 'auto', padding: 0, borderRadius: '12px', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-card)' }}>
                                <table className="table" style={{ width: '100%', borderCollapse: 'collapse', margin: 0 }}>
                                  <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                                      <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                        Treatment / Intervention
                                      </th>
                                      <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                        Category
                                      </th>
                                      <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                        Duration
                                      </th>
                                      <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                        Intensity
                                      </th>
                                      <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                        Patient Response
                                      </th>
                                      <th style={{ padding: '16px 20px', textAlign: 'right', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                        Actions
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {activeSessionTreatments.length === 0 ? (
                                      <tr>
                                        <td colSpan="6" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                                          No treatment interventions recorded yet. Click "+ Add Treatment" to record interventions.
                                        </td>
                                      </tr>
                                    ) : (
                                      activeSessionTreatments.map((t, idx) => (
                                        <tr key={idx} style={{ borderBottom: idx < activeSessionTreatments.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                                          <td style={{ padding: '18px 20px', fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                            {t.name}
                                          </td>
                                          <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                            {t.category}
                                          </td>
                                          <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                            {t.duration} min
                                          </td>
                                          <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                            {t.intensity}
                                          </td>
                                          <td style={{ padding: '18px 20px' }}>
                                            <span style={{ 
                                              backgroundColor: 'rgba(34, 197, 94, 0.1)', 
                                              color: '#16a34a', 
                                              padding: '4px 10px', 
                                              borderRadius: '6px', 
                                              fontSize: '0.78rem', 
                                              fontWeight: '700' 
                                            }}>
                                              {t.patientResponse}
                                            </span>
                                          </td>
                                          <td style={{ padding: '18px 20px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                              {/* Edit Icon */}
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setEditingTreatmentIndex(idx);
                                                  setTreatmentFormName(t.name);
                                                  setTreatmentFormCategory(t.category);
                                                  setTreatmentFormDuration(t.duration);
                                                  setTreatmentFormIntensity(t.intensity);
                                                  setTreatmentFormResponse(t.patientResponse);
                                                  setShowTreatmentModal(true);
                                                }}
                                                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                              >
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                  <path d="M12 20h9"></path>
                                                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                                </svg>
                                              </button>
                                              {/* Delete Icon */}
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  if (confirm('Are you sure you want to delete this treatment intervention?')) {
                                                    setActiveSessionTreatments(activeSessionTreatments.filter((_, i) => i !== idx));
                                                    showToast('Treatment deleted!');
                                                  }
                                                }}
                                                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                              >
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                  <polyline points="3 6 5 6 21 6"></polyline>
                                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                </svg>
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      ))
                                    )}
                                  </tbody>
                                </table>
                              </div>

                              {/* Summary Card Box */}
                              <div className="glass-panel" style={{
                                padding: '20px',
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr 1fr',
                                gap: '20px',
                                borderRadius: '12px',
                                border: '1px solid var(--border-light)',
                                backgroundColor: 'rgba(255,255,255,0.01)'
                              }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(13, 148, 136, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <circle cx="12" cy="12" r="10"></circle>
                                      <polyline points="12 6 12 12 16 14"></polyline>
                                    </svg>
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>
                                      Total Duration
                                    </div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '2px' }}>
                                      {totalDuration} min
                                    </div>
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', borderLeft: '1px solid var(--border-light)', paddingLeft: '20px' }}>
                                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(13, 148, 136, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <line x1="8" y1="6" x2="21" y2="6"></line>
                                      <line x1="8" y1="12" x2="21" y2="12"></line>
                                      <line x1="8" y1="18" x2="21" y2="18"></line>
                                      <line x1="3" y1="6" x2="3.01" y2="6"></line>
                                      <line x1="3" y1="12" x2="3.01" y2="12"></line>
                                      <line x1="3" y1="18" x2="3.01" y2="18"></line>
                                    </svg>
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>
                                      Total Treatments
                                    </div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '2px' }}>
                                      {totalTreatments}
                                    </div>
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', borderLeft: '1px solid var(--border-light)', paddingLeft: '20px' }}>
                                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(13, 148, 136, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                      <path d="M23 6l-9.5 9.5-5-5L1 18"></path>
                                      <path d="M17 6h6v6"></path>
                                    </svg>
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>
                                      Overall Response
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', marginTop: '2px' }}>
                                      <select 
                                        className="form-select"
                                        value={activeTreatmentOverallResponse}
                                        onChange={(e) => setActiveTreatmentOverallResponse(e.target.value)}
                                        style={{
                                          background: 'transparent',
                                          border: 'none',
                                          fontWeight: '800',
                                          color: 'var(--text-primary)',
                                          fontSize: '1.1rem',
                                          cursor: 'pointer',
                                          padding: 0,
                                          margin: 0,
                                          width: 'auto',
                                          height: 'auto'
                                        }}
                                      >
                                        <option value="Excellent">Excellent</option>
                                        <option value="Good">Good</option>
                                        <option value="Fair">Fair</option>
                                        <option value="Poor">Poor</option>
                                      </select>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Notes */}
                              <div className="form-group">
                                <label className="form-label" style={{ fontWeight: '700' }}>Notes (Optional)</label>
                                <textarea 
                                  className="form-textarea" 
                                  value={activeTreatmentNotes} 
                                  onChange={(e) => setActiveTreatmentNotes(e.target.value.substring(0, 300))} 
                                  placeholder="Patient tolerated the treatment well. Reported reduction in pain and improved mobility." 
                                  rows="3"
                                  style={{ resize: 'none' }}
                                />
                                <div style={{ textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                  {activeTreatmentNotes.length}/300
                                </div>
                              </div>

                              {/* Modal form popup backdrop */}
                              {showTreatmentModal && (
                                <div style={{
                                  position: 'fixed',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0,0,0,0.5)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  zIndex: 1000,
                                  backdropFilter: 'blur(4px)'
                                }}>
                                  <div className="glass-panel" style={{
                                    width: '460px',
                                    padding: '30px',
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-light)',
                                    borderRadius: '12px',
                                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '20px'
                                  }}>
                                    <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '800' }}>
                                      {editingTreatmentIndex !== null ? 'Edit Treatment' : 'Add Treatment / Intervention'}
                                    </h3>
                                    
                                    <div className="form-group">
                                      <label className="form-label">Treatment / Intervention</label>
                                      <input 
                                        type="text" 
                                        className="form-input" 
                                        value={treatmentFormName} 
                                        onChange={(e) => setTreatmentFormName(e.target.value)} 
                                        placeholder="e.g. Manual Therapy" 
                                      />
                                    </div>

                                    <div className="form-group">
                                      <label className="form-label">Category</label>
                                      <select 
                                        className="form-select" 
                                        value={treatmentFormCategory} 
                                        onChange={(e) => setTreatmentFormCategory(e.target.value)}
                                      >
                                        <option value="Manual Therapy">Manual Therapy</option>
                                        <option value="Mobilization">Mobilization</option>
                                        <option value="Modalities">Modalities</option>
                                        <option value="Exercise Therapy">Exercise Therapy</option>
                                        <option value="Other">Other</option>
                                      </select>
                                    </div>

                                    <div className="form-group">
                                      <label className="form-label">Duration (minutes)</label>
                                      <input 
                                        type="number" 
                                        className="form-input" 
                                        value={treatmentFormDuration} 
                                        onChange={(e) => setTreatmentFormDuration(Number(e.target.value))} 
                                        min="1" 
                                      />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                      <div className="form-group">
                                        <label className="form-label">Intensity</label>
                                        <select 
                                          className="form-select" 
                                          value={treatmentFormIntensity} 
                                          onChange={(e) => setTreatmentFormIntensity(e.target.value)}
                                        >
                                          <option value="Low">Low</option>
                                          <option value="Mild">Mild</option>
                                          <option value="Moderate">Moderate</option>
                                          <option value="High">High</option>
                                        </select>
                                      </div>

                                      <div className="form-group">
                                        <label className="form-label">Patient Response</label>
                                        <select 
                                          className="form-select" 
                                          value={treatmentFormResponse} 
                                          onChange={(e) => setTreatmentFormResponse(e.target.value)}
                                        >
                                          <option value="Excellent">Excellent</option>
                                          <option value="Good">Good</option>
                                          <option value="Fair">Fair</option>
                                          <option value="Poor">Poor</option>
                                        </select>
                                      </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                                      <button 
                                        type="button" 
                                        className="btn btn-outline" 
                                        onClick={() => setShowTreatmentModal(false)}
                                      >
                                        Cancel
                                      </button>
                                      <button 
                                        type="button" 
                                        className="btn btn-primary"
                                        onClick={() => {
                                          if (!treatmentFormName.trim()) {
                                            showToast('Please enter a treatment name.');
                                            return;
                                          }
                                          const newTreatmentItem = {
                                            name: treatmentFormName.trim(),
                                            category: treatmentFormCategory,
                                            duration: Number(treatmentFormDuration),
                                            intensity: treatmentFormIntensity,
                                            patientResponse: treatmentFormResponse
                                          };
                                          
                                          if (editingTreatmentIndex !== null) {
                                            const updatedList = [...activeSessionTreatments];
                                            updatedList[editingTreatmentIndex] = newTreatmentItem;
                                            setActiveSessionTreatments(updatedList);
                                            showToast('Treatment updated!');
                                          } else {
                                            setActiveSessionTreatments([...activeSessionTreatments, newTreatmentItem]);
                                            showToast('Treatment added!');
                                          }
                                          
                                          setShowTreatmentModal(false);
                                        }}
                                      >
                                        {editingTreatmentIndex !== null ? 'Save Changes' : 'Add Treatment'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                            </div>
                          );
                        })()}

                        {/* STEP 5: EXERCISES */}
                        {sessionStep === 5 && (() => {
                          const presetTemplates = [
                            {
                              title: "Lower Back Pain - Basic",
                              count: 4,
                              description: "Ideal for basic lumbar rehabilitation and relief.",
                              exercises: [
                                {
                                  title: "Cat-Cow Stretch",
                                  description: "arch and round your back on hands and knees to improve spine mobility.",
                                  sets: 3,
                                  repetitions: "10 reps",
                                  restTime: "30 sec",
                                  equipment: "Mat",
                                  difficulty: "Easy",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Bird-Dog Extension",
                                  description: "Extend opposite arm and leg while keeping torso stable to engage core.",
                                  sets: 3,
                                  repetitions: "10 reps each",
                                  restTime: "30 sec",
                                  equipment: "Mat",
                                  difficulty: "Medium",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Glute Bridges",
                                  description: "Lie on back with knees bent, squeeze glutes and raise hips.",
                                  sets: 3,
                                  repetitions: "15 reps",
                                  restTime: "60 sec",
                                  equipment: "Mat",
                                  difficulty: "Easy",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Child's Pose Hold",
                                  description: "Sit back on heels and stretch arms forward to release lower back tension.",
                                  sets: 3,
                                  repetitions: "30 sec hold",
                                  restTime: "15 sec",
                                  equipment: "Mat",
                                  difficulty: "Easy",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                }
                              ]
                            },
                            {
                              title: "Core Strengthening",
                              count: 4,
                              description: "Stabilizes the lumbar spine and pelvis.",
                              exercises: [
                                {
                                  title: "Forearm Plank",
                                  description: "Support body on forearms and toes in straight line to build endurance.",
                                  sets: 3,
                                  repetitions: "30 sec hold",
                                  restTime: "45 sec",
                                  equipment: "Mat",
                                  difficulty: "Medium",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Dead Bug",
                                  description: "Lie on back, lower opposite arm and leg while keeping lower back flat.",
                                  sets: 3,
                                  repetitions: "12 reps each",
                                  restTime: "30 sec",
                                  equipment: "None",
                                  difficulty: "Medium",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Side Plank Hold",
                                  description: "Lie on side, prop body on one elbow and feet to engage obliques.",
                                  sets: 3,
                                  repetitions: "20 sec hold",
                                  restTime: "30 sec",
                                  equipment: "Mat",
                                  difficulty: "Medium",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Bird-Dog Extension",
                                  description: "Extend opposite arm and leg while keeping torso stable to engage core.",
                                  sets: 3,
                                  repetitions: "10 reps each",
                                  restTime: "30 sec",
                                  equipment: "Mat",
                                  difficulty: "Medium",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                }
                              ]
                            },
                            {
                              title: "Mobility & Flexibility",
                              count: 4,
                              description: "Improves range of motion in hips and legs.",
                              exercises: [
                                {
                                  title: "Hamstring Stretch",
                                  description: "Lie on back, loop strap around foot and lift leg to stretch hamstrings.",
                                  sets: 3,
                                  repetitions: "30 sec hold",
                                  restTime: "20 sec",
                                  equipment: "Strap",
                                  difficulty: "Easy",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Hip Flexor Stretch",
                                  description: "Kneel on one knee, push hips forward gently to stretch hip flexors.",
                                  sets: 3,
                                  repetitions: "20 sec hold",
                                  restTime: "20 sec",
                                  equipment: "Mat",
                                  difficulty: "Easy",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Cobra Stretch",
                                  description: "Lie face down, press hands into floor to lift chest and extend back.",
                                  sets: 3,
                                  repetitions: "15 sec hold",
                                  restTime: "15 sec",
                                  equipment: "Mat",
                                  difficulty: "Easy",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                },
                                {
                                  title: "Chest Opener Stretch",
                                  description: "Place hand on wall and rotate body away to open shoulders and chest.",
                                  sets: 3,
                                  repetitions: "10 reps",
                                  restTime: "15 sec",
                                  equipment: "Wall",
                                  difficulty: "Easy",
                                  frequency: "Daily",
                                  duration: 5,
                                  videoUrl: ""
                                }
                              ]
                            }
                          ];

                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                              
                              {/* 2-Column Grid Layout */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '30px' }}>
                                
                                {/* Left Column: Exercises Table */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                        Home Exercises (Prescribed)
                                      </h3>
                                      <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                        Prescribe home exercises to help patients recover faster and maintain progress.
                                      </p>
                                    </div>
                                    <button 
                                      type="button"
                                      className="btn btn-outline"
                                      onClick={() => {
                                        setEditingExerciseIndex(null);
                                        setExerciseFormTitle('');
                                        setExerciseFormDesc('');
                                        setExerciseFormSets(3);
                                        setExerciseFormReps('10 reps');
                                        setExerciseFormRestTime('30 sec');
                                        setExerciseFormEquipment('None');
                                        setExerciseFormDifficulty('Medium');
                                        setExerciseFormFrequency('Daily');
                                        setExerciseFormDuration(5);
                                        setExerciseFormVideoUrl('');
                                        setShowExerciseModal(true);
                                      }}
                                      style={{
                                        borderColor: '#0d9488',
                                        color: '#0d9488',
                                        fontWeight: '700',
                                        padding: '8px 16px',
                                        fontSize: '0.88rem',
                                        borderRadius: '8px',
                                        backgroundColor: 'transparent'
                                      }}
                                    >
                                      + Add Exercise
                                    </button>
                                  </div>

                                  <div className="glass-panel" style={{ overflowX: 'auto', padding: 0, borderRadius: '12px', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-card)' }}>
                                    <table className="table" style={{ width: '100%', borderCollapse: 'collapse', margin: 0 }}>
                                      <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Exercise
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Sets
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Reps
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Rest
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Equipment
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'right', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Actions
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {sessionApptExercises.length === 0 ? (
                                          <tr>
                                            <td colSpan="6" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                                              No home exercises prescribed yet. Add customized ones or use quick-add templates.
                                            </td>
                                          </tr>
                                        ) : (
                                          sessionApptExercises.map((ex, idx) => (
                                            <tr key={idx} style={{ borderBottom: idx < sessionApptExercises.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                                              <td style={{ padding: '18px 20px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                  {/* Exercise icon box */}
                                                  <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'rgba(13, 148, 136, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                      <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
                                                      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
                                                      <line x1="6" y1="2" x2="6" y2="4"></line>
                                                      <line x1="10" y1="2" x2="10" y2="4"></line>
                                                      <line x1="14" y1="2" x2="14" y2="4"></line>
                                                    </svg>
                                                  </div>
                                                  <div>
                                                    <div style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{ex.title}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                      <span style={{ backgroundColor: 'rgba(255,255,255,0.03)', padding: '2px 6px', borderRadius: '4px' }}>{ex.difficulty || 'Medium'}</span>
                                                      <span>•</span>
                                                      <span>{ex.frequency || 'Daily'}</span>
                                                    </div>
                                                  </div>
                                                </div>
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                                {ex.sets || 3}
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                                {ex.repetitions}
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                                {ex.restTime || '30 sec'}
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                                {ex.equipment || 'None'}
                                              </td>
                                              <td style={{ padding: '18px 20px', textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                  {/* Edit */}
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setEditingExerciseIndex(idx);
                                                      setExerciseFormTitle(ex.title);
                                                      setExerciseFormDesc(ex.description);
                                                      setExerciseFormSets(ex.sets || 3);
                                                      setExerciseFormReps(ex.repetitions);
                                                      setExerciseFormRestTime(ex.restTime || '30 sec');
                                                      setExerciseFormEquipment(ex.equipment || 'None');
                                                      setExerciseFormDifficulty(ex.difficulty || 'Medium');
                                                      setExerciseFormFrequency(ex.frequency || 'Daily');
                                                      setExerciseFormDuration(ex.duration || 5);
                                                      setExerciseFormVideoUrl(ex.videoUrl || '');
                                                      setShowExerciseModal(true);
                                                    }}
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                  >
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                      <path d="M12 20h9"></path>
                                                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                                    </svg>
                                                  </button>
                                                  {/* Delete */}
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      if (confirm('Are you sure you want to remove this exercise?')) {
                                                        setSessionApptExercises(sessionApptExercises.filter((_, i) => i !== idx));
                                                        showToast('Exercise removed.');
                                                      }
                                                    }}
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                  >
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                      <polyline points="3 6 5 6 21 6"></polyline>
                                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                    </svg>
                                                  </button>
                                                </div>
                                              </td>
                                            </tr>
                                          ))
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>

                                {/* Right Column: Sidebar Templates */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div>
                                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                      Quick Add from Templates
                                    </h3>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                      Select pre-configured rehabilitation routines to add immediately.
                                    </p>
                                  </div>

                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {presetTemplates.map((tmpl, tIdx) => (
                                      <div 
                                        key={tIdx} 
                                        className="glass-panel" 
                                        style={{ 
                                          padding: '20px', 
                                          border: '1px solid var(--border-light)', 
                                          borderRadius: '12px',
                                          backgroundColor: 'rgba(255, 255, 255, 0.01)',
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: '12px'
                                        }}
                                      >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <span style={{ fontWeight: '800', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                                            {tmpl.title}
                                          </span>
                                          <span style={{ backgroundColor: 'rgba(13, 148, 136, 0.1)', color: '#0d9488', padding: '3px 8px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
                                            {tmpl.count} Exercises
                                          </span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                                          {tmpl.description}
                                        </p>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '4px 0' }}>
                                          {tmpl.exercises.map((e, eIdx) => (
                                            <span key={eIdx} style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.75rem', padding: '3px 8px', borderRadius: '4px' }}>
                                              {e.title}
                                            </span>
                                          ))}
                                        </div>
                                        <button
                                          type="button"
                                          className="btn btn-outline"
                                          onClick={() => {
                                            // Prevent adding duplicates
                                            const existingTitles = sessionApptExercises.map(e => e.title);
                                            const toAdd = tmpl.exercises.filter(e => !existingTitles.includes(e.title));
                                            if (toAdd.length > 0) {
                                              setSessionApptExercises([...sessionApptExercises, ...toAdd]);
                                              showToast(`Added ${toAdd.length} exercises from ${tmpl.title}!`);
                                            } else {
                                              showToast('All exercises from this template are already assigned.');
                                            }
                                          }}
                                          style={{
                                            width: '100%',
                                            padding: '8px',
                                            fontSize: '0.82rem',
                                            fontWeight: '700',
                                            borderRadius: '8px',
                                            borderColor: '#0d9488',
                                            color: '#0d9488',
                                            backgroundColor: 'transparent'
                                          }}
                                        >
                                          + Add Template Exercises
                                        </button>
                                      </div>
                                    ))}

                                    {/* Clinic Database Templates List (If Any) */}
                                    {caExerciseTemplates && caExerciseTemplates.length > 0 && (
                                      <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                                        <span style={{ fontWeight: '800', color: 'var(--text-primary)', fontSize: '0.9rem', display: 'block', marginBottom: '10px' }}>
                                          Clinic Exercise Library
                                        </span>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                                          {caExerciseTemplates.map((tmpl) => (
                                            <div 
                                              key={tmpl._id} 
                                              onClick={() => {
                                                const exists = sessionApptExercises.some(e => e.title === tmpl.title);
                                                if (exists) {
                                                  showToast(`${tmpl.title} is already assigned.`);
                                                  return;
                                                }
                                                const newItem = {
                                                  title: tmpl.title,
                                                  description: tmpl.description || '',
                                                  sets: tmpl.sets || 3,
                                                  repetitions: tmpl.repetitions || '10 reps',
                                                  restTime: tmpl.restTime || '30 sec',
                                                  equipment: tmpl.equipment || 'None',
                                                  difficulty: tmpl.difficulty || 'Medium',
                                                  frequency: tmpl.frequency || 'Daily',
                                                  duration: tmpl.duration || 5,
                                                  videoUrl: tmpl.videoUrl || ''
                                                };
                                                setSessionApptExercises([...sessionApptExercises, newItem]);
                                                showToast(`Added ${tmpl.title}!`);
                                              }}
                                              style={{ 
                                                display: 'flex', 
                                                justifyContent: 'space-between', 
                                                alignItems: 'center', 
                                                padding: '8px 12px', 
                                                borderRadius: '8px', 
                                                backgroundColor: 'rgba(255,255,255,0.02)', 
                                                border: '1px solid var(--border-light)',
                                                cursor: 'pointer',
                                                fontSize: '0.82rem'
                                              }}
                                            >
                                              <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{tmpl.title}</span>
                                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>+ Add</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>

                              </div>

                              {/* Modal form popup backdrop */}
                              {showExerciseModal && (
                                <div style={{
                                  position: 'fixed',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0,0,0,0.5)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  zIndex: 1000,
                                  backdropFilter: 'blur(4px)'
                                }}>
                                  <div className="glass-panel" style={{
                                    width: '480px',
                                    padding: '30px',
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-light)',
                                    borderRadius: '12px',
                                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '16px',
                                    maxHeight: '90vh',
                                    overflowY: 'auto'
                                  }}>
                                    <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '800' }}>
                                      {editingExerciseIndex !== null ? 'Edit Exercise Prescription' : 'Prescribe Home Exercise'}
                                    </h3>
                                    
                                    <div className="form-group">
                                      <label className="form-label">Exercise Name</label>
                                      <input 
                                        type="text" 
                                        className="form-input" 
                                        value={exerciseFormTitle} 
                                        onChange={(e) => setExerciseFormTitle(e.target.value)} 
                                        placeholder="e.g. Cat-Cow Stretch" 
                                      />
                                    </div>

                                    <div className="form-group">
                                      <label className="form-label">Description / Instructions</label>
                                      <textarea 
                                        className="form-textarea" 
                                        value={exerciseFormDesc} 
                                        onChange={(e) => setExerciseFormDesc(e.target.value)} 
                                        placeholder="Lie flat on your back, pull knees gently to chest..." 
                                        rows="2"
                                        style={{ resize: 'none' }}
                                      />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                      <div className="form-group">
                                        <label className="form-label">Sets</label>
                                        <input 
                                          type="number" 
                                          className="form-input" 
                                          value={exerciseFormSets} 
                                          onChange={(e) => setExerciseFormSets(Number(e.target.value))} 
                                          min="1" 
                                        />
                                      </div>

                                      <div className="form-group">
                                        <label className="form-label">Repetitions</label>
                                        <input 
                                          type="text" 
                                          className="form-input" 
                                          value={exerciseFormReps} 
                                          onChange={(e) => setExerciseFormReps(e.target.value)} 
                                          placeholder="e.g. 10 reps" 
                                        />
                                      </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                      <div className="form-group">
                                        <label className="form-label">Rest Time</label>
                                        <input 
                                          type="text" 
                                          className="form-input" 
                                          value={exerciseFormRestTime} 
                                          onChange={(e) => setExerciseFormRestTime(e.target.value)} 
                                          placeholder="e.g. 30 sec" 
                                        />
                                      </div>

                                      <div className="form-group">
                                        <label className="form-label">Equipment</label>
                                        <input 
                                          type="text" 
                                          className="form-input" 
                                          value={exerciseFormEquipment} 
                                          onChange={(e) => setExerciseFormEquipment(e.target.value)} 
                                          placeholder="e.g. None / Resistance Band" 
                                        />
                                      </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                      <div className="form-group">
                                        <label className="form-label">Difficulty</label>
                                        <select 
                                          className="form-select" 
                                          value={exerciseFormDifficulty} 
                                          onChange={(e) => setExerciseFormDifficulty(e.target.value)}
                                        >
                                          <option value="Easy">Easy</option>
                                          <option value="Medium">Medium</option>
                                          <option value="Hard">Hard</option>
                                        </select>
                                      </div>

                                      <div className="form-group">
                                        <label className="form-label">Frequency</label>
                                        <select 
                                          className="form-select" 
                                          value={exerciseFormFrequency} 
                                          onChange={(e) => setExerciseFormFrequency(e.target.value)}
                                        >
                                          <option value="Daily">Daily</option>
                                          <option value="2x per day">2x per day</option>
                                          <option value="3x per day">3x per day</option>
                                          <option value="Every other day">Every other day</option>
                                          <option value="Weekly">Weekly</option>
                                        </select>
                                      </div>
                                    </div>

                                    <div className="form-group">
                                      <label className="form-label">Video URL (optional)</label>
                                      <input 
                                        type="url" 
                                        className="form-input" 
                                        value={exerciseFormVideoUrl} 
                                        onChange={(e) => setExerciseFormVideoUrl(e.target.value)} 
                                        placeholder="https://youtube.com/watch?v=..." 
                                      />
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                                      <button 
                                        type="button" 
                                        className="btn btn-outline" 
                                        onClick={() => setShowExerciseModal(false)}
                                      >
                                        Cancel
                                      </button>
                                      <button 
                                        type="button" 
                                        className="btn btn-primary"
                                        onClick={() => {
                                          if (!exerciseFormTitle.trim()) {
                                            showToast('Please enter an exercise title.');
                                            return;
                                          }
                                          const item = {
                                            title: exerciseFormTitle.trim(),
                                            description: exerciseFormDesc.trim(),
                                            sets: Number(exerciseFormSets),
                                            repetitions: exerciseFormReps.trim(),
                                            restTime: exerciseFormRestTime.trim(),
                                            equipment: exerciseFormEquipment.trim(),
                                            difficulty: exerciseFormDifficulty,
                                            frequency: exerciseFormFrequency,
                                            duration: Number(exerciseFormDuration),
                                            videoUrl: exerciseFormVideoUrl.trim()
                                          };
                                          
                                          if (editingExerciseIndex !== null) {
                                            const updated = [...sessionApptExercises];
                                            updated[editingExerciseIndex] = item;
                                            setSessionApptExercises(updated);
                                            showToast('Exercise prescription updated!');
                                          } else {
                                            setSessionApptExercises([...sessionApptExercises, item]);
                                            showToast('Exercise prescription added!');
                                          }
                                          
                                          setShowExerciseModal(false);
                                        }}
                                      >
                                        {editingExerciseIndex !== null ? 'Save Changes' : 'Prescribe'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                            </div>
                          );
                        })()}

                        {/* STEP 6: PRESCRIPTION & RECOMMENDATIONS (COMBINED) */}
                        {sessionStep === 6 && (() => {
                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                              
                              {/* 2-Column Grid Layout */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '30px' }}>
                                
                                {/* Left Column: Medication Prescription */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                        Medication Prescriptions
                                      </h3>
                                      <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                        Add therapeutic medications or topical items for this session.
                                      </p>
                                    </div>
                                    <button 
                                      type="button"
                                      className="btn btn-outline"
                                      onClick={() => {
                                        setEditingMedicationIndex(null);
                                        setMedicationFormName('');
                                        setMedicationFormDosage('');
                                        setMedicationFormFrequency('Once daily');
                                        setMedicationFormDuration('5 days');
                                        setMedicationFormInstructions('');
                                        setShowMedicationModal(true);
                                      }}
                                      style={{
                                        borderColor: '#0d9488',
                                        color: '#0d9488',
                                        fontWeight: '700',
                                        padding: '8px 16px',
                                        fontSize: '0.88rem',
                                        borderRadius: '8px',
                                        backgroundColor: 'transparent'
                                      }}
                                    >
                                      + Add Medication
                                    </button>
                                  </div>

                                  {/* Prescription Metadata (Title, Notes, Document URL) */}
                                  <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', backgroundColor: 'rgba(255, 255, 255, 0.01)' }}>
                                    <div className="form-group">
                                      <label className="form-label" style={{ fontWeight: '700' }}>Prescription Title / Symptoms Treated</label>
                                      <input 
                                        type="text" 
                                        className="form-input" 
                                        value={prescTitle} 
                                        onChange={(e) => setPrescTitle(e.target.value)} 
                                        placeholder="e.g. Pain Management for Spinal Stiffness" 
                                      />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px' }}>
                                      <div className="form-group">
                                        <label className="form-label" style={{ fontWeight: '700' }}>Document URL (Optional PDF)</label>
                                        <input 
                                          type="text" 
                                          className="form-input" 
                                          value={prescDocUrl} 
                                          onChange={(e) => setPrescDocUrl(e.target.value)} 
                                          placeholder="e.g. https://apex-clinic.com/docs/rx-123.pdf" 
                                        />
                                      </div>
                                      <div className="form-group">
                                        <label className="form-label" style={{ fontWeight: '700' }}>Overall Prescription Notes</label>
                                        <input 
                                          type="text" 
                                          className="form-input" 
                                          value={prescNotes} 
                                          onChange={(e) => setPrescNotes(e.target.value)} 
                                          placeholder="e.g. Take all medications after food." 
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Medications Table */}
                                  <div className="glass-panel" style={{ overflowX: 'auto', padding: 0, borderRadius: '12px', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-card)' }}>
                                    <table className="table" style={{ width: '100%', borderCollapse: 'collapse', margin: 0 }}>
                                      <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Medicine
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Dosage
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Frequency
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Duration
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'right', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Actions
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {activePrescriptions.length === 0 ? (
                                          <tr>
                                            <td colSpan="5" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                                              No medications added. Click "+ Add Medication" to prescribe.
                                            </td>
                                          </tr>
                                        ) : (
                                          activePrescriptions.map((med, idx) => (
                                            <tr key={idx} style={{ borderBottom: idx < activePrescriptions.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                                              <td style={{ padding: '18px 20px' }}>
                                                <div>
                                                  <div style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{med.medicine}</div>
                                                  {med.instructions && (
                                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{med.instructions}</div>
                                                  )}
                                                </div>
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                                {med.dosage}
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                                {med.frequency}
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                                                {med.duration}
                                              </td>
                                              <td style={{ padding: '18px 20px', textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setEditingMedicationIndex(idx);
                                                      setMedicationFormName(med.medicine);
                                                      setMedicationFormDosage(med.dosage);
                                                      setMedicationFormFrequency(med.frequency);
                                                      setMedicationFormDuration(med.duration);
                                                      setMedicationFormInstructions(med.instructions);
                                                      setShowMedicationModal(true);
                                                    }}
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                  >
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                      <path d="M12 20h9"></path>
                                                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                                    </svg>
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setActivePrescriptions(activePrescriptions.filter((_, i) => i !== idx));
                                                      showToast('Medication removed.');
                                                    }}
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                  >
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                      <polyline points="3 6 5 6 21 6"></polyline>
                                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                    </svg>
                                                  </button>
                                                </div>
                                              </td>
                                            </tr>
                                          ))
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>

                                {/* Right Column: Rehabilitation Recommendations */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                                        Care Recommendations
                                      </h3>
                                      <p style={{ margin: '4px 0 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                                        Add lifestyle, home-care, or physical restrictions.
                                      </p>
                                    </div>
                                    <button 
                                      type="button"
                                      className="btn btn-outline"
                                      onClick={() => {
                                        setEditingRecommendationIndex(null);
                                        setRecommendationFormType('Activity');
                                        setRecommendationFormDetails('');
                                        setShowRecommendationModal(true);
                                      }}
                                      style={{
                                        borderColor: '#0d9488',
                                        color: '#0d9488',
                                        fontWeight: '700',
                                        padding: '8px 16px',
                                        fontSize: '0.88rem',
                                        borderRadius: '8px',
                                        backgroundColor: 'transparent'
                                      }}
                                    >
                                      + Add Recommendation
                                    </button>
                                  </div>

                                  {/* Recommendations Table */}
                                  <div className="glass-panel" style={{ overflowX: 'auto', padding: 0, borderRadius: '12px', border: '1px solid var(--border-light)', backgroundColor: 'var(--bg-card)' }}>
                                    <table className="table" style={{ width: '100%', borderCollapse: 'collapse', margin: 0 }}>
                                      <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)', width: '30%' }}>
                                            Type
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'left', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                            Details / Instructions
                                          </th>
                                          <th style={{ padding: '16px 20px', textAlign: 'right', fontWeight: '700', fontSize: '0.82rem', textTransform: 'uppercase', color: 'var(--text-muted)', width: '20%' }}>
                                            Actions
                                          </th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {activeRecommendations.length === 0 ? (
                                          <tr>
                                            <td colSpan="3" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>
                                              No recommendations added. Click "+ Add Recommendation" to add.
                                            </td>
                                          </tr>
                                        ) : (
                                          activeRecommendations.map((rec, idx) => (
                                            <tr key={idx} style={{ borderBottom: idx < activeRecommendations.length - 1 ? '1px solid var(--border-light)' : 'none' }}>
                                              <td style={{ padding: '18px 20px' }}>
                                                <span style={{
                                                  fontSize: '0.8rem',
                                                  fontWeight: '700',
                                                  padding: '4px 10px',
                                                  borderRadius: '20px',
                                                  backgroundColor: rec.type === 'Restrictions' ? 'rgba(239, 68, 68, 0.08)' : (rec.type === 'Lifestyle' ? 'rgba(2, 132, 199, 0.08)' : 'rgba(13, 148, 136, 0.08)'),
                                                  color: rec.type === 'Restrictions' ? '#EF4444' : (rec.type === 'Lifestyle' ? '#0284c7' : '#0d9488')
                                                }}>
                                                  {rec.type}
                                                </span>
                                              </td>
                                              <td style={{ padding: '18px 20px', color: 'var(--text-secondary)', fontSize: '0.88rem', whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: '1.4' }}>
                                                {rec.details}
                                              </td>
                                              <td style={{ padding: '18px 20px', textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '14px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setEditingRecommendationIndex(idx);
                                                      setRecommendationFormType(rec.type);
                                                      setRecommendationFormDetails(rec.details);
                                                      setShowRecommendationModal(true);
                                                    }}
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                  >
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                      <path d="M12 20h9"></path>
                                                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                                                    </svg>
                                                  </button>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setActiveRecommendations(activeRecommendations.filter((_, i) => i !== idx));
                                                      showToast('Recommendation removed.');
                                                    }}
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                  >
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                      <polyline points="3 6 5 6 21 6"></polyline>
                                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                                    </svg>
                                                  </button>
                                                </div>
                                              </td>
                                            </tr>
                                          ))
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>

                              </div>

                              {/* Add/Edit Medication Modal Overlay */}
                              {showMedicationModal && (
                                <div style={{
                                  position: 'fixed',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0,0,0,0.5)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  zIndex: 1000,
                                  backdropFilter: 'blur(4px)'
                                }}>
                                  <div className="glass-panel" style={{
                                    width: '450px',
                                    padding: '30px',
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-light)',
                                    borderRadius: '12px',
                                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '16px'
                                  }}>
                                    <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '800' }}>
                                      {editingMedicationIndex !== null ? 'Edit Medication Details' : 'Add Prescription'}
                                    </h3>

                                    <div className="form-group">
                                      <label className="form-label">Medicine</label>
                                      <input 
                                        type="text" 
                                        className="form-input" 
                                        value={medicationFormName} 
                                        onChange={(e) => setMedicationFormName(e.target.value)} 
                                        placeholder="e.g. Ibuprofen" 
                                      />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                      <div className="form-group">
                                        <label className="form-label">Dosage</label>
                                        <input 
                                          type="text" 
                                          className="form-input" 
                                          value={medicationFormDosage} 
                                          onChange={(e) => setMedicationFormDosage(e.target.value)} 
                                          placeholder="e.g. 400 mg" 
                                        />
                                      </div>
                                      <div className="form-group">
                                        <label className="form-label">Frequency</label>
                                        <input 
                                          type="text" 
                                          className="form-input" 
                                          value={medicationFormFrequency} 
                                          onChange={(e) => setMedicationFormFrequency(e.target.value)} 
                                          placeholder="e.g. 2 times daily" 
                                        />
                                      </div>
                                    </div>

                                    <div className="form-group">
                                      <label className="form-label">Duration</label>
                                      <input 
                                        type="text" 
                                        className="form-input" 
                                        value={medicationFormDuration} 
                                        onChange={(e) => setMedicationFormDuration(e.target.value)} 
                                        placeholder="e.g. 5 days" 
                                      />
                                    </div>

                                    <div className="form-group">
                                      <label className="form-label">Instructions (optional)</label>
                                      <input 
                                        type="text" 
                                        className="form-input" 
                                        value={medicationFormInstructions} 
                                        onChange={(e) => setMedicationFormInstructions(e.target.value)} 
                                        placeholder="e.g. Take after food" 
                                      />
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                                      <button 
                                        type="button" 
                                        className="btn btn-outline" 
                                        onClick={() => setShowMedicationModal(false)}
                                      >
                                        Cancel
                                      </button>
                                      <button 
                                        type="button" 
                                        className="btn btn-primary"
                                        onClick={() => {
                                          if (!medicationFormName.trim()) {
                                            showToast('Please enter a medicine name.');
                                            return;
                                          }
                                          const item = {
                                            medicine: medicationFormName.trim(),
                                            dosage: medicationFormDosage.trim(),
                                            frequency: medicationFormFrequency.trim(),
                                            duration: medicationFormDuration.trim(),
                                            instructions: medicationFormInstructions.trim()
                                          };
                                          
                                          if (editingMedicationIndex !== null) {
                                            const updated = [...activePrescriptions];
                                            updated[editingMedicationIndex] = item;
                                            setActivePrescriptions(updated);
                                            showToast('Prescription medication updated!');
                                          } else {
                                            setActivePrescriptions([...activePrescriptions, item]);
                                            showToast('Prescription medication added!');
                                          }
                                          
                                          setShowMedicationModal(false);
                                        }}
                                      >
                                        {editingMedicationIndex !== null ? 'Save Changes' : 'Add Medication'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Add/Edit Recommendation Modal Overlay */}
                              {showRecommendationModal && (
                                <div style={{
                                  position: 'fixed',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0,0,0,0.5)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  zIndex: 1000,
                                  backdropFilter: 'blur(4px)'
                                }}>
                                  <div className="glass-panel" style={{
                                    width: '450px',
                                    padding: '30px',
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-light)',
                                    borderRadius: '12px',
                                    boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '16px'
                                  }}>
                                    <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '800' }}>
                                      {editingRecommendationIndex !== null ? 'Edit Recommendation Details' : 'Add Recommendation'}
                                    </h3>

                                    <div className="form-group">
                                      <label className="form-label">Recommendation Type</label>
                                      <select 
                                        className="form-select" 
                                        value={recommendationFormType} 
                                        onChange={(e) => setRecommendationFormType(e.target.value)}
                                      >
                                        <option value="Activity">Activity</option>
                                        <option value="Lifestyle">Lifestyle</option>
                                        <option value="Diet">Diet</option>
                                        <option value="Home-care">Home-care</option>
                                        <option value="Restrictions">Restrictions</option>
                                        <option value="Other">Other</option>
                                      </select>
                                    </div>

                                    <div className="form-group">
                                      <label className="form-label">Details / Instructions</label>
                                      <textarea 
                                        className="form-textarea" 
                                        value={recommendationFormDetails} 
                                        onChange={(e) => setRecommendationFormDetails(e.target.value)} 
                                        placeholder="e.g. Avoid heavy lifting and prolonged sitting." 
                                        rows="4"
                                      />
                                    </div>

                                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px', justifyContent: 'flex-end' }}>
                                      <button 
                                        type="button" 
                                        className="btn btn-outline" 
                                        onClick={() => setShowRecommendationModal(false)}
                                      >
                                        Cancel
                                      </button>
                                      <button 
                                        type="button" 
                                        className="btn btn-primary"
                                        onClick={() => {
                                          if (!recommendationFormDetails.trim()) {
                                            showToast('Please enter recommendation details.');
                                            return;
                                          }
                                          const item = {
                                            type: recommendationFormType,
                                            details: recommendationFormDetails.trim()
                                          };
                                          
                                          if (editingRecommendationIndex !== null) {
                                            const updated = [...activeRecommendations];
                                            updated[editingRecommendationIndex] = item;
                                            setActiveRecommendations(updated);
                                            showToast('Recommendation updated!');
                                          } else {
                                            setActiveRecommendations([...activeRecommendations, item]);
                                            showToast('Recommendation added!');
                                          }
                                          
                                          setShowRecommendationModal(false);
                                        }}
                                      >
                                        {editingRecommendationIndex !== null ? 'Save Changes' : 'Add Recommendation'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                            </div>
                          );
                        })()}

                        {/* STEP 7: CLINICAL NOTES */}
                        {sessionStep === 7 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>7. Clinical / Session Notes</h3>
                            <div className="form-group">
                              <label className="form-label">Free-form Clinical Notes (Required)</label>
                              <textarea 
                                className="form-textarea" 
                                value={activeTreatmentNotes} 
                                onChange={(e) => setActiveTreatmentNotes(e.target.value)} 
                                placeholder="Patient responded well. Focus on hamstring extension and range in the next visit..." 
                                rows="5"
                                required
                              />
                            </div>

                            {/* Upload Clinical Document Section */}
                            <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', marginTop: '10px' }}>
                              <h4 style={{ color: 'var(--secondary)', margin: '0 0 14px 0', fontSize: '1rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.03em' }}>📁 Upload Clinical Document / Report</h4>
                              <p style={{ margin: '0 0 16px 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                Upload any diagnostic reports, clinical findings, or reference sheets. This document will be instantly shared with the patient in their app under "Uploaded by Clinic".
                              </p>
                              
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'end', marginBottom: '16px' }}>
                                <div className="form-group">
                                  <label className="form-label">Document Title</label>
                                  <input 
                                    type="text" 
                                    className="form-input" 
                                    value={sessionDocTitle} 
                                    onChange={(e) => setSessionDocTitle(e.target.value)} 
                                    placeholder="e.g. Session 5 Progress Report" 
                                  />
                                </div>
                                <div className="form-group">
                                  <label className="form-label">Select Document File</label>
                                  <input 
                                    id="session-doc-file-input"
                                    type="file" 
                                    className="form-input" 
                                    onChange={(e) => setSessionDocFile(e.target.files[0])} 
                                    style={{ padding: '8px 12px' }}
                                  />
                                </div>
                              </div>

                              <button
                                type="button"
                                className="btn btn-outline"
                                onClick={handleUploadSessionDocument}
                                disabled={isUploadingSessionDoc}
                                style={{ padding: '10px 24px', fontWeight: '600' }}
                              >
                                {isUploadingSessionDoc ? 'Uploading...' : '⬆ Upload & Link to Patient Record'}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* STEP 8: FOLLOW-UP & COMPLETION */}
                        {sessionStep === 8 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <h3 style={{ color: 'var(--primary)', margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>8. Follow-up & Complete</h3>
                            <div className="form-group">
                              <label className="form-label">Follow-up Required?</label>
                              <select 
                                className="form-select" 
                                value={activeFollowUpRequired} 
                                onChange={(e) => setActiveFollowUpRequired(e.target.value)}
                              >
                                <option value="No">No</option>
                                <option value="Yes">Yes</option>
                              </select>
                            </div>

                            {activeFollowUpRequired === 'Yes' && (
                              <div className="form-group">
                                <label className="form-label">Recommended Next Visit Date</label>
                                <input 
                                  type="date" 
                                  className="form-input" 
                                  value={activeNextVisit} 
                                  onChange={(e) => setActiveNextVisit(e.target.value)} 
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Stepper Buttons Footer */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-light)', paddingTop: '20px', marginTop: '30px' }}>
                          <div style={{ display: 'flex', gap: '10px' }}>
                            {sessionStep > 1 && (
                              <button 
                                type="button" 
                                className="btn btn-outline" 
                                onClick={() => setSessionStep(sessionStep - 1)}
                                style={{ padding: '12px 24px' }}
                              >
                                ← Back
                              </button>
                            )}
                            <button 
                              type="button" 
                              className="btn btn-outline" 
                              onClick={handleLocalSaveProgress}
                              style={{ padding: '12px 24px' }}
                            >
                              Save Progress
                            </button>
                          </div>

                          {sessionStep < 8 && (
                            <button 
                              key="next-btn"
                              type="button" 
                              className="btn btn-secondary" 
                              onClick={() => {
                                // Basic validations on Next button
                                if (sessionStep === 3) {
                                  if (!activeComplaint) {
                                    showToast('Please enter the current complaint to proceed.');
                                    return;
                                  }
                                }
                                if (sessionStep === 4) {
                                  if (activeSessionTreatments.length === 0) {
                                    showToast('Please add at least one treatment intervention to proceed.');
                                    return;
                                  }
                                }
                                if (sessionStep === 7) {
                                  if (!activeTreatmentNotes.trim()) {
                                    showToast('Please enter clinical/session notes to proceed.');
                                    return;
                                  }
                                }
                                setSessionStep(sessionStep + 1);
                              }}
                              style={{ padding: '12px 30px' }}
                            >
                              Next →
                            </button>
                          )}
                          {sessionStep === 8 && (
                            <button 
                              key="submit-btn"
                              type="submit" 
                              className="btn btn-primary" 
                              style={{ padding: '12px 40px', fontWeight: '700' }}
                            >
                              Complete Session
                            </button>
                          )}
                        </div>

                      </form>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* VIEW: THERAPIST - MY SCHEDULE */}
          {currentView === 'therapist-schedule' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Schedule</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage your availability for the next 7 days</p>
              </div>

              {/* Date Selector Header Panel */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button className="btn btn-outline" style={{ padding: '8px 12px', display: 'flex', alignItems: 'center' }} onClick={() => setWeekOffset(weekOffset - 1)}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  
                  <button className="btn btn-outline" style={{ padding: '8px 12px', display: 'flex', alignItems: 'center' }} onClick={() => setWeekOffset(0)}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </button>

                  <div style={{ background: '#fff', border: '1px solid var(--border-light)', padding: '8px 16px', borderRadius: '10px', fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }}>
                    {(() => {
                      const dates = getNext7Days();
                      const start = dates[0];
                      const end = dates[6];
                      const startOpt = { month: 'short', day: 'numeric' };
                      const endOpt = { month: 'short', day: 'numeric', year: 'numeric' };
                      return `${start.toLocaleDateString('en-US', startOpt)} – ${end.toLocaleDateString('en-US', endOpt)}`;
                    })()}
                  </div>

                  <button className="btn btn-outline" style={{ padding: '8px 12px', display: 'flex', alignItems: 'center' }} onClick={() => setWeekOffset(weekOffset + 1)}>
                    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                  </button>
                </div>

                {/* Time slot duration banner */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(13, 148, 136, 0.05)', border: '1px solid rgba(13, 148, 136, 0.15)', padding: '10px 18px', borderRadius: '12px', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '600' }}>
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ flexShrink: 0 }}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span>Time slot duration is fixed to 30 minutes</span>
                </div>
              </div>

              {/* Legend row */}
              <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)' }} />
                  <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Available</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)' }} />
                  <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Booked</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: '#F8FAFC', border: '1px solid var(--border-light)' }} />
                  <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Not Available</span>
                </div>
              </div>

              {/* Weekly Calendar Grid */}
              <div style={{ background: '#fff', border: '1px solid var(--border-light)', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                {/* Header row */}
                <div style={{ display: 'grid', gridTemplateColumns: '100px repeat(7, 1fr)', borderBottom: '1px solid var(--border-light)', background: '#F8FAFC', position: 'sticky', top: 0, zIndex: 10 }}>
                  <div style={{ padding: '15px 10px', textAlign: 'center', fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-muted)', borderRight: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    Time
                  </div>
                  {getNext7Days().map((d, idx) => {
                    const isToday = d.toDateString() === new Date().toDateString();
                    return (
                      <div 
                        key={idx} 
                        style={{ 
                          padding: '15px 10px', 
                          textAlign: 'center', 
                          borderRight: idx < 6 ? '1px solid var(--border-light)' : 'none',
                          background: isToday ? 'rgba(13, 148, 136, 0.02)' : 'transparent'
                        }}
                      >
                        <div style={{ fontSize: '0.8rem', fontWeight: '700', color: isToday ? 'var(--primary)' : 'var(--text-secondary)', textTransform: 'uppercase' }}>
                          {d.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div style={{ fontSize: '1.05rem', fontWeight: '800', marginTop: '4px', color: isToday ? 'var(--primary)' : 'var(--text-primary)' }}>
                          {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Grid Body */}
                <div style={{ maxHeight: '600px', overflowY: 'auto', position: 'relative' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '100px repeat(7, 1fr)' }}>
                    {/* Time Labels Column */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {timeGridSlots.map((slot, idx) => (
                        <div 
                          key={idx} 
                          style={{ 
                            height: '75px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            fontSize: '0.8rem', 
                            fontWeight: '600', 
                            color: 'var(--text-secondary)', 
                            borderBottom: '1px solid var(--border-light)', 
                            borderRight: '1px solid var(--border-light)',
                            background: '#F8FAFC'
                          }}
                        >
                          {slot.display}
                        </div>
                      ))}
                    </div>

                    {/* Day Columns */}
                    {getNext7Days().map((dateObj, colIdx) => {
                      const dateStr = formatDateStr(dateObj);
                      
                      const hasAnySlot = timeGridSlots.some(slot => {
                        const isAvailable = weeklyAvailability.some(a => {
                          const aDateStr = formatDateStr(a.date);
                          return aDateStr === dateStr && a.startTime === slot.start;
                        });
                        const hasAppt = appointments.some(appt => {
                          const apptDateStr = formatDateStr(appt.date);
                          return apptDateStr === dateStr && appt.startTime === slot.start && !['Cancelled', 'REJECTED'].includes(appt.status);
                        });
                        return isAvailable || hasAppt;
                      });

                      if (!hasAnySlot) {
                        return (
                          <div 
                            key={colIdx} 
                            onClick={() => handleToggleGridSlot(dateObj, { start: '09:00', end: '09:30' })}
                            style={{ 
                              display: 'flex', 
                              flexDirection: 'column',
                              alignItems: 'center', 
                              justifyContent: 'center', 
                              borderRight: colIdx < 6 ? '1px solid var(--border-light)' : 'none',
                              background: 'rgba(248, 250, 252, 0.4)',
                              padding: '20px',
                              height: `${timeGridSlots.length * 75}px`,
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(13, 148, 136, 0.03)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(248, 250, 252, 0.4)'; }}
                          >
                            <div style={{ 
                              padding: '12px', 
                              borderRadius: '50%', 
                              background: '#fff', 
                              boxShadow: 'var(--shadow-sm)', 
                              marginBottom: '10px',
                              border: '1px solid var(--border-light)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              <svg width="20" height="20" fill="none" stroke="var(--text-muted)" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>Not Available</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--primary)', marginTop: '8px', fontWeight: '600' }}>+ Click to configure</span>
                          </div>
                        );
                      }

                      return (
                        <div 
                          key={colIdx} 
                          style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            borderRight: colIdx < 6 ? '1px solid var(--border-light)' : 'none' 
                          }}
                        >
                          {timeGridSlots.map((slot, rowIdx) => {
                            const isAvailable = weeklyAvailability.some(a => {
                              const aDateStr = formatDateStr(a.date);
                              return aDateStr === dateStr && a.startTime === slot.start;
                            });

                            const appt = appointments.find(appt => {
                              const apptDateStr = formatDateStr(appt.date);
                              return apptDateStr === dateStr && appt.startTime === slot.start && !['Cancelled', 'REJECTED'].includes(appt.status);
                            });

                            if (appt) {
                              const isPending = appt.status === 'REQUESTED';
                              return (
                                <div
                                  key={rowIdx}
                                  style={{
                                    height: '75px',
                                    padding: '6px 10px',
                                    borderBottom: '1px solid var(--border-light)',
                                    background: isPending ? 'rgba(245, 158, 11, 0.05)' : 'rgba(59, 130, 246, 0.05)',
                                    borderLeft: isPending ? '4px solid #f59e0b' : '4px solid #3b82f6',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    overflow: 'hidden'
                                  }}
                                >
                                  <div style={{ fontSize: '0.7rem', fontWeight: '700', color: isPending ? '#d97706' : '#2563eb' }}>
                                    {formatTimeStr(appt.startTime || slot.start)} - {formatTimeStr(appt.endTime || slot.end)}
                                  </div>
                                  <div style={{ fontSize: '0.78rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {appt.patient ? appt.patient.name : 'Patient'}
                                  </div>
                                  <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {isPending ? 'Requested' : appt.notes || 'Confirmed'}
                                  </div>
                                </div>
                              );
                            }

                            if (isAvailable) {
                              return (
                                <div
                                  key={rowIdx}
                                  onClick={() => handleToggleGridSlot(dateObj, slot)}
                                  style={{
                                    height: '75px',
                                    borderBottom: '1px solid var(--border-light)',
                                    background: 'rgba(16, 185, 129, 0.06)',
                                    color: '#059669',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.78rem',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                  }}
                                >
                                  {formatTimeStr(slot.start)}
                                </div>
                              );
                            }

                            return (
                              <div
                                key={rowIdx}
                                onClick={() => handleToggleGridSlot(dateObj, slot)}
                                style={{
                                  height: '75px',
                                  borderBottom: '1px solid var(--border-light)',
                                  background: 'transparent',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.8rem',
                                  color: 'rgba(0,0,0,0.05)',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(13, 148, 136, 0.02)'; e.currentTarget.style.color = 'var(--primary)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(0,0,0,0.05)'; }}
                              >
                                +
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Set Availability Footer Panel */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '25px', padding: '20px 30px', background: '#F8FAFC', border: '1px solid var(--border-light)', borderRadius: '16px' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>Set Availability (Next 7 Days)</h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Click on any 30-minute slot to mark it as available. Leave unselected slots as unavailable.</p>
                </div>
                <button 
                  className="btn btn-primary" 
                  onClick={handleSaveWeeklyAvailability}
                  disabled={loadingSchedule}
                  style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                  <span>{loadingSchedule ? 'Saving...' : 'Save Availability'}</span>
                </button>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - EXERCISE LIBRARY */}
          {currentView === 'patients' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Your Patients</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Primary Branch</th>
                        <th>Injury Profile</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients.map(p => (
                        <tr key={p._id}>
                          <td style={{ fontWeight: '600' }}>{p.name}</td>
                          <td>{p.email}</td>
                          <td>{p.primaryBranch ? p.primaryBranch.name : 'N/A'}</td>
                          <td>{p.injuryNotes || 'No notes yet'}</td>
                          <td>
                            <button 
                              className="btn btn-primary" 
                              onClick={() => handleViewPatientDetails(p)}
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            >
                              Open Profile
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Add Patient Record</h3>
                <form onSubmit={handleCreatePatient}>
                  <div className="form-group">
                    <label className="form-label">Patient Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newPatientName} 
                      onChange={(e) => setNewPatientName(e.target.value)} 
                      placeholder="Bruce Wayne" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input 
                      type="email" 
                      className="form-input" 
                      value={newPatientEmail} 
                      onChange={(e) => setNewPatientEmail(e.target.value)} 
                      placeholder="wayne@gmail.com" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Login Password (For Mobile App)</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      value={newPatientPassword} 
                      onChange={(e) => setNewPatientPassword(e.target.value)} 
                      placeholder="Welcome123" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newPatientPhone} 
                      onChange={(e) => setNewPatientPhone(e.target.value)} 
                      placeholder="+1 (555) 012-3456" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Branch Office</label>
                    <select 
                      className="form-select" 
                      value={newPatientBranch} 
                      onChange={(e) => setNewPatientBranch(e.target.value)}
                      required
                    >
                      <option value="">-- Select Branch --</option>
                      {branches.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Therapist</label>
                    <select 
                      className="form-select" 
                      value={newPatientTherapist} 
                      onChange={(e) => setNewPatientTherapist(e.target.value)}
                    >
                      <option value="">-- Select Therapist --</option>
                      <option value={user._id}>{user.name} (Me)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Primary Injury Diagnostics</label>
                    <textarea 
                      className="form-textarea" 
                      value={newPatientInjuryNotes} 
                      onChange={(e) => setNewPatientInjuryNotes(e.target.value)} 
                      placeholder="Spinal stiffness, cervical compression details..." 
                      rows="2"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Register Patient
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: THERAPIST - PATIENT DETAILS & RECOVERY PLANNING */}
          {currentView === 'patient-details' && selectedPatient && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2>Patient File: {selectedPatient.name}</h2>
                <button className="btn btn-outline" onClick={() => { setCurrentView('patients'); setActiveConductAppointmentId(null); }}>
                  ← Back to Directory
                </button>
              </div>

              {activeConductAppointmentId && (
                <div className="glass-panel" style={{ padding: '30px', border: '2px solid var(--secondary)', marginBottom: '30px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '15px' }}>
                    <h3 style={{ color: 'var(--secondary)', margin: 0 }}>⚡ Clinical Session Workspace: Active Consultation</h3>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>Step {sessionStep} of 7</span>
                  </div>

                  {/* Horizontal Stepper Bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', gap: '8px', overflowX: 'auto', paddingBottom: '10px' }}>
                    {[
                      { step: 1, label: 'Clinical Profile' },
                      { step: 2, label: 'Clinical Assessment' },
                      { step: 3, label: 'Treatment Provided' },
                      { step: 4, label: 'Treatment Plan' },
                      { step: 5, label: 'Assign Exercises' },
                      { step: 6, label: 'Follow Up' },
                      { step: 7, label: 'Final Notes' }
                    ].map((s) => {
                      const isActive = sessionStep === s.step;
                      const isCompleted = sessionStep > s.step;
                      return (
                        <div key={s.step} style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: '110px' }}>
                          <button
                            type="button"
                            onClick={() => setSessionStep(s.step)}
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '16px',
                              backgroundColor: isActive ? 'var(--secondary)' : (isCompleted ? 'var(--primary)' : 'rgba(255,255,255,0.05)'),
                              color: '#ffffff',
                              border: 'none',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              marginRight: '8px',
                              transition: 'all 0.2s'
                            }}
                          >
                            {isCompleted ? '✓' : s.step}
                          </button>
                          <span style={{ 
                            fontSize: '0.8rem', 
                            color: isActive ? 'var(--secondary)' : (isCompleted ? 'var(--text)' : 'var(--text-secondary)'),
                            fontWeight: isActive ? 'bold' : 'normal',
                            whiteSpace: 'nowrap'
                          }}>
                            {s.label}
                          </span>
                          {s.step < 7 && (
                            <div style={{ 
                              flex: 1, 
                              height: '2px', 
                              backgroundColor: isCompleted ? 'var(--primary)' : 'rgba(255,255,255,0.1)', 
                              marginLeft: '8px',
                              minWidth: '15px'
                            }} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <form onSubmit={handleCompleteActiveSession}>
                    {/* STEP 1: CLINICAL PROFILE */}
                    {sessionStep === 1 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                        <h4 style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}>1. Clinical Profile & Medical Documents</h4>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                          {/* Column 1: Clinical Profile Info */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div className="form-group">
                              <label className="form-label">Allergies</label>
                              <textarea 
                                className="form-textarea" 
                                value={patientAllergies} 
                                onChange={(e) => setPatientAllergies(e.target.value)} 
                                placeholder="e.g. Penicillin, Latex" 
                                rows="2"
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Current Medications</label>
                              <textarea 
                                className="form-textarea" 
                                value={patientMedications} 
                                onChange={(e) => setPatientMedications(e.target.value)} 
                                placeholder="e.g. Ibuprofen 400mg as needed" 
                                rows="2"
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Previous Injuries</label>
                              <textarea 
                                className="form-textarea" 
                                value={patientInjuries} 
                                onChange={(e) => setPatientInjuries(e.target.value)} 
                                placeholder="e.g. ACL reconstruction 2022" 
                                rows="2"
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Relevant Clinical Information</label>
                              <textarea 
                                className="form-textarea" 
                                value={patientClinicalInfo} 
                                onChange={(e) => setPatientClinicalInfo(e.target.value)} 
                                placeholder="e.g. Hypertension controlled with medication" 
                                rows="2"
                              />
                            </div>
                            <button 
                              type="button" 
                              className="btn btn-primary" 
                              onClick={handleSaveClinicalProfile}
                              style={{ width: '100%', marginTop: '10px' }}
                            >
                              Save Clinical Profile
                            </button>
                          </div>

                          {/* Column 2: Medical Documents */}
                          <div className="glass-panel" style={{ padding: '24px', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                            <h5 style={{ marginBottom: '15px', color: 'var(--secondary)' }}>Clinical Documents</h5>
                            
                            <div style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '20px' }}>
                              <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label className="form-label">Document Title</label>
                                <input 
                                  type="text" 
                                  className="form-input" 
                                  value={newDocTitle} 
                                  onChange={(e) => setNewDocTitle(e.target.value)} 
                                  placeholder="e.g. Lumbar X-Ray Report" 
                                />
                              </div>
                              <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label className="form-label">Document URL</label>
                                <input 
                                  type="url" 
                                  className="form-input" 
                                  value={newDocUrl} 
                                  onChange={(e) => {
                                    setNewDocUrl(e.target.value);
                                    if (e.target.value) {
                                      setDocUploadFile(null);
                                      const fileInput = document.getElementById('session-doc-file-input');
                                      if (fileInput) fileInput.value = '';
                                    }
                                  }} 
                                  placeholder="e.g. https://example.com/reports/xray.pdf" 
                                  disabled={!!docUploadFile}
                                />
                              </div>

                              <div style={{ textAlign: 'center', margin: '8px 0', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                                — OR —
                              </div>

                              <div className="form-group" style={{ marginBottom: '12px' }}>
                                <label className="form-label">Upload Document File</label>
                                <input 
                                  id="session-doc-file-input"
                                  type="file" 
                                  className="form-input" 
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      setDocUploadFile(e.target.files[0]);
                                      setNewDocUrl('');
                                    } else {
                                      setDocUploadFile(null);
                                    }
                                  }} 
                                  disabled={!!newDocUrl}
                                />
                              </div>

                              <button 
                                type="button" 
                                className="btn btn-outline" 
                                style={{ width: '100%', marginTop: '10px' }}
                                onClick={handleAddMedicalDoc}
                              >
                                + Save Clinical Document
                              </button>
                            </div>

                            {(!selectedPatient.medicalDocuments || selectedPatient.medicalDocuments.length === 0) ? (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic' }}>No documents uploaded yet.</p>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '200px', overflowY: 'auto' }}>
                                {selectedPatient.medicalDocuments.map((doc, idx) => (
                                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-light)', backgroundColor: 'rgba(0,0,0,0.1)' }}>
                                    <div style={{ flex: 1, marginRight: '8px', overflow: 'hidden' }}>
                                      <strong style={{ fontSize: '0.85rem', color: 'var(--text)' }} title={doc.title}>{doc.title}</strong>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                        {doc.url}
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                      <a href={doc.url} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                                        View
                                      </a>
                                      <button 
                                        type="button" 
                                        className="btn btn-outline" 
                                        style={{ color: '#EF4444', borderColor: '#EF4444', padding: '4px 8px', fontSize: '0.75rem' }}
                                        onClick={async () => {
                                          try {
                                            const updatedDocs = selectedPatient.medicalDocuments.filter((_, dIdx) => dIdx !== idx);
                                            const res = await apiFetch(`/patients/${selectedPatient._id}`, {
                                              method: 'PUT',
                                              body: JSON.stringify({ medicalDocuments: updatedDocs })
                                            });
                                            setSelectedPatient(res.data);
                                            showToast('Document deleted');
                                          } catch (err) {
                                            showToast(err.message);
                                          }
                                        }}
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 2: CLINICAL ASSESSMENT */}
                    {sessionStep === 2 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                        <h4 style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}>2. Clinical Assessment</h4>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Current Complaint / Reason</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={activeComplaint} 
                              onChange={(e) => setActiveComplaint(e.target.value)} 
                              placeholder="e.g. Lower back pain, shoulder stiffness" 
                              required 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Affected Area / Body Part</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={activeAffectedArea} 
                              onChange={(e) => setActiveAffectedArea(e.target.value)} 
                              placeholder="e.g. Right shoulder, Lumbar spine" 
                              required 
                            />
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Pain Level (0-10)</label>
                            <input 
                              type="number" 
                              min="0" 
                              max="10" 
                              className="form-input" 
                              value={activePainLevel} 
                              onChange={(e) => setActivePainLevel(e.target.value)} 
                              required 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Mobility Score (0-10)</label>
                            <input 
                              type="number" 
                              min="0" 
                              max="10" 
                              className="form-input" 
                              value={activeMobilityScore} 
                              onChange={(e) => setActiveMobilityScore(e.target.value)} 
                              required 
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label className="form-label">Patient Subjective Reports</label>
                          <textarea 
                            className="form-textarea" 
                            value={activePatientReports} 
                            onChange={(e) => setActivePatientReports(e.target.value)} 
                            placeholder="Patient reports pain reduced since previous session..." 
                            rows="2"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Therapist Assessment Notes</label>
                          <textarea 
                            className="form-textarea" 
                            value={activeAssessmentNotes} 
                            onChange={(e) => setActiveAssessmentNotes(e.target.value)} 
                            placeholder="Improved passive hip flexion range, less local tenderness..." 
                            rows="3"
                          />
                        </div>
                      </div>
                    )}

                    {/* STEP 3: TREATMENT PROVIDED */}
                    {sessionStep === 3 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                        <h4 style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}>3. Treatment Provided</h4>
                        
                        <div className="form-group">
                          <label className="form-label">Treatment Provided</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={activeTreatmentProvided} 
                            onChange={(e) => setActiveTreatmentProvided(e.target.value)} 
                            placeholder="e.g. Manual Therapy, Soft Tissue Mobilization" 
                            required 
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Patient Response</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={activePatientResponse} 
                            onChange={(e) => setActivePatientResponse(e.target.value)} 
                            placeholder="e.g. Felt immediate relief, complained of mild soreness" 
                            required 
                          />
                        </div>
                      </div>
                    )}

                    {/* STEP 4: TREATMENT PLAN */}
                    {sessionStep === 4 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                        <h4 style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}>4. Rehabilitation & Treatment Plan</h4>
                        
                        <div className="form-group">
                          <label className="form-label">Clinical Condition</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={planCondition} 
                            onChange={(e) => setPlanCondition(e.target.value)} 
                            placeholder="e.g. Lumbar Herniated Disc" 
                            required 
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Plan Goals</label>
                          <textarea 
                            className="form-textarea" 
                            value={planGoals} 
                            onChange={(e) => setPlanGoals(e.target.value)} 
                            placeholder="e.g. Eliminate radiating leg pain, restore lumbar extension mobility" 
                            rows="2"
                            required
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Clinical Approach</label>
                          <textarea 
                            className="form-textarea" 
                            value={planApproach} 
                            onChange={(e) => setPlanApproach(e.target.value)} 
                            placeholder="e.g. Manual therapy, core stabilization exercises, patient education" 
                            rows="2"
                            required
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                          <div className="form-group">
                            <label className="form-label">Frequency (per week)</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={planFrequency} 
                              onChange={(e) => setPlanFrequency(e.target.value)} 
                              placeholder="e.g. 3 sessions/week" 
                              required 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Duration (weeks)</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={planDuration} 
                              onChange={(e) => setPlanDuration(e.target.value)} 
                              placeholder="e.g. 6 weeks" 
                              required 
                            />
                          </div>
                        </div>

                        <div className="form-group">
                          <label className="form-label">Plan Status</label>
                          <select 
                            className="form-select" 
                            value={planStatus} 
                            onChange={(e) => setPlanStatus(e.target.value)}
                          >
                            <option value="None">No Active Plan</option>
                            <option value="Active">Active Plan</option>
                            <option value="Completed">Completed Plan</option>
                          </select>
                        </div>
                        <button 
                          type="button" 
                          className="btn btn-outline" 
                          onClick={handleSaveTreatmentPlan}
                          style={{ alignSelf: 'flex-start' }}
                        >
                          Save Treatment Plan Update
                        </button>
                      </div>
                    )}

                    {/* STEP 5: ASSIGN EXERCISES */}
                    {sessionStep === 5 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                        <h4 style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}>5. Assign Rehabilitation Exercises</h4>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                          {/* Prescribe routine form */}
                          <div className="glass-panel" style={{ padding: '20px', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                            <h5 style={{ marginBottom: '15px', color: 'var(--secondary)' }}>Prescribe New Routine</h5>
                            
                            <div className="form-group" style={{ marginBottom: '12px' }}>
                              <label className="form-label" style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>📖 Load from Global Exercise Library</label>
                              <select 
                                className="form-select"
                                onChange={(e) => {
                                  const selected = saExerciseTemplates.find(tmpl => tmpl._id === e.target.value);
                                  if (selected) {
                                    setNewExTitle(selected.title || '');
                                    setNewExDesc(selected.description || '');
                                    setNewExVideoUrl(selected.videoUrl || '');
                                    setNewExReps(selected.repetitions || '3 sets of 10');
                                    setNewExFreq(selected.frequency || 'Daily');
                                    setNewExDuration(selected.duration || '10');
                                    setNewExDifficulty(selected.difficulty || 'Medium');
                                  }
                                }}
                                defaultValue=""
                                style={{ padding: '6px', fontSize: '0.85rem' }}
                              >
                                <option value="">-- Choose an exercise template --</option>
                                {saExerciseTemplates.map(tmpl => (
                                  <option key={tmpl._id} value={tmpl._id}>{tmpl.title} ({tmpl.difficulty})</option>
                                ))}
                              </select>
                            </div>

                            <div className="form-group" style={{ marginBottom: '12px' }}>
                              <label className="form-label">Exercise Title</label>
                              <input 
                                type="text" 
                                className="form-input" 
                                value={newExTitle} 
                                onChange={(e) => setNewExTitle(e.target.value)} 
                                placeholder="e.g. Thoracic Spinal Extension" 
                                required
                              />
                            </div>

                            <div className="form-group" style={{ marginBottom: '12px' }}>
                              <label className="form-label">Instructions Description</label>
                              <textarea 
                                className="form-textarea" 
                                value={newExDesc} 
                                onChange={(e) => setNewExDesc(e.target.value)} 
                                placeholder="e.g. Slowly lay on belly and extend elbows..." 
                                rows="3"
                                required
                              />
                            </div>

                            <div className="form-group" style={{ marginBottom: '12px' }}>
                              <label className="form-label">Video URL (YouTube/Vimeo Embed)</label>
                              <input 
                                type="url" 
                                className="form-input" 
                                value={newExVideoUrl} 
                                onChange={(e) => setNewExVideoUrl(e.target.value)} 
                                placeholder="https://www.youtube.com/embed/5a1iV_Y4wLw" 
                              />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                              <div className="form-group">
                                <label className="form-label">Repetitions</label>
                                <input 
                                  type="text" 
                                  className="form-input" 
                                  value={newExReps} 
                                  onChange={(e) => setNewExReps(e.target.value)} 
                                  placeholder="e.g. 3 sets of 10"
                                  required
                                />
                              </div>
                              <div className="form-group">
                                <label className="form-label">Frequency</label>
                                <input 
                                  type="text" 
                                  className="form-input" 
                                  value={newExFreq} 
                                  onChange={(e) => setNewExFreq(e.target.value)} 
                                  placeholder="e.g. Daily"
                                  required
                                />
                              </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                              <div className="form-group">
                                <label className="form-label">Duration (weeks)</label>
                                <input 
                                  type="number" 
                                  className="form-input" 
                                  value={newExDuration} 
                                  onChange={(e) => setNewExDuration(e.target.value)} 
                                  required
                                />
                              </div>
                              <div className="form-group">
                                <label className="form-label">Difficulty</label>
                                <select 
                                  className="form-select" 
                                  value={newExDifficulty} 
                                  onChange={(e) => setNewExDifficulty(e.target.value)}
                                >
                                  <option value="Easy">Easy</option>
                                  <option value="Medium">Medium</option>
                                  <option value="Hard">Hard</option>
                                </select>
                              </div>
                            </div>

                            <button 
                              type="button" 
                              className="btn btn-secondary" 
                              style={{ width: '100%', marginTop: '10px' }}
                              onClick={handlePrescribeExercise}
                            >
                              + Assign to Patient
                            </button>
                          </div>

                          {/* Prescribed List */}
                          <div>
                            <h5 style={{ marginBottom: '15px', color: 'var(--primary)' }}>Prescribed Routine List</h5>
                            {(!patientExercises || patientExercises.length === 0) ? (
                              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontStyle: 'italic' }}>No exercises assigned for this patient yet.</p>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '450px', overflowY: 'auto' }}>
                                {patientExercises.map((ex) => (
                                  <div key={ex._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-light)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                                    <div style={{ flex: 1, marginRight: '10px' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <strong style={{ fontSize: '0.9rem', color: 'var(--text)' }}>{ex.title}</strong>
                                        <span className="badge badge-info" style={{ fontSize: '0.7rem', padding: '2px 6px' }}>{ex.difficulty}</span>
                                      </div>
                                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0' }}>{ex.description}</p>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        🔄 {ex.repetitions} • 📅 {ex.frequency} • ⏳ {ex.duration} weeks
                                      </div>
                                    </div>
                                    <button 
                                      type="button" 
                                      className="btn btn-outline" 
                                      style={{ color: '#EF4444', borderColor: '#EF4444', padding: '4px 8px', fontSize: '0.75rem' }}
                                      onClick={async () => {
                                        try {
                                          await apiFetch(`/exercises/${ex._id}`, { method: 'DELETE' });
                                          showToast('Exercise routine removed');
                                          const refreshedEx = await apiFetch(`/exercises?patient=${selectedPatient._id}`);
                                          setPatientExercises(refreshedEx.data);
                                        } catch (err) {
                                          showToast(err.message);
                                        }
                                      }}
                                    >
                                      Remove
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STEP 6: FOLLOW UP */}
                    {sessionStep === 6 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                        <h4 style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}>6. Follow Up</h4>
                        
                        <div className="form-group">
                          <label className="form-label">Follow-up Required?</label>
                          <select 
                            className="form-select" 
                            value={activeFollowUpRequired} 
                            onChange={(e) => setActiveFollowUpRequired(e.target.value)}
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes - Recommended</option>
                          </select>
                        </div>

                        {activeFollowUpRequired === 'Yes' && (
                          <>
                            <div className="form-group">
                              <label className="form-label">Recommended Frequency</label>
                              <input 
                                type="text" 
                                className="form-input" 
                                value={activeFollowUpRecommended} 
                                onChange={(e) => setActiveFollowUpRecommended(e.target.value)} 
                                placeholder="e.g. 2 sessions/week" 
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label">Recommended Next Visit Window</label>
                              <input 
                                type="text" 
                                className="form-input" 
                                value={activeNextVisit} 
                                onChange={(e) => setActiveNextVisit(e.target.value)} 
                                placeholder="e.g. Within 3-4 days" 
                              />
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* STEP 7: FINAL NOTES */}
                    {sessionStep === 7 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                        <h4 style={{ color: 'var(--primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '6px' }}>7. Final Notes & Session Completion</h4>
                        
                        <div className="form-group">
                          <label className="form-label">Treatment / Session Notes (Required)</label>
                          <textarea 
                            className="form-textarea" 
                            value={activeTreatmentNotes} 
                            onChange={(e) => setActiveTreatmentNotes(e.target.value)} 
                            placeholder="Lumbar mobilization performed. Patient tolerated treatment well..." 
                            rows="4"
                            required
                          />
                        </div>
                      </div>
                    )}

                    {/* Wizard Control Buttons */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', borderTop: '1px solid var(--border-light)', paddingTop: '20px', marginTop: '20px' }}>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {sessionStep > 1 && (
                          <button 
                            type="button" 
                            className="btn btn-outline" 
                            onClick={() => setSessionStep(sessionStep - 1)}
                            style={{ padding: '12px 24px' }}
                          >
                            ← Back
                          </button>
                        )}
                        <button 
                          type="button" 
                          className="btn btn-outline" 
                          onClick={() => setActiveConductAppointmentId(null)} 
                          style={{ padding: '12px 24px', color: '#EF4444', borderColor: '#EF4444' }}
                        >
                          Cancel Session
                        </button>
                      </div>

                      {sessionStep < 7 && (
                        <button 
                          key="next-btn-7"
                          type="button" 
                          className="btn btn-secondary" 
                          onClick={() => {
                            // Basic validation on Next button
                            if (sessionStep === 2) {
                              if (!activeComplaint || !activeAffectedArea) {
                                showToast('Please enter the current complaint and affected area to proceed.');
                                return;
                              }
                            }
                            if (sessionStep === 3) {
                              if (!activeTreatmentProvided || !activePatientResponse) {
                                showToast('Please enter the treatment provided and patient response to proceed.');
                                return;
                              }
                            }
                            if (sessionStep === 4) {
                              if (!planCondition || !planGoals || !planApproach) {
                                showToast('Please enter the clinical condition, goals, and approach to proceed.');
                                return;
                              }
                            }
                            setSessionStep(sessionStep + 1);
                          }}
                          style={{ padding: '12px 30px' }}
                        >
                          Next →
                        </button>
                      )}
                      {sessionStep === 7 && (
                        <button 
                          key="submit-btn-7"
                          type="submit" 
                          className="btn btn-secondary" 
                          style={{ padding: '12px 30px' }}
                        >
                          ✓ Complete Active Session & Save History
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* PATIENT INFO HEADER */}
              <div className="glass-panel" style={{ padding: '24px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                <div>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Patient Details</h4>
                  <p style={{ fontWeight: '600', marginTop: '4px' }}>Email: {selectedPatient.email}</p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Phone: {selectedPatient.phone || 'N/A'}</p>
                </div>
                <div>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Primary Branch</h4>
                  <p style={{ fontWeight: '600', marginTop: '4px', color: 'var(--secondary)' }}>
                    {selectedPatient.primaryBranch ? selectedPatient.primaryBranch.name : 'N/A'}
                  </p>
                </div>
                <div>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Emergency Contact</h4>
                  {selectedPatient.emergencyContact ? (
                    <p style={{ fontWeight: '600', marginTop: '4px' }}>
                      {selectedPatient.emergencyContact.name} ({selectedPatient.emergencyContact.relationship}) - {selectedPatient.emergencyContact.phone}
                    </p>
                  ) : (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>None provided</p>
                  )}
                </div>
                <div>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Injury Diagnosis</h4>
                  <p style={{ fontWeight: '600', marginTop: '4px', color: 'var(--accent)' }}>{selectedPatient.injuryNotes || 'General Rehabilitation'}</p>
                </div>
              </div>

              {/* Segmented Tabs inside Patient Details */}
              <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px' }}>
                <button 
                  className={`btn ${patientFileTab === 'clinical' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setPatientFileTab('clinical')}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  📋 Clinical Profile & Plan
                </button>
                <button 
                  className={`btn ${patientFileTab === 'exercises' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setPatientFileTab('exercises')}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  🏋️ Prescribe Exercises
                </button>
                 <button 
                  className={`btn ${patientFileTab === 'progress' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setPatientFileTab('progress')}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  📈 Recovery Progress Logs
                </button>
                <button 
                  className={`btn ${patientFileTab === 'prescriptions' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setPatientFileTab('prescriptions')}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  💊 Prescriptions & Recommendations
                </button>
              </div>

              {patientFileTab === 'clinical' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                  {/* CLINICAL PROFILE COLUMN */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Clinical Profile</h3>
                      <form onSubmit={handleSaveClinicalProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Known Allergies</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={patientAllergies} 
                            onChange={(e) => setPatientAllergies(e.target.value)} 
                            placeholder="e.g. Penicillin, Latex, None" 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Current Medications</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={patientMedications} 
                            onChange={(e) => setPatientMedications(e.target.value)} 
                            placeholder="e.g. Ibuprofen 400mg daily" 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Medical Conditions</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={patientMedicalConditions} 
                            onChange={(e) => setPatientMedicalConditions(e.target.value)} 
                            placeholder="e.g. Hypertension, Type 2 Diabetes" 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Past Surgeries</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={patientSurgeries} 
                            onChange={(e) => setPatientSurgeries(e.target.value)} 
                            placeholder="e.g. Appendectomy, None" 
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div className="form-group">
                            <label className="form-label">Height</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={patientHeight} 
                              onChange={(e) => setPatientHeight(e.target.value)} 
                              placeholder="e.g. 175 cm" 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Weight</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={patientWeight} 
                              onChange={(e) => setPatientWeight(e.target.value)} 
                              placeholder="e.g. 78 kg" 
                            />
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div className="form-group">
                            <label className="form-label">Smoking Status</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={patientSmoking} 
                              onChange={(e) => setPatientSmoking(e.target.value)} 
                              placeholder="e.g. Non-smoker" 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Alcohol Status</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={patientAlcohol} 
                              onChange={(e) => setPatientAlcohol(e.target.value)} 
                              placeholder="e.g. Occasionally" 
                            />
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Previous Injuries</label>
                          <textarea 
                            className="form-textarea" 
                            value={patientInjuries} 
                            onChange={(e) => setPatientInjuries(e.target.value)} 
                            placeholder="e.g. ACL reconstruction 2022" 
                            rows="2"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Relevant Clinical Information</label>
                          <textarea 
                            className="form-textarea" 
                            value={patientClinicalInfo} 
                            onChange={(e) => setPatientClinicalInfo(e.target.value)} 
                            placeholder="e.g. Hypertension controlled with medication" 
                            rows="2"
                          />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                          Save Clinical Profile
                        </button>
                      </form>
                    </div>

                    {/* MEDICAL DOCUMENTS */}
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Medical Documents</h3>
                      
                      <form onSubmit={handleAddMedicalDoc} style={{ marginBottom: '20px', borderBottom: '1px solid var(--border-light)', paddingBottom: '20px' }}>
                        <div className="form-group">
                          <label className="form-label">Document Title</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={newDocTitle} 
                            onChange={(e) => setNewDocTitle(e.target.value)} 
                            placeholder="e.g. Lumbar X-Ray Report" 
                            required 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Document URL</label>
                          <input 
                            type="url" 
                            className="form-input" 
                            value={newDocUrl} 
                            onChange={(e) => {
                              setNewDocUrl(e.target.value);
                              if (e.target.value) {
                                setDocUploadFile(null);
                                const fileInput = document.getElementById('manual-doc-file-input');
                                if (fileInput) fileInput.value = '';
                              }
                            }} 
                            placeholder="e.g. https://example.com/reports/xray.pdf" 
                            disabled={!!docUploadFile}
                          />
                        </div>

                        <div style={{ textAlign: 'center', margin: '10px 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          — OR —
                        </div>

                        <div className="form-group">
                          <label className="form-label">Upload Document File</label>
                          <input 
                            id="manual-doc-file-input"
                            type="file" 
                            className="form-input" 
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setDocUploadFile(e.target.files[0]);
                                setNewDocUrl('');
                              } else {
                                setDocUploadFile(null);
                              }
                            }} 
                            disabled={!!newDocUrl}
                          />
                        </div>

                        <button type="submit" className="btn btn-outline" style={{ width: '100%', marginTop: '10px' }}>
                          + Save Clinical Document
                        </button>
                      </form>

                      {(!selectedPatient.medicalDocuments || selectedPatient.medicalDocuments.length === 0) ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No clinical documents uploaded.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {selectedPatient.medicalDocuments.map((doc, idx) => (
                            <div key={idx} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{doc.title}</h4>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                              </div>
                              <button 
                                type="button" 
                                className="btn btn-outline" 
                                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                onClick={() => setPreviewDoc(doc)}
                              >
                                View File ↗
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* TREATMENT PLAN COLUMN */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Rehabilitation & Treatment Plan</h3>
                      <form onSubmit={handleSaveTreatmentPlan} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Clinical Condition</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={planCondition} 
                            onChange={(e) => setPlanCondition(e.target.value)} 
                            placeholder="e.g. Lumbar Herniated Disc" 
                            required 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Plan Goals</label>
                          <textarea 
                            className="form-textarea" 
                            value={planGoals} 
                            onChange={(e) => setPlanGoals(e.target.value)} 
                            placeholder="e.g. Eliminate radiating leg pain, restore lumbar extension mobility" 
                            rows="3"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Clinical Approach</label>
                          <textarea 
                            className="form-textarea" 
                            value={planApproach} 
                            onChange={(e) => setPlanApproach(e.target.value)} 
                            placeholder="e.g. Manual therapy, core stabilization exercises, patient education" 
                            rows="2"
                            required
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                          <div className="form-group">
                            <label className="form-label">Frequency (per week)</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={planFrequency} 
                              onChange={(e) => setPlanFrequency(e.target.value)} 
                              placeholder="e.g. 3 sessions/week" 
                              required 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Duration (weeks)</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={planDuration} 
                              onChange={(e) => setPlanDuration(e.target.value)} 
                              placeholder="e.g. 6 weeks" 
                              required 
                            />
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                          <div className="form-group">
                            <label className="form-label">Plan Status</label>
                            <select 
                              className="form-select" 
                              value={planStatus} 
                              onChange={(e) => setPlanStatus(e.target.value)}
                            >
                              <option value="None">No Active Plan</option>
                              <option value="Active">Active Plan</option>
                              <option value="Completed">Completed Plan</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Planned Sessions</label>
                            <input 
                              type="number" 
                              className="form-input" 
                              value={planPlannedSessions} 
                              onChange={(e) => setPlanPlannedSessions(e.target.value)} 
                              placeholder="e.g. 12" 
                              required 
                            />
                          </div>
                        </div>
                        <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>
                          Update & Save Plan
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {patientFileTab === 'exercises' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                  {/* REHABILITATION PRESCRIPTIONS */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Prescribe Rehabilitation Exercise</h3>
                      <form onSubmit={handlePrescribeExercise}>
                        <div className="form-group">
                          <label className="form-label" style={{ color: 'var(--primary)' }}>📖 Load from Global Exercise Library</label>
                          <select 
                            className="form-select"
                            onChange={(e) => {
                              const selected = saExerciseTemplates.find(ex => ex._id === e.target.value);
                              if (selected) {
                                setNewExTitle(selected.title || '');
                                setNewExDesc(selected.description || '');
                                setNewExVideoUrl(selected.videoUrl || '');
                                setNewExReps(selected.repetitions || '3 sets of 10');
                                setNewExFreq(selected.frequency || 'Daily');
                                setNewExDuration(selected.duration || '10');
                                setNewExDifficulty(selected.difficulty || 'Medium');
                              }
                            }}
                            defaultValue=""
                          >
                            <option value="">-- Choose an exercise template --</option>
                            {saExerciseTemplates.map(ex => (
                              <option key={ex._id} value={ex._id}>{ex.title} ({ex.difficulty})</option>
                            ))}
                          </select>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Exercise Title</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={newExTitle} 
                            onChange={(e) => setNewExTitle(e.target.value)} 
                            placeholder="Thoracic Spinal Extension" 
                            required 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Instructions Description</label>
                          <textarea 
                            className="form-textarea" 
                            value={newExDesc} 
                            onChange={(e) => setNewExDesc(e.target.value)} 
                            placeholder="Slowly lay on belly and extend elbows..." 
                            rows="3"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Video URL (YouTube/Vimeo Embed)</label>
                          <input 
                            type="url" 
                            className="form-input" 
                            value={newExVideoUrl} 
                            onChange={(e) => setNewExVideoUrl(e.target.value)} 
                            placeholder="https://www.youtube.com/embed/5a1iV_Y4wLw" 
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                          <div className="form-group">
                            <label className="form-label">Repetitions</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={newExReps} 
                              onChange={(e) => setNewExReps(e.target.value)} 
                              placeholder="3 sets of 10" 
                              required 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Frequency</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={newExFreq} 
                              onChange={(e) => setNewExFreq(e.target.value)} 
                              placeholder="Daily" 
                              required 
                            />
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                          <div className="form-group">
                            <label className="form-label">Est. Duration (Mins)</label>
                            <input 
                              type="number" 
                              className="form-input" 
                              value={newExDuration} 
                              onChange={(e) => setNewExDuration(e.target.value)} 
                              required 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Difficulty</label>
                            <select 
                              className="form-select" 
                              value={newExDifficulty} 
                              onChange={(e) => setNewExDifficulty(e.target.value)}
                            >
                              <option value="Easy">Easy</option>
                              <option value="Medium">Medium</option>
                              <option value="Hard">Hard</option>
                            </select>
                          </div>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                          Prescribe Active Plan
                        </button>
                      </form>
                    </div>

                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Prescribed Rehabilitation Routine</h3>
                      {patientExercises.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No exercise plans prescribed yet.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {patientExercises.map(e => (
                            <div key={e._id} style={{ border: '1px solid var(--border-light)', padding: '16px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <h4 style={{ color: 'var(--primary)' }}>{e.title}</h4>
                                <span className="badge badge-info">{e.difficulty}</span>
                              </div>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{e.description}</p>
                              <div style={{ display: 'flex', gap: '12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                <span>🔄 {e.repetitions}</span>
                                <span>📅 {e.frequency}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {patientFileTab === 'progress' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                  {/* RECOVERY PROGRESS STATS */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Log Recovery Progress</h3>
                      <form onSubmit={handleAddProgressLog}>
                        <div className="form-group">
                          <label className="form-label">Pain Level (0 = No Pain, 10 = Severe Pain)</label>
                          <input 
                            type="range" 
                            min="0" 
                            max="10" 
                            className="form-input"
                            style={{ padding: '4px' }}
                            value={newProgressPain} 
                            onChange={(e) => setNewProgressPain(e.target.value)} 
                            required 
                          />
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            <span>0 (None)</span>
                            <span style={{ color: 'var(--accent)', fontWeight: '700' }}>Current: {newProgressPain}</span>
                            <span>10 (Severe)</span>
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Mobility Score (0 = Immobile, 10 = Full Movement)</label>
                          <input 
                            type="range" 
                            min="0" 
                            max="10" 
                            className="form-input"
                            style={{ padding: '4px' }}
                            value={newProgressMobility} 
                            onChange={(e) => setNewProgressMobility(e.target.value)} 
                            required 
                          />
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            <span>0 (None)</span>
                            <span style={{ color: 'var(--secondary)', fontWeight: '700' }}>Current: {newProgressMobility}</span>
                            <span>10 (Full)</span>
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Overall Estimated Recovery (%)</label>
                          <input 
                            type="number" 
                            min="0" 
                            max="100" 
                            className="form-input" 
                            value={newProgressRecovery} 
                            onChange={(e) => setNewProgressRecovery(e.target.value)} 
                            required 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Therapist Progress Notes</label>
                          <textarea 
                            className="form-textarea" 
                            value={newProgressNotes} 
                            onChange={(e) => setNewProgressNotes(e.target.value)} 
                            placeholder="Patient reported less stiffness during rotation exercises." 
                            rows="2"
                          />
                        </div>
                        <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>
                          Log Metrics Entry
                        </button>
                      </form>
                    </div>

                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Recovery Progress Logs</h3>
                      {patientProgress.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No progress metrics recorded yet.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {patientProgress.map(p => (
                            <div key={p._id} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                                <strong>{new Date(p.date).toLocaleDateString()}</strong>
                                <span style={{ color: 'var(--secondary)', fontWeight: '700' }}>Recovery: {p.recoveryPercentage}%</span>
                              </div>
                              <div style={{ display: 'flex', gap: '15px', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                                <span>💥 Pain: <strong style={{ color: 'var(--accent)' }}>{p.painLevel}/10</strong></span>
                                <span>💪 Mobility: <strong style={{ color: 'var(--secondary)' }}>{p.mobilityScore}/10</strong></span>
                              </div>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{p.therapistNotes}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {patientFileTab === 'prescriptions' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                  {/* COMPOSE PRESCRIPTION */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Create Prescription & Recommendation</h3>
                      <form onSubmit={handleSavePrescription} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="form-group">
                          <label className="form-label">Prescription / Recommendation Title</label>
                          <input 
                            type="text" 
                            className="form-input" 
                            value={prescTitle} 
                            onChange={(e) => setPrescTitle(e.target.value)} 
                            placeholder="e.g. Lower Back Pain Management" 
                            required 
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div className="form-group">
                            <label className="form-label">Duration (e.g. 7 days)</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={prescDuration} 
                              onChange={(e) => setPrescDuration(e.target.value)} 
                              placeholder="e.g. 7 days" 
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Status</label>
                            <select 
                              className="form-select" 
                              value={prescStatus} 
                              onChange={(e) => setPrescStatus(e.target.value)}
                            >
                              <option value="Active">Active</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </div>
                        </div>

                        {/* Medications / Recommendations List */}
                        <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '16px', backgroundColor: 'rgba(0,0,0,0.02)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <strong style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Medications & Exercises ({prescMedications.length})</strong>
                            <button 
                              type="button" 
                              className="btn btn-outline" 
                              onClick={handleAddPrescriptionMedication}
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            >
                              + Add Item
                            </button>
                          </div>

                          {prescMedications.map((med, idx) => (
                            <div key={idx} style={{ borderBottom: idx < prescMedications.length - 1 ? '1px solid var(--border-light)' : 'none', paddingBottom: '12px', marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Item #{idx + 1}</span>
                                {prescMedications.length > 1 && (
                                  <button 
                                    type="button" 
                                    onClick={() => handleRemovePrescriptionMedication(idx)}
                                    style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                                  >
                                    🗑️ Remove
                                  </button>
                                )}
                              </div>
                              <div className="form-group">
                                <label className="form-label" style={{ fontSize: '0.75rem' }}>Name / Description</label>
                                <input 
                                  type="text" 
                                  className="form-input" 
                                  value={med.name} 
                                  onChange={(e) => handlePrescriptionMedicationChange(idx, 'name', e.target.value)} 
                                  placeholder="e.g. Ibuprofen 400mg / Apply Ice Pack" 
                                  required 
                                />
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                                <div className="form-group">
                                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Dosage/Details</label>
                                  <input 
                                    type="text" 
                                    className="form-input" 
                                    value={med.dosage} 
                                    onChange={(e) => handlePrescriptionMedicationChange(idx, 'dosage', e.target.value)} 
                                    placeholder="e.g. 1 tablet / 15 mins" 
                                  />
                                </div>
                                <div className="form-group">
                                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Frequency</label>
                                  <input 
                                    type="text" 
                                    className="form-input" 
                                    value={med.frequency} 
                                    onChange={(e) => handlePrescriptionMedicationChange(idx, 'frequency', e.target.value)} 
                                    placeholder="e.g. Twice daily" 
                                  />
                                </div>
                                <div className="form-group">
                                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Duration</label>
                                  <input 
                                    type="text" 
                                    className="form-input" 
                                    value={med.duration} 
                                    onChange={(e) => handlePrescriptionMedicationChange(idx, 'duration', e.target.value)} 
                                    placeholder="e.g. 7 days" 
                                  />
                                </div>
                              </div>
                              <div className="form-group">
                                <label className="form-label" style={{ fontSize: '0.75rem' }}>Special Instructions</label>
                                <input 
                                  type="text" 
                                  className="form-input" 
                                  value={med.instructions} 
                                  onChange={(e) => handlePrescriptionMedicationChange(idx, 'instructions', e.target.value)} 
                                  placeholder="e.g. After food / Avoid bending forward" 
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="form-group">
                          <label className="form-label">Additional Instructions / Notes</label>
                          <textarea 
                            className="form-textarea" 
                            value={prescNotes} 
                            onChange={(e) => setPrescNotes(e.target.value)} 
                            placeholder="Avoid heavy lifting. Contact the clinic for questions." 
                            rows="2"
                          />
                        </div>

                        <div className="form-group">
                          <label className="form-label">Prescription Document URL</label>
                          <input 
                            type="url" 
                            className="form-input" 
                            value={prescDocUrl} 
                            onChange={(e) => {
                              setPrescDocUrl(e.target.value);
                              if (e.target.value) setPrescUploadFile(null);
                            }} 
                            placeholder="e.g. https://example.com/reports/rx.pdf" 
                            disabled={!!prescUploadFile}
                          />
                        </div>

                        <div style={{ textAlign: 'center', margin: '5px 0', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                          — OR —
                        </div>

                        <div className="form-group">
                          <label className="form-label">Upload Prescription File</label>
                          <input 
                            id="prescription-doc-file-input"
                            type="file" 
                            className="form-input" 
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setPrescUploadFile(e.target.files[0]);
                                setPrescDocUrl('');
                              } else {
                                setPrescUploadFile(null);
                              }
                            }} 
                            disabled={!!prescDocUrl}
                          />
                        </div>

                        <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '10px' }}>
                          Save & Issue Prescription
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* PRESCRIPTION HISTORY */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px' }}>Prescriptions & Recommendations History</h3>
                      {patientPrescriptions.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No prescriptions issued yet.</p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {patientPrescriptions.map((p) => (
                            <div key={p._id} className="glass-panel" style={{ padding: '20px', border: '1px solid var(--border-light)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                <div>
                                  <h4 style={{ color: 'var(--primary)', margin: 0 }}>{p.title}</h4>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    ID: <strong>{p.prescriptionId}</strong> • Date: {new Date(p.date).toLocaleDateString()}
                                  </span>
                                </div>
                                <span className={`badge ${p.status === 'Active' ? 'badge-success' : 'badge-secondary'}`}>
                                  {p.status}
                                </span>
                              </div>

                              <div style={{ margin: '12px 0', borderTop: '1px solid var(--border-light)', paddingTop: '10px' }}>
                                <strong style={{ fontSize: '0.85rem', display: 'block', marginBottom: '8px' }}>Medications / Treatments:</strong>
                                <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  {p.medications.map((m, mIdx) => (
                                    <li key={mIdx}>
                                      <strong>{m.name}</strong> {m.dosage ? `(${m.dosage})` : ''} — {m.frequency} {m.duration ? `for ${m.duration}` : ''}
                                      {m.instructions ? <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Notes: {m.instructions}</div> : null}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {p.notes ? (
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '12px' }}>
                                  <strong>General Notes:</strong> {p.notes}
                                </p>
                              ) : null}

                              {p.documentUrl ? (
                                <div style={{ marginBottom: '12px' }}>
                                  <a 
                                    href={p.documentUrl} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="btn btn-outline"
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  >
                                    📄 View Prescription PDF
                                  </a>
                                </div>
                              ) : null}

                              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button 
                                  className="btn btn-outline" 
                                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                  onClick={() => handleTogglePrescriptionStatus(p)}
                                >
                                  Mark as {p.status === 'Active' ? 'Completed' : 'Active'}
                                </button>
                                <button 
                                  className="btn btn-outline" 
                                  style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                                  onClick={() => handleDeletePrescription(p._id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: RECEPTIONIST - APPOINTMENTS */}
          {currentView === 'appointments' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Scheduled Appointments</h3>
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Patient</th>
                          <th>Therapist</th>
                          <th>Branch</th>
                          <th>Date & Time</th>
                          <th>Fee</th>
                          <th>Payment</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map(a => (
                          <tr key={a._id}>
                            <td style={{ fontWeight: '600' }}>{a.patient ? a.patient.name : 'N/A'}</td>
                            <td>{a.therapist ? a.therapist.name : 'N/A'}</td>
                            <td>{a.branch ? a.branch.name : 'N/A'}</td>
                            <td>
                              {new Date(a.date).toLocaleDateString()} at{' '}
                              {formatTime12h(a.startTime)}
                            </td>
                            <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                              ₹{a.appointmentFee || 0}
                            </td>
                            <td>
                              {a.paymentStatus === 'Paid' ? (
                                  <span className="badge badge-success">PAID ✓</span>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <span className="badge badge-danger">UNPAID</span>
                                    {a.status === 'Scheduled' && (
                                      <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                                        <button
                                          className="btn btn-outline"
                                          onClick={() => handlePayCash(a._id)}
                                          style={{ padding: '4px 8px', fontSize: '0.7rem', minHeight: 'unset', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                        >
                                          💵 Pay Cash
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                            </td>
                            <td>
                              <span className={`badge ${a.status === 'Completed' ? 'badge-success' : a.status === 'Cancelled' ? 'badge-danger' : a.status === 'Missed' ? 'badge-danger' : 'badge-warning'}`}>
                                {a.status}
                              </span>
                            </td>
                            <td>
                              {a.status === 'Scheduled' && (
                                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                  <button 
                                    className="btn btn-secondary"
                                    onClick={() => handleUpdateApptStatus(a._id, 'Checked In')}
                                    disabled={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && !['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role)}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    title={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment ? 'Check-in disabled: payment required' : ''}
                                  >
                                    Check In
                                  </button>
                                  {a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && ['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role) && (
                                    <button 
                                      className="btn btn-outline"
                                      onClick={() => handleAuthorizeException(a._id)}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                    >
                                      Authorize Exception
                                    </button>
                                  )}
                                  <button 
                                    className="btn btn-outline"
                                    onClick={() => handleUpdateApptStatus(a._id, 'Missed')}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                                  >
                                    Missed
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* NEW: PENDING APPOINTMENT REQUESTS */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Pending Appointment Requests</h3>
                  {appointmentRequests.filter(r => r.status === 'Pending').length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No pending appointment requests.</p>
                  ) : (
                    <div className="table-container">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Patient</th>
                            <th>Therapist</th>
                            <th>Requested Date</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointmentRequests.filter(r => r.status === 'Pending').map(r => (
                            <tr key={r._id}>
                              <td style={{ fontWeight: '600' }}>{r.patient ? r.patient.name : 'N/A'}</td>
                              <td>{r.therapist ? r.therapist.name : 'N/A'}</td>
                              <td>{new Date(r.requestedDate).toLocaleDateString()}</td>
                              <td>
                                <span className="badge badge-warning">Pending</span>
                              </td>
                              <td>
                                <button
                                  className="btn btn-secondary"
                                  onClick={() => handleSelectRequest(r)}
                                  style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                >
                                  Review
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div>
                {selectedRequest ? (
                  <div className="glass-panel" style={{ padding: '30px', border: '2px solid var(--primary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <h3 style={{ margin: 0 }}>Process Request</h3>
                      <button className="btn btn-outline" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => setSelectedRequest(null)}>
                        Close
                      </button>
                    </div>
                    <div style={{ fontSize: '0.9rem', marginBottom: '20px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                      <p><strong>Patient:</strong> {selectedRequest.patient ? selectedRequest.patient.name : 'N/A'}</p>
                      <p><strong>Therapist:</strong> {selectedRequest.therapist ? selectedRequest.therapist.name : 'N/A'} (Fee: ₹{selectedRequest.therapist?.appointmentFee || 0})</p>
                      <p><strong>Preferred Date:</strong> {new Date(selectedRequest.requestedDate).toLocaleDateString()} at {selectedRequest.startTime}</p>
                      {selectedRequest.patient?.injuryNotes && <p><strong>Diagnosis Notes:</strong> {selectedRequest.patient.injuryNotes}</p>}
                    </div>

                    <h4 style={{ marginBottom: '10px' }}>Option A: Approve & Schedule</h4>
                    <form onSubmit={handleScheduleRequest} style={{ marginBottom: '30px' }}>
                      <div className="form-group">
                        <label className="form-label">Available Slots for {new Date(selectedRequest.requestedDate).toLocaleDateString()}</label>
                        <select 
                          className="form-select"
                          value={selectedSlotTime}
                          onChange={(e) => setSelectedSlotTime(e.target.value)}
                          required
                        >
                          <option value="">-- Choose Time Slot --</option>
                          {selectedRequestSlots.map((s, idx) => (
                            <option key={idx} value={s.start} disabled={!s.available}>
                              {s.time} {!s.available ? '(Booked)' : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        Confirm & Schedule
                      </button>
                    </form>

                    <h4 style={{ marginBottom: '10px' }}>Option B: Reject & Suggest Alternative Dates</h4>
                    <form onSubmit={handleRejectRequest}>
                      <div className="form-group">
                        <label className="form-label">Unavailability Reason</label>
                        <input 
                          type="text"
                          className="form-input"
                          value={rejectionReasonText}
                          onChange={(e) => setRejectionReasonText(e.target.value)}
                          placeholder="Therapist fully booked on this date"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Suggested Dates (YYYY-MM-DD, comma separated)</label>
                        <input 
                          type="text"
                          className="form-input"
                          value={rejectionSuggestions}
                          onChange={(e) => setRejectionSuggestions(e.target.value)}
                          placeholder="e.g. 2026-08-16, 2026-08-17"
                          required
                        />
                      </div>
                      <button type="submit" className="btn btn-outline" style={{ width: '100%', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                        Send Suggestions (Reject)
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="glass-panel" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '20px' }}>Schedule Appointment</h3>
                    <form onSubmit={handleCreateAppointment}>
                      <div className="form-group">
                        <label className="form-label">Patient</label>
                        <select 
                          className="form-select" 
                          value={newApptPatient} 
                          onChange={(e) => setNewApptPatient(e.target.value)}
                          required
                        >
                          <option value="">-- Select Patient --</option>
                          {patients.map(p => (
                            <option key={p._id} value={p._id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Therapist</label>
                        <select 
                          className="form-select" 
                          value={newApptTherapist} 
                          onChange={(e) => setNewApptTherapist(e.target.value)}
                          required
                        >
                          <option value="">-- Select Therapist --</option>
                          {staff.map(t => (
                            <option key={t._id} value={t._id}>
                              {t.name} (Fee: ₹{t.appointmentFee || 0})
                            </option>
                          ))}
                        </select>
                        {newApptTherapist && (
                          <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: 'bold' }}>
                            Standard Fee: ₹{staff.find(t => t._id === newApptTherapist)?.appointmentFee || 0}
                          </div>
                        )}
                      </div>
                      {['SUPER_ADMIN', 'CLINIC_ADMIN'].includes(user.role) ? (
                        <div className="form-group">
                          <label className="form-label">Branch Office</label>
                          <select 
                            className="form-select" 
                            value={newApptBranch} 
                            onChange={(e) => setNewApptBranch(e.target.value)}
                            required
                          >
                            <option value="">-- Select Branch --</option>
                            {branches.map(b => (
                              <option key={b._id} value={b._id}>{b.name}</option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="form-group">
                          <label className="form-label">Branch Office (Auto-assigned)</label>
                          <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {user.branch ? user.branch.name || user.branch : 'Your assigned branch'}
                          </div>
                        </div>
                      )}
                      <div className="form-group">
                        <label className="form-label">Date & Time</label>
                        <input 
                          type="datetime-local" 
                          className="form-input" 
                          value={newApptDate} 
                          onChange={(e) => setNewApptDate(e.target.value)} 
                          required 
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Duration (Minutes)</label>
                        <select 
                          className="form-select" 
                          value={newApptDuration} 
                          onChange={(e) => setNewApptDuration(e.target.value)}
                        >
                          <option value="30">30 Mins</option>
                          <option value="45">45 Mins</option>
                          <option value="60">60 Mins</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Booking Notes</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          value={newApptNotes} 
                          onChange={(e) => setNewApptNotes(e.target.value)} 
                          placeholder="Post-surgery recovery routine check" 
                        />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        Confirm Booking
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW: RECEPTIONIST - PAYMENTS & BILLING */}
          {currentView === 'payments' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Billing Invoices</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Invoice #</th>
                        <th>Patient Name</th>
                        <th>Amount</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p._id}>
                          <td style={{ fontWeight: '600' }}><code>{p.invoiceNumber}</code></td>
                          <td>{p.patient ? p.patient.name : 'N/A'}</td>
                          <td>₹{p.amount}</td>
                          <td>{p.description}</td>
                          <td>
                            <span className={`badge ${p.status === 'Paid' ? 'badge-success' : p.status === 'Failed' ? 'badge-danger' : 'badge-warning'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td>
                            {p.status === 'Pending' && (
                              <button 
                                className="btn btn-secondary"
                                onClick={() => handleCollectPayment(p._id)}
                                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              >
                                Collect
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Generate Bill/Invoice</h3>
                <form onSubmit={handleCreatePayment}>
                  <div className="form-group">
                    <label className="form-label">Patient</label>
                    <select 
                      className="form-select" 
                      value={newBillPatient} 
                      onChange={(e) => setNewBillPatient(e.target.value)}
                      required
                    >
                      <option value="">-- Select Patient --</option>
                      {patients.map(p => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Amount (₹)</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      value={newBillAmount} 
                      onChange={(e) => setNewBillAmount(e.target.value)} 
                      placeholder="120" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Treatment Description</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newBillDesc} 
                      onChange={(e) => setNewBillDesc(e.target.value)} 
                      placeholder="Shoulder rehabilitation follow-up" 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Generate Invoice
                  </button>
                </form>
              </div>
            </div>
          )}

    </>
  );
}
