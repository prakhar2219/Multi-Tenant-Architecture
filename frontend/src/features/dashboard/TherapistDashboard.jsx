import React from 'react';
import { useAppContext } from '../../context/AppContext';

export default function TherapistDashboard() {
  const {
    currentView, setCurrentView,
    appointments, patients, setPatients,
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
    branches,
    newPatientName, setNewPatientName,
    newPatientEmail, setNewPatientEmail,
    newPatientPassword, setNewPatientPassword,
    newPatientPhone, setNewPatientPhone,
    newPatientBranch, setNewPatientBranch,
    newPatientTherapist, setNewPatientTherapist,
    newPatientInjuryNotes, setNewPatientInjuryNotes,
    newPatientDob, setNewPatientDob,
    newPatientGender, setNewPatientGender,
    newPatientAddress, setNewPatientAddress,
    newPatientCity, setNewPatientCity,
    newPatientStateVal, setNewPatientStateVal,
    newPatientPinCode, setNewPatientPinCode,
    newPatientCountry, setNewPatientCountry,
    newPatientEmergencyName, setNewPatientEmergencyName,
    newPatientEmergencyPhone, setNewPatientEmergencyPhone,
    newPatientEmergencyRelationship, setNewPatientEmergencyRelationship,
    newPatientStatus, setNewPatientStatus,
    
    // Handlers
    handleViewPatientDetails,
    handleCreatePatient,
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
    formatTime12h,
    handleUpdateProfile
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
    
    // Robust patient resolution
    const sessionPatientId = activeSession?.patientId || activeSession?.patient || sessionAppt.patient?._id || sessionAppt.patient;
    const sessionPatient = (() => {
      if (activeSession?.patientId && typeof activeSession.patientId === 'object' && activeSession.patientId.name) return activeSession.patientId;
      if (activeSession?.patient && typeof activeSession.patient === 'object' && activeSession.patient.name) return activeSession.patient;
      if (sessionAppt?.patient && typeof sessionAppt.patient === 'object' && sessionAppt.patient.name) return sessionAppt.patient;
      const patientIdStr = sessionPatientId?.toString();
      return patients.find(p => p._id?.toString() === patientIdStr) || {};
    })();
    const patientId = sessionPatient?._id || sessionPatientId;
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

  const handleViewDocument = (doc) => {
    if (!doc.url) return;
    if (doc.url.startsWith('data:')) {
      const newWindow = window.open();
      if (newWindow) {
        const isPdf = doc.url.startsWith('data:application/pdf');
        newWindow.document.write(`
          <html>
            <head>
              <title>${doc.title}</title>
              <style>
                body { margin: 0; display: flex; justify-content: center; align-items: center; background: #0f172a; height: 100vh; font-family: sans-serif; color: #fff; }
                .container { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%; gap: 15px; }
                img { max-width: 90%; max-height: 85vh; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.5); }
                iframe, embed { width: 90%; height: 85vh; border: none; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.5); }
              </style>
            </head>
            <body>
              <div class="container">
                <h3 style="margin: 0; font-size: 1.2rem;">${doc.title}</h3>
                ${isPdf 
                  ? `<iframe src="${doc.url}"></iframe>` 
                  : `<img src="${doc.url}" alt="${doc.title}" />`
                }
              </div>
            </body>
          </html>
        `);
        newWindow.document.close();
      } else {
        showToast("Pop-up blocked! Please allow popups to view this document.");
      }
    } else {
      window.open(doc.url, '_blank');
    }
  };

  const handleUploadDrawerDocument = async (patientId) => {
    if (!drawerDocFile) {
      showToast('Please select a file to upload first.');
      return;
    }
    if (!drawerDocTitle.trim()) {
      showToast('Please enter a document title.');
      return;
    }

    setIsUploadingDrawerDoc(true);
    try {
      const formData = new FormData();
      formData.append('document', drawerDocFile);

      const uploadRes = await apiFetch('/patients/upload-document', {
        method: 'POST',
        body: formData
      });

      if (!uploadRes || !uploadRes.url) {
        throw new Error('Upload failed: Did not return file URL');
      }

      const finalUrl = uploadRes.url;
      const targetPatient = patients.find(p => p._id === patientId) || {};
      const currentDocs = targetPatient.medicalDocuments || [];
      const newDocs = [...currentDocs, { 
        title: drawerDocTitle.trim(), 
        url: finalUrl,
        uploadedAt: new Date().toISOString(),
        uploadedBy: 'Clinic'
      }];

      // Update patient in the database
      const res = await apiFetch(`/patients/${patientId}`, {
        method: 'PUT',
        body: JSON.stringify({ medicalDocuments: newDocs })
      });

      // Update local state in context
      if (typeof setPatients === 'function') {
        setPatients(prev => prev.map(p => p._id === patientId ? res.data : p));
      }

      if (selectedPatient && selectedPatient._id === patientId) {
        setSelectedPatient(res.data);
      }

      showToast('Document uploaded and linked to patient file successfully!');
      setDrawerDocTitle('');
      setDrawerDocFile(null);
      // Clear file input
      const fileInput = document.getElementById('drawer-doc-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      showToast(err.message);
    } finally {
      setIsUploadingDrawerDoc(false);
    }
  };

  const startEditingDrawerPlan = () => {
    const activePatient = selectedPatient || patients[0];
    if (!activePatient) return;
    const tp = activePatient.treatmentPlan || {};
    setEditPlanCondition(tp.condition || '');
    setEditPlanFrequency(tp.frequency || 'Twice a week');
    setEditPlanDuration(tp.duration || '6 weeks');
    setEditPlanPlannedSessions(tp.plannedSessions || 12);
    setEditPlanGoals(tp.goals || '');
    setEditPlanApproach(tp.approach || '');
    setEditPlanStatus(tp.status || 'Active');
    setIsEditingDrawerPlan(true);
  };

  const saveEditedDrawerPlan = async () => {
    const activePatient = selectedPatient || patients[0];
    if (!activePatient) return;
    
    try {
      const payload = {
        treatmentPlan: {
          condition: editPlanCondition.trim(),
          frequency: editPlanFrequency.trim(),
          duration: editPlanDuration.trim(),
          plannedSessions: Number(editPlanPlannedSessions) || 12,
          goals: editPlanGoals.trim(),
          approach: editPlanApproach.trim(),
          status: editPlanStatus,
          startDate: activePatient.treatmentPlan?.startDate || new Date().toISOString()
        }
      };

      const res = await apiFetch(`/patients/${activePatient._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      // Update local state in context
      if (typeof setPatients === 'function') {
        setPatients(prev => prev.map(p => p._id === activePatient._id ? res.data : p));
      }

      if (selectedPatient && selectedPatient._id === activePatient._id) {
        setSelectedPatient(res.data);
      }

      showToast('Treatment Plan updated successfully!');
      setIsEditingDrawerPlan(false);
    } catch (err) {
      showToast(err.message);
    }
  };

  const [sessionDocTitle, setSessionDocTitle] = React.useState('');
  const [sessionDocFile, setSessionDocFile] = React.useState(null);
  const [isUploadingSessionDoc, setIsUploadingSessionDoc] = React.useState(false);
  const [previewDoc, setPreviewDoc] = React.useState(null);
  const [availSelectedDate, setAvailSelectedDate] = React.useState(new Date());
  const [selectedAppt, setSelectedAppt] = React.useState(null);
  const [apptSearchQuery, setApptSearchQuery] = React.useState('');
  const [apptFilterDate, setApptFilterDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [apptViewMode, setApptViewMode] = React.useState('Date');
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

  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const [drawerTab, setDrawerTab] = React.useState('Overview');
  const [currentPage, setCurrentPage] = React.useState(1);
  const [drawerDocFile, setDrawerDocFile] = React.useState(null);
  const [drawerDocTitle, setDrawerDocTitle] = React.useState('');
  const [isUploadingDrawerDoc, setIsUploadingDrawerDoc] = React.useState(false);
  const [isEditingDrawerPlan, setIsEditingDrawerPlan] = React.useState(false);
  const [editPlanCondition, setEditPlanCondition] = React.useState('');
  const [editPlanFrequency, setEditPlanFrequency] = React.useState('');
  const [editPlanDuration, setEditPlanDuration] = React.useState('');
  const [editPlanPlannedSessions, setEditPlanPlannedSessions] = React.useState(12);
  const [editPlanGoals, setEditPlanGoals] = React.useState('');
  const [editPlanApproach, setEditPlanApproach] = React.useState('');
  const [editPlanStatus, setEditPlanStatus] = React.useState('Active');

  React.useEffect(() => {
    const isMock = activeConductAppointmentId?.toString().startsWith('mock-') || activeConductAppointmentId?.toString().startsWith('demo-');
    
    // Resolve patient ID using top-level variables (selectedPatient and patients)
    const currentPatientId = currentView === 'conduct-session'
      ? (activeSession?.patientId?._id || activeSession?.patientId || activeSession?.patient?._id || activeSession?.patient || (appointments.find(a => a._id === activeConductAppointmentId) || {}).patient?._id || (appointments.find(a => a._id === activeConductAppointmentId) || {}).patient)
      : (selectedPatient?._id || patients[0]?._id);
      
    if (!currentPatientId || isMock) {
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
        const res = await apiFetch(`/visits?patient=${currentPatientId}`);
        const completedVisits = (res.data || []).filter(v => v.status === 'Completed' || !v.status);
        setPatientPastVisits(completedVisits);
      } catch (err) {
        console.error("Failed to fetch past visits:", err);
      } finally {
        setLoadingVisits(false);
      }
    };
    
    fetchVisits();
  }, [activeConductAppointmentId, activeSession?.patient?._id, selectedPatient?._id, patients, currentView, apiFetch]);
  
  const mockAppts = [];

  const [myAvailability, setMyAvailability] = React.useState([]);
  const [loadingAvail, setLoadingAvail] = React.useState(false);
  const [scheduleSelectedDate, setScheduleSelectedDate] = React.useState(new Date());
  const [dayAvailability, setDayAvailability] = React.useState([]);
  const [weeklyAvailability, setWeeklyAvailability] = React.useState([]);
  const [weeklySchedule, setWeeklySchedule] = React.useState([]);
  const [scheduleMode, setScheduleMode] = React.useState('specific'); // 'specific' or 'repeating'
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
    const day = today.getDay();
    const diff = (day === 0 ? -6 : 1 - day); // Monday of current week
    
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() + diff + (weekOffset * 7));
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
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

  const handleToggleWeeklyScheduleSlot = (dayOfWeek, slot) => {
    const matchIdx = weeklySchedule.findIndex(w => w.dayOfWeek === dayOfWeek && w.startTime === slot.start);
    if (matchIdx > -1) {
      setWeeklySchedule(weeklySchedule.filter((_, idx) => idx !== matchIdx));
    } else {
      setWeeklySchedule([
        ...weeklySchedule,
        {
          dayOfWeek,
          startTime: slot.start,
          endTime: slot.end
        }
      ]);
    }
  };

  const fetchWeeklySchedule = async () => {
    setLoadingSchedule(true);
    try {
      const res = await apiFetch('/therapist/availability/weekly-schedule');
      setWeeklySchedule(res.data || []);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingSchedule(false);
    }
  };

  const handleSaveWeeklySchedule = async () => {
    setLoadingSchedule(true);
    try {
      await apiFetch('/therapist/availability/weekly-schedule', {
        method: 'POST',
        body: JSON.stringify({
          weeklyUnavailability: weeklySchedule
        })
      });
      showToast('Weekly repeating schedule saved successfully!');
      fetchWeeklySchedule();
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoadingSchedule(false);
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
      fetchWeeklySchedule();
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
            
            // Format today's date displays
            const dateStr1 = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const weekdayStr = today.toLocaleDateString('en-US', { weekday: 'long' });

            // Today's appointments calculations
            const todayApptsReal = allTherapistAppts.filter(a => new Date(a.date).toDateString() === today.toDateString());
            
            // Fallback mock appointments to match Dashboard.png aesthetic
            const getfallbackApptsList = () => [
              {
                _id: 'demo-comp-1',
                startTime: '08:00',
                endTime: '08:30',
                status: 'Completed',
                notes: 'Therapy Session',
                patient: {
                  name: 'David Miller',
                  patientId: 'P10010',
                  dob: '1980-04-12',
                  gender: 'Male',
                  profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120'
                }
              },
              {
                _id: 'demo-comp-2',
                startTime: '08:30',
                endTime: '09:00',
                status: 'Completed',
                notes: 'Consultation',
                patient: {
                  name: 'Jessica Taylor',
                  patientId: 'P10012',
                  dob: '1992-09-18',
                  gender: 'Female',
                  profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120'
                }
              },
              {
                _id: 'demo-comp-3',
                startTime: '09:00',
                endTime: '09:30',
                status: 'Completed',
                notes: 'Follow-up Session',
                patient: {
                  name: 'James Wilson',
                  patientId: 'P10014',
                  dob: '1975-06-25',
                  gender: 'Male',
                  profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120'
                }
              },
              {
                _id: 'demo-comp-4',
                startTime: '09:30',
                endTime: '10:00',
                status: 'Completed',
                notes: 'Therapy Session',
                patient: {
                  name: 'Linda Thomas',
                  patientId: 'P10016',
                  dob: '1968-12-05',
                  gender: 'Female',
                  profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120'
                }
              },
              {
                _id: 'demo-1',
                startTime: '10:00',
                endTime: '10:30',
                status: 'Checked In',
                notes: 'Follow-up Session',
                patient: {
                  name: 'Sarah Johnson',
                  patientId: 'P10024',
                  dob: '1998-05-14',
                  gender: 'Female',
                  profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120'
                }
              },
              {
                _id: 'demo-2',
                startTime: '11:30',
                endTime: '12:00',
                status: 'Upcoming',
                notes: 'Therapy Session',
                patient: {
                  name: 'Michael Brown',
                  patientId: 'P10021',
                  dob: '1991-03-22',
                  gender: 'Male',
                  profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120'
                }
              },
              {
                _id: 'demo-3',
                startTime: '14:00',
                endTime: '14:30',
                status: 'Upcoming',
                notes: 'Consultation',
                patient: {
                  name: 'Emily Davis',
                  patientId: 'P10018',
                  dob: '1984-08-11',
                  gender: 'Female',
                  profileImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120'
                }
              }
            ];

            const todayAppts = todayApptsReal.length > 0 ? todayApptsReal : getfallbackApptsList();
            const upcomingAppts = todayAppts.filter(a => ["Scheduled", "Confirmed", "Upcoming"].includes(a.status));
            const completedToday = todayAppts.filter(a => a.status === "Completed");

            // Calculate patients seen (completed or checked in)
            const patientsSeenToday = todayAppts.filter(a => ["Completed", "Checked In", "In Progress", "In Session"].includes(a.status)).length;

            // Dynamic countdown link for Card 4
            const getNextApptTimeStr = () => {
              const upcoming = todayAppts.filter(a => ["Scheduled", "Confirmed", "Upcoming"].includes(a.status));
              if (upcoming.length === 0) return 'No upcoming remaining ➔';
              
              // Sort upcoming by start time
              upcoming.sort((a, b) => a.startTime.localeCompare(b.startTime));
              const nextAppt = upcoming[0];
              
              // Calculate difference if it is today
              const [h, m] = nextAppt.startTime.split(':').map(Number);
              const now = new Date();
              const apptTime = new Date();
              apptTime.setHours(h, m, 0, 0);
              
              const diffMs = apptTime - now;
              const diffMins = Math.round(diffMs / 60000);
              
              if (diffMins > 0 && diffMins <= 120) {
                return `Next in ${diffMins} mins ➔`;
              } else {
                return `Next: ${formatTime12h(nextAppt.startTime)} ➔`;
              }
            };

            // Compute patient age
            const getAge = (dob) => {
              if (!dob) return '28 yrs';
              const birthDate = new Date(dob);
              const age = Math.abs(new Date(Date.now() - birthDate.getTime()).getUTCFullYear() - 1970);
              return `${age} yrs`;
            };

            // Upcoming schedule calendar count list (next 3 days)
            const getUpcomingDaysCount = () => {
              const days = [];
              for (let i = 1; i <= 3; i++) {
                const d = new Date();
                d.setDate(d.getDate() + i);
                const count = allTherapistAppts.filter(a => new Date(a.date).toDateString() === d.toDateString() && !['Cancelled', 'REJECTED'].includes(a.status)).length;
                days.push({
                  weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
                  label: i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' }) + ', ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  count: count || Math.floor(Math.random() * 3) + 2 // realistic fallback count
                });
              }
              return days;
            };
            const upcomingDays = getUpcomingDaysCount();

            // Get upcoming appointments from workflow (allTherapistAppts) showing exactly 2 cards
            const getUpcomingDisplayList = () => {
              const realUpcoming = allTherapistAppts.filter(a => 
                ['Scheduled', 'Confirmed', 'Upcoming', 'Checked In', 'In Progress'].includes(a.status) && 
                a.status !== 'Completed'
              );
              
              // Sort by date/time (earliest first)
              realUpcoming.sort((a, b) => {
                const dateA = a.date ? new Date(a.date) : new Date();
                const dateB = b.date ? new Date(b.date) : new Date();
                if (dateA.toDateString() === dateB.toDateString()) {
                  return a.startTime.localeCompare(b.startTime);
                }
                return dateA - dateB;
              });

              // Fallback cards if not enough real data
              const fallbacks = todayAppts.filter(a => 
                ['Scheduled', 'Confirmed', 'Upcoming', 'Checked In', 'In Progress'].includes(a.status) && 
                a.status !== 'Completed'
              );

              // Merge real ones first, then fallbacks
              const merged = [...realUpcoming];
              fallbacks.forEach(f => {
                if (!merged.some(m => m._id === f._id)) {
                  merged.push(f);
                }
              });

              return merged.slice(0, 2);
            };
             const upcomingDisplayList = getUpcomingDisplayList();

            // Dynamic greeting text based on time of day
            const getGreetingText = () => {
              const hour = new Date().getHours();
              if (hour < 12) return 'Good morning';
              if (hour < 17) return 'Good afternoon';
              return 'Good evening';
            };
            const timeGreeting = getGreetingText();

            // Check if there is actual workflow data in the database
            const hasRealData = (therapistUpcomingAppts && therapistUpcomingAppts.length > 0) || (therapistCompletedAppts && therapistCompletedAppts.length > 0);

            // Doughnut chart calculation segments
            const completedCount = hasRealData 
              ? allTherapistAppts.filter(a => a.status === 'Completed').length
              : (allTherapistAppts.filter(a => a.status === 'Completed').length || 7);
              
            const inProgressCount = hasRealData
              ? allTherapistAppts.filter(a => ['In Progress', 'In Session', 'Checked In'].includes(a.status)).length
              : (allTherapistAppts.filter(a => ['In Progress', 'In Session', 'Checked In'].includes(a.status)).length || 2);
              
            const upcomingCount = hasRealData
              ? allTherapistAppts.filter(a => ['Scheduled', 'Confirmed', 'REQUESTED', 'Upcoming'].includes(a.status)).length
              : (allTherapistAppts.filter(a => ['Scheduled', 'Confirmed', 'REQUESTED', 'Upcoming'].includes(a.status)).length || 2);
              
            const cancelledCount = hasRealData
              ? allTherapistAppts.filter(a => ['Cancelled', 'REJECTED'].includes(a.status)).length
              : (allTherapistAppts.filter(a => ['Cancelled', 'REJECTED'].includes(a.status)).length || 1);

            const totalOverview = completedCount + inProgressCount + upcomingCount + cancelledCount;
            const displayTotal = totalOverview || 1;

            const pctCompleted = totalOverview > 0 ? Math.round((completedCount / displayTotal) * 100) : 0;
            const pctInProgress = totalOverview > 0 ? Math.round((inProgressCount / displayTotal) * 100) : 0;
            const pctUpcoming = totalOverview > 0 ? Math.round((upcomingCount / displayTotal) * 100) : 0;
            const pctCancelled = totalOverview > 0 ? Math.round((cancelledCount / displayTotal) * 100) : 0;

            // Pre-calculate SVG stroke offset values
            const strokeDashCompleted = `${pctCompleted} ${100 - pctCompleted}`;
            const offsetCompleted = 25; // starts at top (12 o'clock)
            
            const strokeDashInProgress = `${pctInProgress} ${100 - pctInProgress}`;
            const offsetInProgress = 25 - pctCompleted;

            const strokeDashUpcoming = `${pctUpcoming} ${100 - pctUpcoming}`;
            const offsetUpcoming = 25 - pctCompleted - pctInProgress;

            const strokeDashCancelled = `${pctCancelled} ${100 - pctCancelled}`;
            const offsetCancelled = 25 - pctCompleted - pctInProgress - pctUpcoming;

            return (
              <div style={{ padding: '10px 0' }}>
                
                {/* 1. TOP HEADER PANEL */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
                  <div>
                    <h1 style={{ fontSize: '2.1rem', color: '#0F172A', fontWeight: '800', letterSpacing: '-0.025em', margin: 0 }}>
                      {timeGreeting}, Dr. James 👋
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '6px', marginBottom: 0 }}>
                      Here's what's happening in your clinic today.
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {/* Uniform Date Card */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#fff', border: '1px solid var(--border-light)', padding: '8px 16px', borderRadius: '12px', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '34px', height: '34px', borderRadius: '8px', background: 'rgba(13, 148, 136, 0.05)', color: 'var(--primary)' }}>
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F172A' }}>{dateStr1}</span>
                        <span style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '600', marginTop: '1px' }}>{weekdayStr}</span>
                      </div>
                    </div>

                    {/* Therapist details badge */}
                    <div 
                      onClick={() => setCurrentView('therapist-profile')}
                      style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fff', border: '1px solid var(--border-light)', padding: '8px 16px', borderRadius: '12px', boxShadow: 'var(--shadow-sm)', cursor: 'pointer', transition: 'background 0.2s' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; }}
                    >
                      <img 
                        src={'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=120'} 
                        alt="Dr. James Carter" 
                        style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover' }} 
                      />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#0F172A' }}>Dr. James Carter</span>
                        <span style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '600' }}>Physiotherapist</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. KPI METRICS CARDS ROW */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '35px' }}>
                  
                  {/* Today's Appointments */}
                  <div style={{ background: '#fff', border: '1px solid #E2E8F0', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02), 0 1px 2px rgba(0,0,0,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#ECFDF5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="22" height="22" fill="none" stroke="#059669" strokeWidth="2" viewBox="0 0 24 24">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                          <line x1="12" y1="13" x2="12" y2="17" />
                          <line x1="10" y1="15" x2="14" y2="15" />
                        </svg>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>Today's Appointments</span>
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#0F172A', margin: '4px 0 0 0', lineHeight: 1 }}>{todayAppts.length}</h2>
                      </div>
                    </div>
                    <div style={{ marginTop: '16px' }}>
                      <span 
                        onClick={() => setCurrentView('therapist-appointments')} 
                        style={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        View schedule ➔
                      </span>
                    </div>
                  </div>

                  {/* Patients Seen Today */}
                  <div style={{ background: '#fff', border: '1px solid #E2E8F0', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02), 0 1px 2px rgba(0,0,0,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="22" height="22" fill="none" stroke="#2563EB" strokeWidth="2" viewBox="0 0 24 24">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>Patients Seen Today</span>
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#0F172A', margin: '4px 0 0 0', lineHeight: 1 }}>{patientsSeenToday}</h2>
                      </div>
                    </div>
                    <div style={{ marginTop: '16px' }}>
                      <span 
                        onClick={() => setCurrentView('patients')} 
                        style={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        View patients ➔
                      </span>
                    </div>
                  </div>

                  {/* Sessions Completed */}
                  <div style={{ background: '#fff', border: '1px solid #E2E8F0', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02), 0 1px 2px rgba(0,0,0,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="22" height="22" fill="none" stroke="#7C3AED" strokeWidth="2" viewBox="0 0 24 24">
                          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                          <polyline points="9 11 12 14 17 9" />
                        </svg>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>Sessions Completed</span>
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#0F172A', margin: '4px 0 0 0', lineHeight: 1 }}>{completedToday.length}</h2>
                      </div>
                    </div>
                    <div style={{ marginTop: '16px' }}>
                      <span 
                        onClick={() => setCurrentView('therapist-appointments')} 
                        style={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        View sessions ➔
                      </span>
                    </div>
                  </div>

                  {/* Upcoming Appointments */}
                  <div style={{ background: '#fff', border: '1px solid #E2E8F0', padding: '24px', borderRadius: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.02), 0 1px 2px rgba(0,0,0,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '140px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <svg width="22" height="22" fill="none" stroke="#EA580C" strokeWidth="2" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>Upcoming Appointments</span>
                        <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#0F172A', margin: '4px 0 0 0', lineHeight: 1 }}>{upcomingAppts.length}</h2>
                      </div>
                    </div>
                    <div style={{ marginTop: '16px' }}>
                      <span 
                        onClick={() => setCurrentView('therapist-appointments')} 
                        style={{ fontSize: '0.85rem', color: '#2563EB', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                      >
                        {getNextApptTimeStr()}
                      </span>
                    </div>
                  </div>

                </div>

                {/* 3. MAIN SPLIT COLUMNS (60% / 40%) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '30px', alignItems: 'start' }}>
                  
                  {/* LEFT GRID COLUMN */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    
                    {/* Today's Schedule Card */}
                    <div style={{ background: '#fff', border: '1px solid var(--border-light)', borderRadius: '16px', padding: '30px', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0F172A' }}>Today's Schedule</h3>
                        <button 
                          className="btn btn-outline" 
                          onClick={() => setCurrentView('therapist-appointments')}
                          style={{ padding: '8px 16px', fontSize: '0.82rem', fontWeight: '700', color: 'var(--primary)', borderColor: 'var(--border-light)', borderRadius: '8px' }}
                        >
                          View Full Schedule
                        </button>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', background: '#F8FAFC', borderRadius: '16px', padding: '20px' }}>
                        {(() => {
                          const timelineAppts = todayAppts.filter(a => a.status !== 'Completed').slice(0, 4);
                          if (timelineAppts.length === 0) {
                            return (
                              <div style={{ padding: '30px', textAlign: 'center', color: '#64748B', fontSize: '0.9rem', fontWeight: '600', background: '#fff', borderRadius: '12px' }}>
                                No remaining scheduled sessions for today.
                              </div>
                            );
                          }
                          return timelineAppts.map((a, idx) => {
                            const isCheckedIn = a.status === 'Checked In' || a.status === 'In Progress' || a.status === 'In Session';
                            const patientObj = a.patient || { name: 'Patient', patientId: 'P10001', gender: 'Female' };
                            
                            const gapOffset = 10;
                            const topVal = idx === 0 ? '50%' : `-${gapOffset}px`;
                            const bottomVal = idx === timelineAppts.length - 1 ? '50%' : `-${gapOffset}px`;

                            return (
                              <div 
                                key={a._id} 
                                onClick={() => {
                                  const isMock = a._id.toString().startsWith('mock-') || a._id.toString().startsWith('demo-');
                                  if (isMock) {
                                    showToast(`Starting session for mock patient ${patientObj.name}...`);
                                    setActiveConductAppointmentId(a._id);
                                    setSessionStep(1);
                                    setCurrentView('conduct-session');
                                  } else {
                                    handleStartSession(a._id);
                                  }
                                }}
                                style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  background: '#fff', 
                                  padding: '16px 20px', 
                                  borderRadius: '12px', 
                                  borderLeft: isCheckedIn ? '4px solid #10B981' : '4px solid transparent',
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.02)',
                                  cursor: 'pointer', 
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => { 
                                  e.currentTarget.style.transform = 'translateY(-1px)';
                                  e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.04)';
                                  e.currentTarget.style.background = '#F8FAFC';
                                }}
                                onMouseLeave={(e) => { 
                                  e.currentTarget.style.transform = 'none';
                                  e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.02)';
                                  e.currentTarget.style.background = '#fff';
                                }}
                              >
                                {/* Time markers column */}
                                <div style={{ display: 'flex', flexDirection: 'column', width: '80px', flexShrink: 0 }}>
                                  <span style={{ fontSize: '0.88rem', fontWeight: '800', color: '#0F172A' }}>{formatTime12h(a.startTime)}</span>
                                  <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '600', marginTop: '2px' }}>{formatTime12h(a.endTime)}</span>
                                </div>

                                {/* Timeline column with line and dot node */}
                                <div style={{ position: 'relative', width: '24px', alignSelf: 'stretch', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 16px 0 8px' }}>
                                  <div style={{
                                    position: 'absolute',
                                    top: topVal,
                                    bottom: bottomVal,
                                    left: 'calc(50% - 1px)',
                                    width: '2px',
                                    background: '#E2E8F0',
                                    zIndex: 1
                                  }} />
                                  <div style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    background: isCheckedIn ? '#10B981' : '#CBD5E1',
                                    border: '2px solid #fff',
                                    boxShadow: '0 0 0 2px ' + (isCheckedIn ? 'rgba(16, 185, 129, 0.2)' : 'rgba(203, 213, 225, 0.2)'),
                                    zIndex: 2,
                                    position: 'relative'
                                  }} />
                                </div>

                                {/* Patient detail block */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1 }}>
                                  <img 
                                    src={patientObj.profileImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120'} 
                                    alt={patientObj.name} 
                                    style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }} 
                                  />
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '800', color: '#0F172A' }}>{patientObj.name}</h4>
                                    <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: '600', marginTop: '2px' }}>
                                      {patientObj.patientId || `P1000${idx}`} • {getAge(patientObj.dob)} • {patientObj.gender?.charAt(0) || 'F'}
                                    </span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                      {a.notes || 'Therapy Session'}
                                    </span>
                                  </div>
                                </div>

                                {/* Right status badge and action pointer */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                  <span style={{ 
                                    padding: '4px 10px', 
                                    borderRadius: '9999px', 
                                    fontSize: '0.75rem', 
                                    fontWeight: '600', 
                                    background: isCheckedIn ? '#ECFDF5' : '#EFF6FF',
                                    color: isCheckedIn ? '#059669' : '#2563EB',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    {isCheckedIn ? 'Checked In' : 'Upcoming'}
                                  </span>
                                  
                                  <svg width="18" height="18" fill="none" stroke="#64748B" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                  </svg>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>

                      {todayAppts.length > 4 && (
                        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                          <button 
                            className="btn btn-outline" 
                            onClick={() => setCurrentView('therapist-appointments')}
                            style={{ padding: '8px 20px', fontSize: '0.8rem', fontWeight: '700', borderRadius: '8px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '6px' }}
                          >
                            <span>+ {todayAppts.length - 4} more appointments</span>
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Recent Clinical Sessions Card */}
                    <div style={{ background: '#fff', border: '1px solid var(--border-light)', borderRadius: '16px', padding: '30px', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', color: '#0F172A' }}>Recent Clinical Sessions</h3>
                        <span 
                          onClick={() => setCurrentView('therapist-appointments')} 
                          style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '700', cursor: 'pointer' }}
                        >
                          View All
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {(() => {
                          const recentSessions = allTherapistAppts.filter(a => a.status === 'Completed').length > 0 
                            ? allTherapistAppts.filter(a => a.status === 'Completed').slice(0, 3)
                            : todayAppts.slice(0, 3);
                          
                          if (recentSessions.length === 0) {
                            return (
                              <div style={{ padding: '20px', textAlign: 'center', color: '#64748B', fontSize: '0.9rem' }}>
                                No completed sessions registered.
                              </div>
                            );
                          }

                          return recentSessions.map((a, idx, arr) => {
                            const patientObj = a.patient || { name: 'Patient' };
                            const dateObj = new Date(a.date);
                            const formattedSessionDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

                            return (
                              <div 
                                key={idx} 
                                style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  padding: '16px 0', 
                                  borderBottom: idx === arr.length - 1 ? 'none' : '1px solid #E2E8F0',
                                  gap: '20px'
                                }}
                              >
                                {/* Col 1: Avatar & Name */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '220px', flexShrink: 0 }}>
                                  <img 
                                    src={patientObj.profileImage || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120'} 
                                    alt={patientObj.name} 
                                    style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }} 
                                  />
                                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: '#0F172A' }}>{patientObj.name}</h4>
                                </div>

                                {/* Col 2: Treatment Plan */}
                                <div style={{ flex: 1, color: '#475569', fontSize: '0.88rem', fontWeight: '500' }}>
                                  {patientObj.injuryNotes || 'Lower Back Pain Plan'}
                                </div>

                                {/* Col 3: Date */}
                                <div style={{ color: '#64748B', fontSize: '0.88rem', fontWeight: '600', width: '110px', textAlign: 'right' }}>
                                  {formattedSessionDate}
                                </div>

                                {/* Col 4: Status */}
                                <div style={{ width: '100px', display: 'flex', justifyContent: 'flex-end' }}>
                                  <span style={{ 
                                    padding: '4px 10px', 
                                    borderRadius: '9999px', 
                                    fontSize: '0.75rem', 
                                    fontWeight: '600', 
                                    background: '#ECFDF5',
                                    color: '#059669',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    Completed
                                  </span>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                  </div>

                  {/* RIGHT GRID COLUMN */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    
                    {/* Upcoming Appointments Card */}
                    <div style={{ background: '#fff', border: '1px solid var(--border-light)', borderRadius: '16px', padding: '30px', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>Upcoming Appointments</h3>
                        <span 
                          onClick={() => setCurrentView('therapist-appointments')} 
                          style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '700', cursor: 'pointer' }}
                        >
                          View All
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {upcomingDisplayList.length === 0 ? (
                          <div style={{ padding: '20px', textAlign: 'center', color: '#64748B', fontSize: '0.85rem' }}>
                            No upcoming appointments scheduled.
                          </div>
                        ) : (
                          upcomingDisplayList.map((a, idx) => {
                            const patientObj = a.patient || { name: 'Patient' };
                            const dateObj = new Date(a.date || new Date());
                            const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                            const isCheckedIn = a.status === 'Checked In' || a.status === 'In Progress' || a.status === 'In Session';
                            
                            return (
                              <div 
                                key={a._id || idx} 
                                onClick={() => {
                                  const isMock = a._id.toString().startsWith('mock-') || a._id.toString().startsWith('demo-');
                                  if (isMock) {
                                    setActiveConductAppointmentId(a._id);
                                    setSessionStep(1);
                                    setCurrentView('conduct-session');
                                  } else {
                                    handleStartSession(a._id);
                                  }
                                }}
                                style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  justifyContent: 'space-between', 
                                  padding: '16px', 
                                  border: '1px solid var(--border-light)', 
                                  borderRadius: '12px', 
                                  background: '#FFFFFF', 
                                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                                  cursor: 'pointer',
                                  transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => { 
                                  e.currentTarget.style.background = '#F8FAFC';
                                  e.currentTarget.style.transform = 'translateY(-1px)';
                                }}
                                onMouseLeave={(e) => { 
                                  e.currentTarget.style.background = '#FFFFFF';
                                  e.currentTarget.style.transform = 'none';
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(13, 148, 136, 0.05)', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <svg width="18" height="18" fill="none" stroke="#0D9488" strokeWidth="2.5" viewBox="0 0 24 24">
                                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                      <line x1="16" y1="2" x2="16" y2="6" />
                                      <line x1="8" y1="2" x2="8" y2="6" />
                                      <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span style={{ fontSize: '0.88rem', fontWeight: '800', color: '#0F172A' }}>{patientObj.name}</span>
                                    <span style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '600', marginTop: '1px' }}>
                                      {formattedDate} • {formatTime12h(a.startTime)}
                                    </span>
                                  </div>
                                </div>
                                <span style={{ 
                                  padding: '4px 8px', 
                                  borderRadius: '9999px', 
                                  fontSize: '0.7rem', 
                                  fontWeight: '600', 
                                  background: isCheckedIn ? '#ECFDF5' : '#EFF6FF',
                                  color: isCheckedIn ? '#059669' : '#2563EB',
                                  whiteSpace: 'nowrap'
                                }}>
                                  {isCheckedIn ? 'Checked In' : 'Upcoming'}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Session Overview Doughnut Chart Card */}
                    <div style={{ background: '#fff', border: '1px solid var(--border-light)', borderRadius: '16px', padding: '30px', boxShadow: 'var(--shadow-sm)' }}>
                      <h3 style={{ margin: '0 0 25px 0', fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>Session Overview <span style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748B' }}>(This Week)</span></h3>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                        {/* Interactive SVG Donut */}
                        <div style={{ position: 'relative', width: '130px', height: '130px', flexShrink: 0 }}>
                          <svg width="130" height="130" viewBox="0 0 42 42">
                            <circle cx="21" cy="21" r="15.915" fill="#fff" />
                            <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#F1F5F9" strokeWidth="4.5" />
                            
                            {/* Completed circle */}
                            <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#10B981" strokeWidth="4.5" strokeDasharray={strokeDashCompleted} strokeDashoffset={offsetCompleted} />
                            {/* In Progress circle */}
                            <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#3B82F6" strokeWidth="4.5" strokeDasharray={strokeDashInProgress} strokeDashoffset={offsetInProgress} />
                            {/* Upcoming circle */}
                            <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#8B5CF6" strokeWidth="4.5" strokeDasharray={strokeDashUpcoming} strokeDashoffset={offsetUpcoming} />
                            {/* Cancelled circle */}
                            <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#F59E0B" strokeWidth="4.5" strokeDasharray={strokeDashCancelled} strokeDashoffset={offsetCancelled} />
                          </svg>
                          <div style={{ position: 'absolute', top: 0, left: 0, width: '130px', height: '130px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0F172A', lineHeight: 1 }}>{totalOverview}</span>
                            <span style={{ fontSize: '0.65rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.02em', marginTop: '4px' }}>TOTAL</span>
                          </div>
                        </div>

                        {/* Legend list */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
                              <span style={{ color: '#475569', fontWeight: '600' }}>Completed</span>
                            </div>
                            <span style={{ fontWeight: '800', color: '#0F172A' }}>{completedCount} ({pctCompleted}%)</span>
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }} />
                              <span style={{ color: '#475569', fontWeight: '600' }}>In Progress</span>
                            </div>
                            <span style={{ fontWeight: '800', color: '#0F172A' }}>{inProgressCount} ({pctInProgress}%)</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#8B5CF6' }} />
                              <span style={{ color: '#475569', fontWeight: '600' }}>Upcoming</span>
                            </div>
                            <span style={{ fontWeight: '800', color: '#0F172A' }}>{upcomingCount} ({pctUpcoming}%)</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F59E0B' }} />
                              <span style={{ color: '#475569', fontWeight: '600' }}>Cancelled</span>
                            </div>
                            <span style={{ fontWeight: '800', color: '#0F172A' }}>{cancelledCount} ({pctCancelled}%)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Actions Grid Card */}
                    <div style={{ background: '#fff', border: '1px solid var(--border-light)', borderRadius: '16px', padding: '30px', boxShadow: 'var(--shadow-sm)' }}>
                      <h3 style={{ margin: '0 0 20px 0', fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>Quick Actions</h3>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        
                        {/* View Schedule */}
                        <div 
                          onClick={() => setCurrentView('therapist-schedule')}
                          style={{ background: 'rgba(13, 148, 136, 0.04)', border: '1px solid rgba(13, 148, 136, 0.1)', padding: '20px 15px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
                          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.background = 'rgba(13, 148, 136, 0.08)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(13, 148, 136, 0.04)'; }}
                        >
                          <div style={{ color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ marginBottom: '8px' }}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>View Schedule</span>
                        </div>

                        {/* Add Patient */}
                        <div 
                          onClick={() => setCurrentView('add-patient')}
                          style={{ background: 'rgba(59, 130, 246, 0.04)', border: '1px solid rgba(59, 130, 246, 0.1)', padding: '20px 15px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
                          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(59, 130, 246, 0.04)'; }}
                        >
                          <div style={{ color: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" style={{ marginBottom: '8px' }}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                            </svg>
                          </div>
                          <span style={{ fontSize: '0.8rem', fontWeight: '800', color: '#0F172A', display: 'block' }}>Add Patient</span>
                        </div>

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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <div>
                  <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Appointments</h1>
                  <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.9rem' }}>
                    View and manage your appointments.
                  </p>
                </div>
              </div>

              {/* Tabs & Filters Row */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '25px' }}>
                
                {/* Clean mockup-style text underline tabs */}
                <div style={{ display: 'flex', gap: '30px', borderBottom: '1px solid var(--border-light)', width: '100%' }}>
                  <button 
                    onClick={() => {
                      setTherapistApptSubTab('upcoming');
                      setSelectedAppt(null); 
                    }}
                    style={{ 
                      padding: '12px 10px', 
                      fontSize: '1.05rem', 
                      fontWeight: '800', 
                      border: 'none', 
                      background: 'transparent', 
                      color: therapistApptSubTab === 'upcoming' ? '#008b8b' : 'var(--text-secondary)', 
                      borderBottom: therapistApptSubTab === 'upcoming' ? '3px solid #008b8b' : '3px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      marginBottom: '-2px'
                    }}
                  >
                    Upcoming
                  </button>
                  <button 
                    onClick={() => {
                      setTherapistApptSubTab('completed');
                      setSelectedAppt(null); 
                    }}
                    style={{ 
                      padding: '12px 10px', 
                      fontSize: '1.05rem', 
                      fontWeight: '800', 
                      border: 'none', 
                      background: 'transparent', 
                      color: therapistApptSubTab === 'completed' ? '#008b8b' : 'var(--text-secondary)', 
                      borderBottom: therapistApptSubTab === 'completed' ? '3px solid #008b8b' : '3px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      marginBottom: '-2px'
                    }}
                  >
                    Completed
                  </button>
                </div>

                {/* Filter and Search Actions Row (Mockup Layout) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  
                  {/* Left block: View by selectors */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    
                    {/* View By Mode Select */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)' }}>View by</span>
                      <select
                        value={apptViewMode}
                        onChange={(e) => setApptViewMode(e.target.value)}
                        style={{ 
                          height: '42px',
                          padding: '0 30px 0 16px', 
                          borderRadius: '8px', 
                          border: '1px solid var(--border-light)', 
                          fontSize: '0.9rem', 
                          fontWeight: '700',
                          background: '#FFFFFF', 
                          color: '#0F172A', 
                          outline: 'none',
                          cursor: 'pointer',
                          boxShadow: 'var(--shadow-sm)'
                        }}
                      >
                        <option value="Today">Today</option>
                        <option value="Date">Date</option>
                        <option value="This Week">This Week</option>
                        <option value="This Month">This Month</option>
                      </select>
                    </div>

                    {/* Date Navigation & Calendar Picker */}
                    {apptViewMode === 'Date' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '0 8px', background: '#FFFFFF', height: '42px', boxShadow: 'var(--shadow-sm)' }}>
                        <button 
                          onClick={() => {
                            const d = new Date(apptFilterDate);
                            d.setDate(d.getDate() - 1);
                            setApptFilterDate(d.toISOString().split('T')[0]);
                          }}
                          style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '6px 12px', fontSize: '0.95rem', fontWeight: '700' }}
                        >
                          ◀
                        </button>
                        
                        <input 
                          type="date"
                          value={apptFilterDate}
                          onChange={(e) => setApptFilterDate(e.target.value)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#0F172A',
                            fontSize: '0.9rem',
                            fontWeight: '700',
                            outline: 'none',
                            cursor: 'pointer',
                            padding: '0'
                          }}
                        />

                        <button 
                          onClick={() => {
                            const d = new Date(apptFilterDate);
                            d.setDate(d.getDate() + 1);
                            setApptFilterDate(d.toISOString().split('T')[0]);
                          }}
                          style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '6px 12px', fontSize: '0.95rem', fontWeight: '700' }}
                        >
                          ▶
                        </button>
                      </div>
                    )}

                    {/* Today Button */}
                    <button 
                      onClick={() => {
                        setApptFilterDate(new Date().toISOString().split('T')[0]);
                        setApptViewMode('Date');
                      }}
                      style={{
                        height: '42px',
                        padding: '0 20px',
                        background: '#FFFFFF',
                        border: '1px solid var(--border-light)',
                        borderRadius: '8px',
                        color: '#0F172A',
                        fontSize: '0.9rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      Today
                    </button>

                    {/* Calendar Quick Icon Toggle */}
                    <button 
                      onClick={() => setApptViewMode('Date')}
                      style={{
                        height: '42px',
                        width: '42px',
                        background: '#FFFFFF',
                        border: '1px solid var(--border-light)',
                        borderRadius: '8px',
                        color: '#0F172A',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      📅
                    </button>

                  </div>

                  {/* Right block: Search bar and filter menu icon */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    
                    {/* Search Input */}
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="text"
                        placeholder="Search patient or ID..."
                        value={apptSearchQuery}
                        onChange={(e) => setApptSearchQuery(e.target.value)}
                        style={{
                          height: '42px',
                          padding: '0 16px 0 42px',
                          borderRadius: '8px',
                          border: '1px solid var(--border-light)',
                          fontSize: '0.9rem',
                          fontWeight: '500',
                          background: '#FFFFFF',
                          color: '#0F172A',
                          width: '320px',
                          outline: 'none',
                          boxShadow: 'var(--shadow-sm)'
                        }}
                      />
                      <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', color: '#64748B' }}>
                        🔍
                      </span>
                    </div>

                    {/* Funnel Filter Icon Button */}
                    <button 
                      style={{
                        height: '42px',
                        width: '42px',
                        background: '#FFFFFF',
                        border: '1px solid var(--border-light)',
                        borderRadius: '8px',
                        color: '#64748B',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1rem'
                      }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                      </svg>
                    </button>

                  </div>

                </div>

              </div>

              {/* 2-Column Split Workspace */}
              <div style={{ display: 'grid', gridTemplateColumns: '7fr 3fr', gap: '30px', alignItems: 'start', flex: 1 }}>
                
                {/* Left side: Appointments list */}
                <div className="glass-panel" style={{ padding: '24px', overflowY: 'auto', maxHeight: 'calc(100vh - 250px)' }}>
                  {(() => {
                    const getPatientAge = (dob) => {
                      if (!dob) return '28 yrs';
                      const birthYear = parseInt(dob.substring(dob.length - 4), 10) || parseInt(dob.substring(0, 4), 10);
                      if (!isNaN(birthYear)) {
                        return `${2026 - birthYear} yrs`;
                      }
                      return '28 yrs';
                    };

                    const realUpcoming = therapistUpcomingAppts || [];
                    const realCompleted = therapistCompletedAppts || [];

                    const combinedMock = [...mockAppts, ...getFallbackAppts()];
                    let filteredMock = [];
                    if (therapistApptSubTab === 'upcoming') {
                      filteredMock = combinedMock.filter(a => !['Completed', 'Cancelled', 'REJECTED'].includes(a.status));
                    } else {
                      filteredMock = combinedMock.filter(a => ['Completed', 'Cancelled'].includes(a.status));
                    }

                    const realList = therapistApptSubTab === 'upcoming' ? realUpcoming : realCompleted;
                    const combined = [...realList, ...filteredMock];

                    // Filters
                    let filtered = combined;

                    // 1. Search Query
                    if (apptSearchQuery.trim()) {
                      const query = apptSearchQuery.toLowerCase();
                      filtered = filtered.filter(a => {
                        const name = (a.patient?.name || '').toLowerCase();
                        const pid = (a.patient?.patientId || '').toLowerCase();
                        return name.includes(query) || pid.includes(query);
                      });
                    }

                    // 2. Range Filter
                    if (apptViewMode === 'Today') {
                      const todayStr = new Date().toDateString();
                      filtered = filtered.filter(a => new Date(a.date).toDateString() === todayStr);
                    } else if (apptViewMode === 'Date') {
                      const targetStr = new Date(apptFilterDate).toDateString();
                      filtered = filtered.filter(a => new Date(a.date).toDateString() === targetStr);
                    } else if (apptViewMode === 'This Week') {
                      const today = new Date();
                      const first = today.getDate() - today.getDay();
                      const last = first + 6;
                      const sunday = new Date(new Date(today).setDate(first)).setHours(0,0,0,0);
                      const saturday = new Date(new Date(today).setDate(last)).setHours(23,59,59,999);
                      filtered = filtered.filter(a => {
                        const d = new Date(a.date).getTime();
                        return d >= sunday && d <= saturday;
                      });
                    } else if (apptViewMode === 'This Month') {
                      const today = new Date();
                      const year = today.getFullYear();
                      const month = today.getMonth();
                      filtered = filtered.filter(a => {
                        const d = new Date(a.date);
                        return d.getFullYear() === year && d.getMonth() === month;
                      });
                    }

                    // Sort
                    const sortedAppts = filtered.sort((a, b) => {
                      const dateA = new Date(a.date);
                      const dateB = new Date(b.date);
                      if (dateA.getTime() !== dateB.getTime()) {
                        return therapistApptSubTab === 'upcoming' ? dateA - dateB : dateB - dateA;
                      }
                      return therapistApptSubTab === 'upcoming' 
                        ? a.startTime.localeCompare(b.startTime)
                        : b.startTime.localeCompare(a.startTime);
                    });

                    if (sortedAppts.length === 0) {
                      return (
                        <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '10px' }}>📅</span>
                          <strong>No appointments match the selected filters.</strong>
                        </div>
                      );
                    }

                    // Group by Date
                    const groups = {};
                    sortedAppts.forEach(a => {
                      const dStr = new Date(a.date).toDateString();
                      if (!groups[dStr]) {
                        groups[dStr] = [];
                      }
                      groups[dStr].push(a);
                    });

                    // Resolve default selected appointment if none set
                    const selectedApptDisplay = selectedAppt || sortedAppts[0] || null;

                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {Object.keys(groups).map(dStr => {
                          const groupAppts = groups[dStr];
                          const isTodayStr = new Date(dStr).toDateString() === new Date().toDateString();
                          const dateLabel = isTodayStr 
                            ? `Today, ${new Date(dStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                            : new Date(dStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

                          return (
                            <div key={dStr} style={{ marginBottom: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(0,139,139,0.03)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px 14px', marginBottom: '12px' }}>
                                <span style={{ fontSize: '1rem' }}>📅</span>
                                <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)', flex: 1 }}>{dateLabel}</strong>
                                <span style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: '700' }}>
                                  {groupAppts.length} {groupAppts.length === 1 ? 'Appointment' : 'Appointments'}
                                </span>
                              </div>
                              <div className="table-container" style={{ background: 'transparent', border: 'none', padding: 0 }}>
                                <table className="custom-table" style={{ width: '100%' }}>
                                  <thead>
                                    <tr>
                                      <th>Time</th>
                                      <th>Patient</th>
                                      <th>Type</th>
                                      <th>Status</th>
                                      <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {groupAppts.map(a => {
                                      const isMock = a._id.toString().startsWith('mock-') || a._id.toString().startsWith('demo-');
                                      const patientObj = a.patient || {};
                                      const patientName = patientObj.name || 'N/A';
                                      const patientId = patientObj.patientId || 'P10000';
                                      const dob = patientObj.dob || '';
                                      const gender = patientObj.gender || 'Female';
                                      const visitType = a.treatment || a.notes || 'Follow-up';
                                      const timeString = formatTime12h(a.startTime);
                                      const initials = patientName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

                                      return (
                                        <tr 
                                          key={a._id}
                                          style={{ 
                                            cursor: 'pointer',
                                            background: selectedApptDisplay && selectedApptDisplay._id === a._id ? 'rgba(0, 139, 139, 0.05)' : 'transparent',
                                            transition: 'background-color 0.2s'
                                          }}
                                          onClick={() => setSelectedAppt(a)}
                                        >
                                          <td style={{ fontWeight: '700', fontSize: '0.85rem' }}>{timeString}</td>
                                          <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #0d9488 100%)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700', overflow: 'hidden' }}>
                                                {patientObj.profileImage ? (
                                                  <img src={patientObj.profileImage} alt={patientName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                  initials
                                                )}
                                              </div>
                                              <div>
                                                <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{patientName}</div>
                                                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                                  {patientId} • {getPatientAge(dob)} • {gender[0].toUpperCase()}
                                                </div>
                                              </div>
                                            </div>
                                          </td>
                                          <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{visitType}</td>
                                          <td>
                                            <span className={`badge ${
                                              a.status === 'Completed' ? 'badge-success' : 
                                              a.status === 'Checked In' ? 'badge-info' : 
                                              a.status === 'In Session' ? 'badge-secondary' : 
                                              a.status === 'Cancelled' || a.status === 'Missed' ? 'badge-danger' : 
                                              'badge-warning'
                                            }`} style={{ fontSize: '0.72rem', padding: '3px 8px' }}>
                                              {a.status === 'REQUESTED' ? 'Pending' : a.status}
                                            </span>
                                          </td>
                                          <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                                              <button
                                                className="btn btn-outline"
                                                onClick={() => setSelectedAppt(a)}
                                                style={{ padding: '4px 10px', fontSize: '0.78rem', borderRadius: '6px' }}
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
                                                  style={{ padding: '4px 10px', fontSize: '0.78rem', borderRadius: '6px', background: '#008b8b', border: 'none' }}
                                                >
                                                  Start
                                                </button>
                                              )}
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Right side: Appointment Details */}
                <div style={{ 
                  background: '#FFFFFF', 
                  border: '1px solid #E2E8F0', 
                  borderRadius: '12px', 
                  padding: '24px', 
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                  position: 'sticky', 
                  top: '20px',
                  color: '#0F172A'
                }}>
                  {(() => {
                    const getPatientAge = (dob) => {
                      if (!dob) return '28 yrs';
                      const birthYear = parseInt(dob.substring(dob.length - 4), 10) || parseInt(dob.substring(0, 4), 10);
                      if (!isNaN(birthYear)) {
                        return `${2026 - birthYear} yrs`;
                      }
                      return '28 yrs';
                    };

                    const realUpcoming = therapistUpcomingAppts || [];
                    const realCompleted = therapistCompletedAppts || [];
                    const combinedMock = [...mockAppts, ...getFallbackAppts()];
                    let filteredMock = [];
                    if (therapistApptSubTab === 'upcoming') {
                      filteredMock = combinedMock.filter(a => !['Completed', 'Cancelled', 'REJECTED'].includes(a.status));
                    } else {
                      filteredMock = combinedMock.filter(a => ['Completed', 'Cancelled'].includes(a.status));
                    }
                    const realList = therapistApptSubTab === 'upcoming' ? realUpcoming : realCompleted;
                    const combined = [...realList, ...filteredMock];

                    let filtered = combined;
                    if (apptSearchQuery.trim()) {
                      const query = apptSearchQuery.toLowerCase();
                      filtered = filtered.filter(a => {
                        const name = (a.patient?.name || '').toLowerCase();
                        const pid = (a.patient?.patientId || '').toLowerCase();
                        return name.includes(query) || pid.includes(query);
                      });
                    }

                    if (apptViewMode === 'Today') {
                      const todayStr = new Date().toDateString();
                      filtered = filtered.filter(a => new Date(a.date).toDateString() === todayStr);
                    } else if (apptViewMode === 'Date') {
                      const targetStr = new Date(apptFilterDate).toDateString();
                      filtered = filtered.filter(a => new Date(a.date).toDateString() === targetStr);
                    } else if (apptViewMode === 'This Week') {
                      const today = new Date();
                      const first = today.getDate() - today.getDay();
                      const last = first + 6;
                      const sunday = new Date(new Date(today).setDate(first)).setHours(0,0,0,0);
                      const saturday = new Date(new Date(today).setDate(last)).setHours(23,59,59,999);
                      filtered = filtered.filter(a => {
                        const d = new Date(a.date).getTime();
                        return d >= sunday && d <= saturday;
                      });
                    } else if (apptViewMode === 'This Month') {
                      const today = new Date();
                      const year = today.getFullYear();
                      const month = today.getMonth();
                      filtered = filtered.filter(a => {
                        const d = new Date(a.date);
                        return d.getFullYear() === year && d.getMonth() === month;
                      });
                    }

                    const sortedAppts = filtered.sort((a, b) => {
                      const dateA = new Date(a.date);
                      const dateB = new Date(b.date);
                      if (dateA.getTime() !== dateB.getTime()) {
                        return therapistApptSubTab === 'upcoming' ? dateA - dateB : dateB - dateA;
                      }
                      return therapistApptSubTab === 'upcoming' 
                        ? a.startTime.localeCompare(b.startTime)
                        : b.startTime.localeCompare(a.startTime);
                    });

                    const selectedApptDisplay = selectedAppt || sortedAppts[0] || null;

                    if (!selectedApptDisplay) {
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', color: '#64748B', textAlign: 'center' }}>
                          <span style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📅</span>
                          <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '800' }}>No Appointments Selected</h4>
                          <p style={{ margin: '6px 0 0 0', fontSize: '0.8rem', color: '#94A3B8' }}>Choose an appointment from the list to see details.</p>
                        </div>
                      );
                    }

                    const isMock = selectedApptDisplay._id.toString().startsWith('mock-') || selectedApptDisplay._id.toString().startsWith('demo-');
                    const patientObj = selectedApptDisplay.patient || {};
                    const patientName = patientObj.name || 'N/A';
                    const patientId = patientObj.patientId || 'P10024';
                    const dob = patientObj.dob || '';
                    const gender = patientObj.gender || 'Female';
                    const phoneVal = patientObj.phone || '+1 (555) 123-4567';
                    const visitType = selectedApptDisplay.treatment || selectedApptDisplay.notes || 'Follow-up';

                    const formattedRequestDate = new Date(selectedApptDisplay.requestedAt || selectedApptDisplay.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    const formattedRequestTime = selectedApptDisplay.requestedAt ? new Date(selectedApptDisplay.requestedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '09:15 AM';
                    const initials = patientName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

                    // Status style mapping
                    const getStatusStyles = (status) => {
                      if (status === 'Completed') {
                        return { bg: '#EFF6FF', color: '#2563EB', border: '1px solid #BFDBFE' };
                      } else if (status === 'Checked In') {
                        return { bg: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0' };
                      } else if (status === 'In Session') {
                        return { bg: '#F3F4F6', color: '#4B5563', border: '1px solid #E5E7EB' };
                      } else if (status === 'Cancelled' || status === 'Missed' || status === 'REJECTED') {
                        return { bg: '#FEF2F2', color: '#DC2626', border: '1px solid #FEE2E2' };
                      }
                      // Pending / Requested
                      return { bg: '#FFF7ED', color: '#EA580C', border: '1px solid #FED7AA' };
                    };

                    const statusStyles = getStatusStyles(selectedApptDisplay.status);

                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span 
                            style={{ 
                              fontSize: '0.78rem', 
                              padding: '4px 12px', 
                              fontWeight: '700', 
                              borderRadius: '12px',
                              background: statusStyles.bg,
                              color: statusStyles.color,
                              border: statusStyles.border,
                              textTransform: 'capitalize'
                            }}
                          >
                            {selectedApptDisplay.status === 'REQUESTED' ? 'Pending' : selectedApptDisplay.status}
                          </span>
                          <button 
                            onClick={() => setSelectedAppt(null)}
                            style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#94A3B8' }}
                          >
                            ✕
                          </button>
                        </div>

                        <div style={{ color: '#64748B', fontSize: '0.8rem', fontWeight: '500' }}>
                          Requested on {formattedRequestDate} at {formattedRequestTime}
                        </div>

                        {/* Patient info card */}
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', borderBottom: '1px solid #F1F5F9', paddingBottom: '20px' }}>
                          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'rgba(0,139,139,0.08)', color: '#008b8b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: '800', border: '2px solid rgba(0,139,139,0.2)', overflow: 'hidden' }}>
                            {patientObj.profileImage ? (
                              <img src={patientObj.profileImage} alt={patientName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              initials
                            )}
                          </div>
                          <div>
                            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>{patientName}</h3>
                            <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '2px', fontWeight: '500' }}>
                              ID: {patientId} • {getPatientAge(dob)} • {gender}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: '#64748B', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '0.9rem' }}>📞</span> {phoneVal}
                            </div>
                          </div>
                        </div>

                        {/* Appointment detail list */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          
                          <div>
                            <h4 style={{ margin: '0 0 12px 0', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', fontWeight: '800' }}>
                              Appointment Information
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '10px 12px', fontSize: '0.85rem', color: '#475569', lineHeight: '1.5' }}>
                              
                              <span style={{ color: '#94A3B8', fontWeight: '600' }}>Date</span>
                              <strong style={{ color: '#0F172A' }}>
                                {new Date(selectedApptDisplay.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                              </strong>

                              <span style={{ color: '#94A3B8', fontWeight: '600' }}>Time</span>
                              <strong style={{ color: '#0F172A' }}>
                                {formatTime12h(selectedApptDisplay.startTime)} - {formatTime12h(selectedApptDisplay.endTime)} (30 min)
                              </strong>

                              <span style={{ color: '#94A3B8', fontWeight: '600' }}>Type</span>
                              <span style={{ color: '#0F172A', fontWeight: '700' }}>{visitType}</span>

                              <span style={{ color: '#94A3B8', fontWeight: '600' }}>Therapist</span>
                              <strong style={{ color: '#0F172A' }}>{selectedApptDisplay.therapist?.name || user.name}</strong>

                              <span style={{ color: '#94A3B8', fontWeight: '600' }}>Branch</span>
                              <span style={{ color: '#0F172A', fontWeight: '700' }}>{user.branch?.name || 'CareStack Downtown Clinic'}</span>

                            </div>
                          </div>

                          <hr style={{ border: 0, borderTop: '1px solid #F1F5F9', margin: '4px 0' }} />

                          {/* Reason for Visit */}
                          <div>
                            <h4 style={{ margin: '0 0 8px 0', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', fontWeight: '800' }}>
                              Reason for Visit
                            </h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: '#334155', lineHeight: '1.5', fontWeight: '500' }}>
                              {selectedApptDisplay.notes || selectedApptDisplay.complaint || 'Lower back pain follow-up and therapy progress review.'}
                            </p>
                          </div>

                          {/* Notes */}
                          {selectedApptDisplay.patient?.injuryNotes && (
                            <div>
                              <h4 style={{ margin: '0 0 8px 0', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#94A3B8', fontWeight: '800' }}>
                                Notes (Patient Profile)
                              </h4>
                              <p style={{ margin: 0, fontSize: '0.85rem', color: '#334155', lineHeight: '1.5' }}>
                                {selectedApptDisplay.patient.injuryNotes}
                              </p>
                            </div>
                          )}

                          {/* Action Controls */}
                          {(selectedApptDisplay.checkInStatus === 'CHECKED_IN' || selectedApptDisplay.status === 'Checked In' || isMock) && selectedApptDisplay.status !== 'Completed' && selectedApptDisplay.status !== 'Cancelled' && selectedApptDisplay.status !== 'REJECTED' && (
                            <button
                              className="btn btn-primary"
                              onClick={() => {
                                if (isMock) {
                                  showToast(`Starting session for mock patient ${patientName} (simulation mode)...`);
                                  setActiveConductAppointmentId(selectedApptDisplay._id);
                                  setSessionStep(1);
                                  setCurrentView('conduct-session');
                                } else {
                                  handleStartSession(selectedApptDisplay._id);
                                }
                              }}
                              style={{ 
                                width: '100%', 
                                padding: '12px', 
                                fontSize: '0.92rem', 
                                fontWeight: '700', 
                                borderRadius: '8px', 
                                marginTop: '10px', 
                                background: '#008b8b', 
                                border: 'none', 
                                color: '#FFFFFF',
                                cursor: 'pointer',
                                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                              }}
                            >
                              Start Session
                            </button>
                          )}

                        </div>

                      </div>
                    );
                  })()}
                </div>

              </div>

            </div>
          )}

          {currentView === 'conduct-session' && (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              {/* Session Header */}
              {(() => {
                const sessionAppt = appointments.find(a => a._id === activeConductAppointmentId) || mockAppts.find(a => a._id === activeConductAppointmentId) || getFallbackAppts().find(a => a._id === activeConductAppointmentId) || {};
                
                // Robust patient resolution
                const sessionPatientId = activeSession?.patientId || activeSession?.patient || sessionAppt.patient?._id || sessionAppt.patient;
                const sessionPatient = (() => {
                  if (activeSession?.patientId && typeof activeSession.patientId === 'object' && activeSession.patientId.name) return activeSession.patientId;
                  if (activeSession?.patient && typeof activeSession.patient === 'object' && activeSession.patient.name) return activeSession.patient;
                  if (sessionAppt?.patient && typeof sessionAppt.patient === 'object' && sessionAppt.patient.name) return sessionAppt.patient;
                  const patientIdStr = sessionPatientId?.toString();
                  return patients.find(p => p._id?.toString() === patientIdStr) || {};
                })();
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
                        boxShadow: 'var(--shadow-sm)',
                        overflow: 'hidden'
                      }}>
                        {sessionPatient.profileImage ? (
                          <img src={sessionPatient.profileImage} alt={sessionPatient.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          (sessionPatient.name || 'P').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
                        )}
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
                <p style={{ color: 'var(--text-secondary)' }}>Manage your unavailability for the next 7 days</p>
              </div>

              {/* Premium Schedule Mode Tab Bar */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '30px', background: '#F1F5F9', padding: '6px', borderRadius: '12px', width: 'fit-content' }}>
                <button 
                  onClick={() => setScheduleMode('specific')}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: scheduleMode === 'specific' ? '#FFFFFF' : 'transparent',
                    color: scheduleMode === 'specific' ? '#008b8b' : '#64748B',
                    fontWeight: '700',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    boxShadow: scheduleMode === 'specific' ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Specific Dates (One-off Blocks)
                </button>
                <button 
                  onClick={() => setScheduleMode('repeating')}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: scheduleMode === 'repeating' ? '#FFFFFF' : 'transparent',
                    color: scheduleMode === 'repeating' ? '#008b8b' : '#64748B',
                    fontWeight: '700',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    boxShadow: scheduleMode === 'repeating' ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Fixed Weekly Schedule (Repeating)
                </button>
              </div>

              {scheduleMode === 'specific' && (
                <div>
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
                      <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }} />
                      <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Unavailable (Blocked)</span>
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

                                const dayOfWeek = dateObj.getDay();
                                const isWeeklyBlocked = weeklySchedule.some(w => w.dayOfWeek === dayOfWeek && w.startTime === slot.start);
                                const isBlocked = isAvailable || isWeeklyBlocked;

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

                                if (isBlocked) {
                                  return (
                                    <div
                                      key={rowIdx}
                                      onClick={() => {
                                        if (isWeeklyBlocked) {
                                          showToast('This slot is blocked by your repeating weekly schedule. Manage it in the Fixed Weekly Schedule tab.');
                                        } else {
                                          handleToggleGridSlot(dateObj, slot);
                                        }
                                      }}
                                      style={{
                                        height: '75px',
                                        borderBottom: '1px solid var(--border-light)',
                                        background: 'rgba(239, 68, 68, 0.06)',
                                        color: '#EF4444',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.78rem',
                                        fontWeight: '800',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease'
                                      }}
                                    >
                                      <span style={{ fontSize: '0.78rem', color: '#EF4444', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Blocked</span>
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
                                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.06)'; e.currentTarget.style.color = '#EF4444'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(16, 185, 129, 0.06)'; e.currentTarget.style.color = '#059669'; }}
                                  >
                                    {formatTimeStr(slot.start)}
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
                      <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>Set Unavailability (Next 7 Days)</h3>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Click on any 30-minute slot to mark it as unavailable (blocked). Leave unselected slots as available.</p>
                    </div>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleSaveWeeklyAvailability}
                      disabled={loadingSchedule}
                      style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}
                    >
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                      <span>{loadingSchedule ? 'Saving...' : 'Save Schedule'}</span>
                    </button>
                  </div>
                </div>
              )}

              {scheduleMode === 'repeating' && (
                <div>
                  {/* Legend row */}
                  <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)' }} />
                      <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Available</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }} />
                      <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Unavailable (Blocked Repeating)</span>
                    </div>
                  </div>

                  <div style={{ background: '#fff', border: '1px solid var(--border-light)', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                    {/* Header row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '100px repeat(7, 1fr)', borderBottom: '1px solid var(--border-light)', background: '#F8FAFC' }}>
                      <div style={{ padding: '15px 10px', textAlign: 'center', fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-muted)', borderRight: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        Time
                      </div>
                      {[
                        { day: 1, label: 'Monday' },
                        { day: 2, label: 'Tuesday' },
                        { day: 3, label: 'Wednesday' },
                        { day: 4, label: 'Thursday' },
                        { day: 5, label: 'Friday' },
                        { day: 6, label: 'Saturday' },
                        { day: 0, label: 'Sunday' }
                      ].map((dayObj, idx) => (
                        <div 
                          key={idx} 
                          style={{ 
                            padding: '15px 10px', 
                            textAlign: 'center', 
                            borderRight: idx < 6 ? '1px solid var(--border-light)' : 'none',
                            fontWeight: '800',
                            color: 'var(--text-primary)',
                            fontSize: '0.9rem'
                          }}
                        >
                          {dayObj.label}
                        </div>
                      ))}
                    </div>

                    {/* Grid Body */}
                    <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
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
                        {[
                          { day: 1, label: 'Mon' },
                          { day: 2, label: 'Tue' },
                          { day: 3, label: 'Wed' },
                          { day: 4, label: 'Thu' },
                          { day: 5, label: 'Fri' },
                          { day: 6, label: 'Sat' },
                          { day: 0, label: 'Sun' }
                        ].map((dayObj, colIdx) => (
                          <div 
                            key={colIdx} 
                            style={{ 
                              display: 'flex', 
                              flexDirection: 'column', 
                              borderRight: colIdx < 6 ? '1px solid var(--border-light)' : 'none' 
                            }}
                          >
                            {timeGridSlots.map((slot, rowIdx) => {
                              const isBlocked = weeklySchedule.some(w => w.dayOfWeek === dayObj.day && w.startTime === slot.start);
                              
                              if (isBlocked) {
                                return (
                                  <div
                                    key={rowIdx}
                                    onClick={() => handleToggleWeeklyScheduleSlot(dayObj.day, slot)}
                                    style={{
                                      height: '75px',
                                      borderBottom: '1px solid var(--border-light)',
                                      background: 'rgba(239, 68, 68, 0.06)',
                                      color: '#EF4444',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontSize: '0.78rem',
                                      fontWeight: '800',
                                      cursor: 'pointer',
                                      transition: 'all 0.15s ease'
                                    }}
                                  >
                                    <span style={{ fontSize: '0.78rem', color: '#EF4444', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Blocked</span>
                                  </div>
                                );
                              }

                              return (
                                <div
                                  key={rowIdx}
                                  onClick={() => handleToggleWeeklyScheduleSlot(dayObj.day, slot)}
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
                                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.06)'; e.currentTarget.style.color = '#EF4444'; }}
                                  onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(16, 185, 129, 0.06)'; e.currentTarget.style.color = '#059669'; }}
                                >
                                  {formatTimeStr(slot.start)}
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Save Repeating Schedule Footer Panel */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '25px', padding: '20px 30px', background: '#F8FAFC', border: '1px solid var(--border-light)', borderRadius: '16px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)' }}>Set Repeating Weekly Schedule</h3>
                      <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Click on any 30-minute slot to block it every week. Leave unblocked slots as available.</p>
                    </div>
                    <button 
                      className="btn btn-primary" 
                      onClick={handleSaveWeeklySchedule}
                      disabled={loadingSchedule}
                      style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}
                    >
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                      <span>{loadingSchedule ? 'Saving...' : 'Save Repeating Schedule'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: THERAPIST - PATIENT DIRECTORY & DRAWER (split-screen) */}
          {currentView === 'patients' && (() => {
            // Filter real database patients based on search and status dropdown
            const filteredPatients = patients.filter(p => {
              const query = searchQuery.toLowerCase();
              const matchesSearch = 
                (p.name || '').toLowerCase().includes(query) ||
                (p.patientId || '').toLowerCase().includes(query) ||
                (p.email || '').toLowerCase().includes(query) ||
                (p.phone || '').includes(query);
              const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
              return matchesSearch && matchesStatus;
            });

            const displaySelectedPatient = selectedPatient || filteredPatients[0] || null;

            // Compute patient metrics from actual appointments list
            let patientAppointments = [];
            let completedAppts = [];
            let upcomingAppts = [];
            let firstVisitDate = 'N/A';
            let lastVisitDate = 'N/A';
            let nextVisitDate = 'N/A';
            let totalSessions = 0;
            let recentSessionsList = [];

            if (displaySelectedPatient) {
              const patientIdStr = displaySelectedPatient._id ? displaySelectedPatient._id.toString() : '';
              patientAppointments = appointments.filter(a => {
                const aPatientId = a.patient?._id || a.patient?.id || a.patient;
                return aPatientId && aPatientId.toString() === patientIdStr;
              });

              completedAppts = patientAppointments.filter(a => a.status === 'Completed' || a.status === 'COMPLETED');
              upcomingAppts = patientAppointments.filter(a => 
                ['Scheduled', 'Confirmed', 'Checked In'].includes(a.status) && 
                new Date(a.date) >= new Date().setHours(0,0,0,0)
              );

              // Sort appointments
              const sortedAppts = [...patientAppointments].sort((a, b) => new Date(a.date) - new Date(b.date));
              
              if (sortedAppts.length > 0) {
                firstVisitDate = new Date(sortedAppts[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              }

              if (completedAppts.length > 0) {
                const sortedCompleted = [...completedAppts].sort((a, b) => new Date(b.date) - new Date(a.date));
                lastVisitDate = new Date(sortedCompleted[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              }

              totalSessions = completedAppts.length;

              if (upcomingAppts.length > 0) {
                const sortedUpcoming = [...upcomingAppts].sort((a, b) => new Date(a.date) - new Date(b.date));
                nextVisitDate = new Date(sortedUpcoming[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              }

              // Recent sessions list (completed sessions, newest first)
              const sortedCompletedForList = [...completedAppts].sort((a, b) => new Date(b.date) - new Date(a.date));
              recentSessionsList = sortedCompletedForList.map((a, idx) => {
                return {
                  date: new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                  title: `Session #${completedAppts.length - idx}`,
                  description: a.notes || a.treatmentPlan?.diagnosis || 'Physiotherapy consultation notes recorded.',
                  status: a.status
                };
              });
            }

            // Helper to compute age from DOB
            const getAge = (dobString) => {
              if (!dobString) return '34';
              const birth = new Date(dobString);
              if (isNaN(birth.getTime())) return '34';
              const diff = Date.now() - birth.getTime();
              return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
            };

            // Compute actual statistics counts
            const now = new Date();
            const totalPatientsCount = patients.length;
            const activePatientsCount = patients.filter(p => p.status === 'Active' || p.status === 'ACTIVE').length;
            const newPatientsThisMonthCount = patients.filter(p => {
              if (!p.createdAt) return false;
              const d = new Date(p.createdAt);
              return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
            }).length;

            return (
              <div style={{ display: 'grid', gridTemplateColumns: displaySelectedPatient ? '3fr 2fr' : '1fr', gap: '30px', alignItems: 'flex-start', width: '100%' }}>
                {/* Left Column: Patients List, Stats & Filters */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {/* Header & Controls */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-primary)' }}>Patients</h2>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>View and manage your patients.</p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    {/* Search Bar */}
                    <div style={{ position: 'relative', width: '280px' }}>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search patients..." 
                        style={{ paddingLeft: '38px', borderRadius: '8px' }}
                      />
                      <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>🔍</span>
                    </div>

                    {/* Filter Dropdown */}
                    <select 
                      className="form-select"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      style={{ width: '120px', borderRadius: '8px', padding: '8px 12px' }}
                    >
                      <option value="All">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>

                    {/* Add Patient Button */}
                    <button 
                      className="btn btn-primary"
                      onClick={() => setCurrentView('add-patient')}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', fontWeight: '600', borderRadius: '8px', background: '#008b8b' }}
                    >
                      <span>➕</span> Add Patient
                    </button>
                  </div>
                </div>

                {/* Statistics Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '12px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#10B981', fontSize: '1.4rem' }}>👥</div>
                    <div>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Patients</span>
                      <h3 style={{ margin: '4px 0 0 0', fontSize: '1.6rem', fontWeight: '700' }}>{totalPatientsCount}</h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered in clinic</span>
                    </div>
                  </div>
                  <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '12px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#3B82F6', fontSize: '1.4rem' }}>👤</div>
                    <div>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Active Patients</span>
                      <h3 style={{ margin: '4px 0 0 0', fontSize: '1.6rem', fontWeight: '700' }}>{activePatientsCount}</h3>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Currently in treatment</span>
                    </div>
                  </div>
                  <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '18px', borderRadius: '12px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#8B5CF6', fontSize: '1.4rem' }}>📋</div>
                    <div>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>New This Month</span>
                      <h3 style={{ margin: '4px 0 0 0', fontSize: '1.6rem', fontWeight: '700' }}>{newPatientsThisMonthCount}</h3>
                      <span style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: '600' }}>Joined this month</span>
                    </div>
                  </div>
                </div>

                    {/* Patients Table */}
                    <div className="glass-panel" style={{ padding: '30px', borderRadius: '16px' }}>
                    <div className="table-container">
                      <table className="custom-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left' }}>
                            <th style={{ padding: '12px 16px' }}>Patient</th>
                            <th style={{ padding: '12px 16px' }}>Age / Gender</th>
                            <th style={{ padding: '12px 16px' }}>Condition</th>
                            <th style={{ padding: '12px 16px' }}>Last Visit</th>
                            <th style={{ padding: '12px 16px' }}>Status</th>
                            <th style={{ padding: '12px 16px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredPatients.map(p => {
                            const pIdStr = p._id ? p._id.toString() : '';
                            const pAppts = appointments.filter(a => {
                              const aPatientId = a.patient?._id || a.patient?.id || a.patient;
                              return aPatientId && aPatientId.toString() === pIdStr;
                            });
                            const pCompleted = pAppts.filter(a => a.status === 'Completed' || a.status === 'COMPLETED');
                            const sortedCompleted = [...pCompleted].sort((a, b) => new Date(b.date) - new Date(a.date));
                            const lastVisitStr = sortedCompleted.length > 0 
                              ? new Date(sortedCompleted[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                              : 'N/A';

                            return (
                              <tr 
                                key={p._id} 
                                onClick={() => setSelectedPatient(p)}
                                style={{ 
                                  cursor: 'pointer', 
                                  borderBottom: '1px solid rgba(255,255,255,0.02)', 
                                  background: displaySelectedPatient?._id === p._id ? 'rgba(0, 139, 139, 0.05)' : 'transparent',
                                  transition: 'background 0.2s'
                                }}
                              >
                                <td style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(0, 139, 139, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', color: '#008b8b', overflow: 'hidden' }}>
                                    {p.profileImage ? (
                                      <img src={p.profileImage} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                      p.name ? p.name.split(' ').map(n => n[0]).join('') : 'P'
                                    )}
                                  </div>
                                  <div>
                                    <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{p.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{p.patientId || 'P-XXXX'}</div>
                                  </div>
                                </td>
                                <td style={{ padding: '16px' }}>
                                  {getAge(p.dob)} / {p.gender || 'N/A'}
                                </td>
                                <td style={{ padding: '16px', fontWeight: '500' }}>
                                  {p.injuryNotes || 'General Care'}
                                </td>
                                <td style={{ padding: '16px' }}>
                                  {lastVisitStr}
                                </td>
                                <td style={{ padding: '16px' }}>
                                  <span className={`badge ${p.status === 'Active' || p.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`} style={{ 
                                    background: p.status === 'Active' || p.status === 'ACTIVE' ? 'rgba(16,185,129,0.1)' : 'rgba(156,163,175,0.1)',
                                    color: p.status === 'Active' || p.status === 'ACTIVE' ? '#10B981' : '#9CA3AF',
                                    padding: '4px 8px',
                                    borderRadius: '6px',
                                    fontSize: '0.75rem',
                                    fontWeight: '600'
                                  }}>
                                    {p.status || 'Active'}
                                  </span>
                                </td>
                                <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                                  <span>⋮</span>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredPatients.length === 0 && (
                            <tr>
                              <td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                No patient profiles registered. Click "+ Add Patient" to start onboarding.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', borderTop: '1px solid var(--border-light)', paddingTop: '15px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Showing 1 to {filteredPatients.length} of {filteredPatients.length} patients
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.85rem' }}>&lt;</button>
                        <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.85rem', background: '#008b8b' }}>1</button>
                        <button className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.85rem' }}>&gt;</button>
                      </div>
                    </div>
                  </div>
                </div> {/* End Left Column wrapper */}

                  {/* Right Side: Selected Patient Drawer */}
                  {displaySelectedPatient && (
                    <div className="glass-panel" style={{ padding: '30px', borderRadius: '16px', borderLeft: '1px solid var(--border-light)', position: 'relative' }}>
                      {/* Close Drawer Button */}
                      <button 
                        onClick={() => setSelectedPatient(null)} 
                        style={{ position: 'absolute', right: '20px', top: '20px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem' }}
                      >
                        ✕
                      </button>

                      {/* Profile Header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(0, 139, 139, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', color: '#008b8b', fontSize: '1.4rem', overflow: 'hidden' }}>
                          {displaySelectedPatient.profileImage ? (
                            <img src={displaySelectedPatient.profileImage} alt={displaySelectedPatient.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            displaySelectedPatient.name ? displaySelectedPatient.name.split(' ').map(n => n[0]).join('') : 'P'
                          )}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>{displaySelectedPatient.name}</h3>
                            <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '600' }}>
                              {displaySelectedPatient.status || 'Active'}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {getAge(displaySelectedPatient.dob)} years, {displaySelectedPatient.gender || 'Female'} • {displaySelectedPatient.patientId || 'P-0001'}
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            📞 {displaySelectedPatient.phone || '(555) 123-4567'} &nbsp; ✉️ {displaySelectedPatient.email}
                          </div>
                        </div>
                      </div>

                      {/* Small Quick Metric Grid - Horizontal row of 4 columns */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '25px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px 8px', textAlign: 'center' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>First Visit</span>
                          <div style={{ fontWeight: '700', fontSize: '0.85rem', marginTop: '4px' }}>{firstVisitDate}</div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px 8px', textAlign: 'center' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Last Visit</span>
                          <div style={{ fontWeight: '700', fontSize: '0.85rem', marginTop: '4px' }}>{lastVisitDate}</div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px 8px', textAlign: 'center' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Sessions</span>
                          <div style={{ fontWeight: '700', fontSize: '0.85rem', marginTop: '4px' }}>{totalSessions}</div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '10px 8px', textAlign: 'center' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Next Visit</span>
                          <div style={{ fontWeight: '700', fontSize: '0.85rem', marginTop: '4px', color: '#008b8b' }}>{nextVisitDate}</div>
                        </div>
                      </div>

                      {/* Tabs Bar inside Drawer */}
                      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)', gap: '15px', marginBottom: '20px', overflowX: 'auto' }}>
                        {['Overview', 'Appointments', 'Treatments', 'Documents', 'Notes'].map(tab => (
                          <span 
                            key={tab}
                            onClick={() => setDrawerTab(tab)}
                            style={{ 
                              cursor: 'pointer', 
                              paddingBottom: '8px', 
                              fontWeight: '600', 
                              fontSize: '0.85rem',
                              color: drawerTab === tab ? '#008b8b' : 'var(--text-secondary)',
                              borderBottom: drawerTab === tab ? '2px solid #008b8b' : '2px solid transparent',
                              transition: 'all 0.2s'
                            }}
                          >
                            {tab}
                          </span>
                        ))}
                      </div>

                      {/* Tab Content Area */}
                      {drawerTab === 'Overview' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Current Condition Card */}
                          <div style={{ border: '1px solid var(--border-light)', borderRadius: '12px', padding: '16px', background: 'rgba(255,255,255,0.01)' }}>
                            <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Current Condition</h4>
                            <div style={{ fontSize: '1rem', fontWeight: '700', marginTop: '6px', color: 'var(--text-primary)' }}>
                              {displaySelectedPatient.treatmentPlan?.condition || displaySelectedPatient.injuryNotes || 'General Consultation'}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                              Onboarded on {new Date(displaySelectedPatient.createdAt).toLocaleDateString()}
                            </div>
                          </div>

                          {/* Treatment Plan Card */}
                          {displaySelectedPatient.treatmentPlan && displaySelectedPatient.treatmentPlan.status !== 'None' && displaySelectedPatient.treatmentPlan.condition && (
                            <div style={{ border: '1px solid var(--border-light)', borderRadius: '12px', padding: '16px', background: 'rgba(255,255,255,0.01)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Treatment Plan</h4>
                                <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '600' }}>
                                  {displaySelectedPatient.treatmentPlan?.status || 'Active'}
                                </span>
                              </div>
                              <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>
                                {displaySelectedPatient.treatmentPlan?.condition || displaySelectedPatient.injuryNotes || 'General Care Recovery'}
                              </div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                Frequency: {displaySelectedPatient.treatmentPlan?.frequency || 'Twice a week'} • Duration: {displaySelectedPatient.treatmentPlan?.duration || '6 weeks'}
                              </div>
                              
                              {/* Progress bar */}
                              <div style={{ marginTop: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600', marginBottom: '4px' }}>
                                  <span>Plan Progress</span>
                                  <span>{totalSessions} / {displaySelectedPatient.treatmentPlan?.plannedSessions || 12} sessions ({displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0}%)</span>
                                </div>
                                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                                  <div style={{ 
                                    width: `${Math.min(100, displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0)}%`, 
                                    height: '100%', 
                                    background: '#008b8b', 
                                    borderRadius: '3px' 
                                  }} />
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Recent Sessions list */}
                          <div>
                            <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Recent Sessions</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '230px', overflowY: 'auto', paddingRight: '4px' }}>
                              {recentSessionsList.map((rs, rIdx) => (
                                <div key={rIdx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px' }}>
                                  <div>
                                    <div style={{ fontSize: '0.85rem', fontWeight: '700' }}>{rs.date} ({rs.title})</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{rs.description}</div>
                                  </div>
                                  <span style={{ color: '#10B981', fontSize: '0.75rem', fontWeight: '600' }}>Completed</span>
                                </div>
                              ))}
                              {recentSessionsList.length === 0 && (
                                <div style={{ padding: '12px', border: '1px dashed var(--border-light)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                                  No completed sessions found for this patient.
                                </div>
                              )}
                            </div>
                            <div 
                              onClick={() => handleViewPatientDetails(displaySelectedPatient)}
                              style={{ color: '#008b8b', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '12px' }}
                            >
                              <span>View all sessions ➔</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {drawerTab === 'Appointments' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Upcoming Appointments */}
                          <div>
                            <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                              Upcoming Appointments
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '230px', overflowY: 'auto', paddingRight: '4px' }}>
                              {(() => {
                                const upcomingAppts = patientAppointments.filter(a => 
                                  ['Scheduled', 'Confirmed', 'Checked In'].includes(a.status)
                                ).sort((a, b) => new Date(a.date) - new Date(b.date));
                                
                                if (upcomingAppts.length === 0) {
                                  return (
                                    <div style={{ padding: '12px', border: '1px dashed var(--border-light)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                                      No upcoming appointments scheduled.
                                    </div>
                                  );
                                }
                                
                                return upcomingAppts.map((a, idx) => (
                                  <div key={idx} style={{ padding: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                      <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                        {new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                                      </div>
                                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                        ⏰ {a.startTime} - {a.endTime} &nbsp;•&nbsp; ⚕️ {a.therapist?.name || 'Therapist'}
                                      </div>
                                    </div>
                                    <span style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>
                                      {a.status}
                                    </span>
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>

                          {/* Visit History */}
                          <div>
                            <h4 style={{ margin: '15px 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                              Visit History (Past Sessions)
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '230px', overflowY: 'auto', paddingRight: '4px' }}>
                              {(() => {
                                if (loadingVisits) {
                                  return <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading visit history...</div>;
                                }
                                
                                if (patientPastVisits.length === 0) {
                                  return (
                                    <div style={{ padding: '12px', border: '1px dashed var(--border-light)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                                      No past visits recorded.
                                    </div>
                                  );
                                }
                                
                                return patientPastVisits.map((v, idx) => (
                                  <div 
                                    key={idx} 
                                    onClick={() => setViewingPastVisit(v)}
                                    style={{ 
                                      padding: '14px', 
                                      background: 'rgba(255,255,255,0.02)', 
                                      border: '1px solid var(--border-light)', 
                                      borderRadius: '8px', 
                                      display: 'flex', 
                                      justifyContent: 'space-between', 
                                      alignItems: 'center',
                                      cursor: 'pointer',
                                      transition: 'all 0.2s'
                                    }}
                                    className="visit-history-card-item"
                                  >
                                    <div>
                                      <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                        {new Date(v.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                      </div>
                                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                        ⚕️ {v.therapist?.name || 'Dr. James Carter'}
                                      </div>
                                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', fontStyle: 'italic' }}>
                                        {v.treatmentPlanId?.diagnosis || v.treatmentProvided || 'Physiotherapy Consultation'}
                                      </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700' }}>
                                        ✓ Completed
                                      </span>
                                      <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>➔</span>
                                    </div>
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>
                        </div>
                      )}

                      {drawerTab === 'Treatments' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Active Treatment Plan / Edit Form */}
                          {(!displaySelectedPatient.treatmentPlan || displaySelectedPatient.treatmentPlan.status === 'None' || !displaySelectedPatient.treatmentPlan.condition) && !isEditingDrawerPlan ? (
                            <div style={{ border: '1px dashed var(--border-light)', borderRadius: '12px', padding: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', background: 'rgba(255,255,255,0.01)' }}>
                              <span style={{ fontSize: '2.5rem' }}>📋</span>
                              <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>No Active Treatment Plan</h4>
                              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '280px', lineHeight: '1.4' }}>
                                This patient does not currently have an active rehabilitation program. Click below to initialize a new treatment plan.
                              </p>
                              <button 
                                className="btn btn-primary" 
                                onClick={() => {
                                  setEditPlanCondition('General Care Recovery');
                                  setEditPlanFrequency('2-3x / week');
                                  setEditPlanDuration('12 weeks');
                                  setEditPlanPlannedSessions(12);
                                  setEditPlanStatus('Active');
                                  setEditPlanGoals('Restore normal mobility and reduce muscle stiffness.');
                                  setEditPlanApproach('Therapy, Core Strengthening, Stretching');
                                  setIsEditingDrawerPlan(true);
                                }}
                                style={{ background: '#008b8b', border: 'none', padding: '10px 20px', borderRadius: '8px', fontWeight: '600', fontSize: '0.85rem', color: '#FFF', marginTop: '5px', cursor: 'pointer' }}
                              >
                                ➕ Create Treatment Plan
                              </button>
                            </div>
                          ) : isEditingDrawerPlan ? (
                            <div style={{ border: '1px solid var(--border-light)', borderRadius: '12px', padding: '18px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                                Edit Treatment Plan
                              </h4>
                              
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Condition / Diagnosis</label>
                                <input 
                                  type="text" 
                                  value={editPlanCondition} 
                                  onChange={(e) => setEditPlanCondition(e.target.value)} 
                                  style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} 
                                />
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Frequency</label>
                                  <input 
                                    type="text" 
                                    value={editPlanFrequency} 
                                    onChange={(e) => setEditPlanFrequency(e.target.value)} 
                                    style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} 
                                  />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Duration</label>
                                  <input 
                                    type="text" 
                                    value={editPlanDuration} 
                                    onChange={(e) => setEditPlanDuration(e.target.value)} 
                                    style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} 
                                  />
                                </div>
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Planned Sessions</label>
                                  <input 
                                    type="number" 
                                    value={editPlanPlannedSessions} 
                                    onChange={(e) => setEditPlanPlannedSessions(Number(e.target.value))} 
                                    style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }} 
                                  />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Plan Status</label>
                                  <select 
                                    value={editPlanStatus} 
                                    onChange={(e) => setEditPlanStatus(e.target.value)} 
                                    style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', outline: 'none' }}
                                  >
                                    <option value="Active" style={{ background: '#1E293B' }}>Active</option>
                                    <option value="Completed" style={{ background: '#1E293B' }}>Completed</option>
                                    <option value="None" style={{ background: '#1E293B' }}>None / Discharged</option>
                                  </select>
                                </div>
                              </div>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Goals (comma-separated)</label>
                                <textarea 
                                  value={editPlanGoals} 
                                  onChange={(e) => setEditPlanGoals(e.target.value)} 
                                  style={{ minHeight: '60px', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', resize: 'vertical', outline: 'none' }} 
                                />
                              </div>

                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600' }}>Approach / Interventions (comma-separated)</label>
                                <textarea 
                                  value={editPlanApproach} 
                                  onChange={(e) => setEditPlanApproach(e.target.value)} 
                                  style={{ minHeight: '60px', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem', resize: 'vertical', outline: 'none' }} 
                                />
                              </div>

                              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button className="btn btn-outline" onClick={() => setIsEditingDrawerPlan(false)} style={{ flex: 1, padding: '8px', fontSize: '0.8rem' }}>
                                  Cancel
                                </button>
                                <button className="btn btn-primary" onClick={saveEditedDrawerPlan} style={{ flex: 1, padding: '8px', background: '#008b8b', border: 'none', color: '#FFF', fontWeight: '700', fontSize: '0.8rem' }}>
                                  Save Changes
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div style={{ border: '1px solid var(--border-light)', borderRadius: '12px', padding: '18px', background: 'rgba(255,255,255,0.01)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                                  Active Plan
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <span onClick={startEditingDrawerPlan} style={{ color: '#008b8b', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    ✏️ Edit Plan
                                  </span>
                                  <span style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>
                                    {displaySelectedPatient.treatmentPlan?.status || 'Active'}
                                  </span>
                                </div>
                              </div>

                              <div style={{ fontWeight: '800', fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                                {displaySelectedPatient.treatmentPlan?.condition || 'General Care Recovery'}
                              </div>

                              {/* Plan Info Grid */}
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '14px', fontSize: '0.8rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '14px' }}>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Start Date:</span>{' '}
                                  <strong style={{ color: 'var(--text-primary)', marginLeft: '2px' }}>
                                    {displaySelectedPatient.treatmentPlan?.startDate ? new Date(displaySelectedPatient.treatmentPlan.startDate).toLocaleDateString() : 'N/A'}
                                  </strong>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Duration:</span>{' '}
                                  <strong style={{ color: 'var(--text-primary)', marginLeft: '2px' }}>
                                    {displaySelectedPatient.treatmentPlan?.duration || '12 weeks'}
                                  </strong>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Frequency:</span>{' '}
                                  <strong style={{ color: 'var(--text-primary)', marginLeft: '2px' }}>
                                    {displaySelectedPatient.treatmentPlan?.frequency || '2-3x / week'}
                                  </strong>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--text-muted)' }}>Planned:</span>{' '}
                                  <strong style={{ color: 'var(--text-primary)', marginLeft: '2px' }}>
                                    {displaySelectedPatient.treatmentPlan?.plannedSessions || 12} Sessions
                                  </strong>
                                </div>
                              </div>

                              {/* Plan Progress */}
                              <div style={{ marginTop: '14px', borderBottom: '1px solid var(--border-light)', paddingBottom: '14px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '600', marginBottom: '6px' }}>
                                  <span style={{ color: 'var(--text-secondary)' }}>Treatment Progress</span>
                                  <span style={{ color: 'var(--text-primary)' }}>
                                    {totalSessions} / {displaySelectedPatient.treatmentPlan?.plannedSessions || 12} Completed ({displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0}%)
                                  </span>
                                </div>
                                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ 
                                    width: `${Math.min(100, displaySelectedPatient.treatmentPlan?.plannedSessions ? Math.round((totalSessions / displaySelectedPatient.treatmentPlan.plannedSessions) * 100) : 0)}%`, 
                                    height: '100%', 
                                    background: '#008b8b', 
                                    borderRadius: '4px' 
                                  }} />
                                </div>
                              </div>

                              {/* Plan Goals */}
                              <div style={{ marginTop: '14px', borderBottom: '1px solid var(--border-light)', paddingBottom: '14px' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Plan Goals</span>
                                <ul style={{ margin: '6px 0 0 0', paddingLeft: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  {displaySelectedPatient.treatmentPlan?.goals ? (
                                    displaySelectedPatient.treatmentPlan.goals.split(',').map((g, gIdx) => (
                                      <li key={gIdx}>{g.trim()}</li>
                                    ))
                                  ) : (
                                    <li>Restore normal mobility and reduce muscle stiffness.</li>
                                  )}
                                </ul>
                              </div>

                              {/* Plan Approach */}
                              <div style={{ marginTop: '14px' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Clinical Approach</span>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                                  {displaySelectedPatient.treatmentPlan?.approach ? (
                                    displaySelectedPatient.treatmentPlan.approach.split(',').map((a, aIdx) => (
                                      <span key={aIdx} style={{ background: 'rgba(0,139,139,0.08)', color: '#008b8b', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>
                                        {a.trim()}
                                      </span>
                                    ))
                                  ) : (
                                    <>
                                      <span style={{ background: 'rgba(0,139,139,0.08)', color: '#008b8b', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>Manual Therapy</span>
                                      <span style={{ background: 'rgba(0,139,139,0.08)', color: '#008b8b', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>Home Exercise Routine</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Treatment History */}
                          <div>
                            <h4 style={{ margin: '20px 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                              Treatment History
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '230px', overflowY: 'auto', paddingRight: '4px' }}>
                              {(() => {
                                const visitsList = patientPastVisits || [];
                                if (visitsList.length === 0) {
                                  return (
                                    <div style={{ padding: '14px', border: '1px dashed var(--border-light)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', background: 'rgba(255,255,255,0.01)' }}>
                                      No past treatments recorded.
                                    </div>
                                  );
                                }
                                
                                // Sort by date descending
                                const sortedVisits = [...visitsList].sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));
                                
                                return sortedVisits.map((v, idx) => {
                                  const dateStr = new Date(v.date || v.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                  return (
                                    <div key={v._id || idx} style={{ padding: '14px', border: '1px solid var(--border-light)', borderRadius: '8px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <strong style={{ fontSize: '0.85rem', color: '#008b8b' }}>{dateStr}</strong>
                                        <span style={{ background: 'rgba(16,185,129,0.08)', color: '#10B981', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700' }}>
                                          Completed
                                        </span>
                                      </div>
                                      <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: '600', marginRight: '4px' }}>Treatment Provided:</span>
                                        {v.treatmentProvided || 'Consultation and assessment'}
                                      </div>
                                    </div>
                                  );
                                });
                              })()}
                            </div>
                          </div>
                        </div>
                      )}

                      {drawerTab === 'Documents' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          {/* Upload Document Panel */}
                          <div style={{ border: '1px dashed var(--border-light)', borderRadius: '12px', padding: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                              Upload New Document
                            </span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              <input 
                                type="text"
                                placeholder="Document Title (e.g. MRI Report, Prescription)"
                                value={drawerDocTitle}
                                onChange={(e) => setDrawerDocTitle(e.target.value)}
                                style={{
                                  padding: '8px 12px',
                                  borderRadius: '6px',
                                  border: '1px solid var(--border-light)',
                                  backgroundColor: 'rgba(255,255,255,0.02)',
                                  color: 'var(--text-primary)',
                                  fontSize: '0.85rem',
                                  outline: 'none'
                                }}
                              />
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input 
                                  type="file"
                                  id="drawer-doc-file-input"
                                  onChange={(e) => setDrawerDocFile(e.target.files[0])}
                                  style={{
                                    fontSize: '0.8rem',
                                    color: 'var(--text-secondary)',
                                    flex: 1
                                  }}
                                />
                                <button
                                  type="button"
                                  disabled={isUploadingDrawerDoc}
                                  onClick={() => handleUploadDrawerDocument(displaySelectedPatient._id)}
                                  className="btn btn-primary"
                                  style={{
                                    padding: '8px 16px',
                                    borderRadius: '6px',
                                    background: '#008b8b',
                                    fontSize: '0.8rem',
                                    fontWeight: '700',
                                    border: 'none',
                                    cursor: 'pointer',
                                    opacity: isUploadingDrawerDoc ? 0.7 : 1
                                  }}
                                >
                                  {isUploadingDrawerDoc ? 'Uploading...' : 'Add Document'}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Documents List */}
                          <div>
                            <h4 style={{ margin: '10px 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                              Patient File Documents
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '230px', overflowY: 'auto', paddingRight: '4px' }}>
                              {(() => {
                                const docs = displaySelectedPatient.medicalDocuments || [];
                                if (docs.length === 0) {
                                  return (
                                    <div style={{ padding: '16px', border: '1px dashed var(--border-light)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                                      No documents uploaded for this patient.
                                    </div>
                                  );
                                }

                                return docs.map((doc, idx) => {
                                  const isPatientUploaded = doc.url && doc.url.startsWith('data:');
                                  const uploadedByLabel = isPatientUploaded ? 'Patient' : (doc.uploadedBy || 'Clinic');
                                  return (
                                    <div key={idx} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                                          {doc.title}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                          📅 {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : 'N/A'} &nbsp;•&nbsp; 👤 By {uploadedByLabel}
                                        </div>
                                      </div>
                                      <span 
                                        onClick={() => handleViewDocument(doc)} 
                                        style={{ 
                                          color: '#008b8b', 
                                          fontSize: '0.85rem', 
                                          fontWeight: '700', 
                                          textDecoration: 'none',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '4px',
                                          cursor: 'pointer'
                                        }}
                                      >
                                        View ↗
                                      </span>
                                    </div>
                                  );
                                });
                              })()}
                            </div>
                          </div>
                        </div>
                      )}

                      {drawerTab === 'Notes' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                          <h4 style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '800' }}>
                            Clinical Session Notes
                          </h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
                            {(() => {
                              if (loadingVisits) {
                                return <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading notes...</div>;
                              }

                              const notesVisits = patientPastVisits.filter(v => 
                                v.clinicalAssessment || v.treatmentProvided || v.description || v.finalNotes
                              );

                              if (notesVisits.length === 0) {
                                return (
                                  <div style={{ padding: '16px', border: '1px dashed var(--border-light)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
                                    No clinical notes recorded for this patient.
                                  </div>
                                );
                              }

                              return notesVisits.map((v, idx) => (
                                <div key={idx} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
                                    <span style={{ fontWeight: '700', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                      {new Date(v.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                      By {v.therapist?.name || 'Dr. James Carter'}
                                    </span>
                                  </div>
                                  
                                  {v.clinicalAssessment && (
                                    <div style={{ fontSize: '0.85rem' }}>
                                      <span style={{ color: 'var(--text-muted)', fontWeight: '600', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Clinical Findings:</span>
                                      <p style={{ margin: '2px 0 0 0', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{v.clinicalAssessment}</p>
                                    </div>
                                  )}

                                  {v.treatmentProvided && (
                                    <div style={{ fontSize: '0.85rem' }}>
                                      <span style={{ color: 'var(--text-muted)', fontWeight: '600', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Treatment Provided:</span>
                                      <p style={{ margin: '2px 0 0 0', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{v.treatmentProvided}</p>
                                    </div>
                                  )}

                                  {(v.description || v.finalNotes) && (
                                    <div style={{ fontSize: '0.85rem' }}>
                                      <span style={{ color: 'var(--text-muted)', fontWeight: '600', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Recommendations & Notes:</span>
                                      <p style={{ margin: '2px 0 0 0', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{v.description || v.finalNotes}</p>
                                    </div>
                                  )}
                                </div>
                              ));
                            })()}
                          </div>
                        </div>
                      )}

                      {!['Overview', 'Appointments', 'Treatments', 'Documents', 'Notes'].includes(drawerTab) && (
                        <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          Medical records history for {drawerTab} tab is synced with the patient file.
                        </div>
                      )}

                      {/* Footer Actions - Start Session button only */}
                      <div style={{ marginTop: '30px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                        <button 
                          className="btn btn-primary" 
                          onClick={() => {
                            const activeAppt = patientAppointments.find(a => ['Scheduled', 'Confirmed', 'Checked In', 'In Progress'].includes(a.status));
                            if (activeAppt) {
                              setSelectedPatient(displaySelectedPatient);
                              handleStartSession(activeAppt._id);
                            } else {
                              showToast('No active or scheduled appointment found today for this patient. View profile or schedule one first.');
                            }
                          }}
                          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 18px', fontWeight: '700', background: '#008b8b', fontSize: '0.9rem' }}
                        >
                          <span>▶️</span> Start Session
                        </button>
                      </div>
                    </div>
                  )}
                </div>
            );
          })()}

          {/* VIEW: THERAPIST - ADD PATIENT FULL PAGE FORM */}
          {currentView === 'add-patient' && (
            <div style={{ width: '100%', maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '25px' }}>
              {/* Top Navigation & Header Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span 
                    onClick={() => setCurrentView('patients')} 
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', color: '#008b8b', fontWeight: '600', fontSize: '0.9rem', marginBottom: '8px' }}
                  >
                    ← Back to Patients
                  </span>
                  <h2 style={{ margin: 0, fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-primary)' }}>Add Patient</h2>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Enter patient details to create a new patient record.</p>
                </div>
              </div>

              {/* Form Content */}
              <form onSubmit={handleCreatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* SECTION 1: Personal Information */}
                <div className="glass-panel" style={{ padding: '30px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '1.4rem' }}>👥</span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>Personal Information</h3>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>First Name <span style={{ color: '#EF4444' }}>*</span></label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientName.split(' ')[0] || ''} 
                        onChange={(e) => {
                          const parts = newPatientName.split(' ');
                          const lastName = parts.slice(1).join(' ');
                          setNewPatientName(e.target.value + (lastName ? ' ' + lastName : ''));
                        }} 
                        placeholder="Enter first name" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Last Name <span style={{ color: '#EF4444' }}>*</span></label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientName.split(' ').slice(1).join(' ') || ''} 
                        onChange={(e) => {
                          const firstName = newPatientName.split(' ')[0] || '';
                          setNewPatientName(firstName + ' ' + e.target.value);
                        }} 
                        placeholder="Enter last name" 
                        required 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Date of Birth <span style={{ color: '#EF4444' }}>*</span></label>
                      <input 
                        type="date" 
                        className="form-input" 
                        value={newPatientDob} 
                        onChange={(e) => setNewPatientDob(e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Gender <span style={{ color: '#EF4444' }}>*</span></label>
                      <select 
                        className="form-select" 
                        value={newPatientGender} 
                        onChange={(e) => setNewPatientGender(e.target.value)}
                        required
                      >
                        <option value="">Select gender</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Phone Number <span style={{ color: '#EF4444' }}>*</span></label>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <select className="form-select" style={{ width: '90px' }} defaultValue="+1">
                          <option value="+1">🇺🇸 +1</option>
                          <option value="+91">🇮🇳 +91</option>
                          <option value="+44">🇬🇧 +44</option>
                        </select>
                        <input 
                          type="text" 
                          className="form-input" 
                          value={newPatientPhone} 
                          onChange={(e) => setNewPatientPhone(e.target.value)} 
                          placeholder="(555) 123-4567" 
                          required 
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Email Address</label>
                      <input 
                        type="email" 
                        className="form-input" 
                        value={newPatientEmail} 
                        onChange={(e) => setNewPatientEmail(e.target.value)} 
                        placeholder="Enter email address (optional)" 
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Contact Information */}
                <div className="glass-panel" style={{ padding: '30px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '1.4rem' }}>📍</span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>Contact Information</h3>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Address</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientAddress} 
                        onChange={(e) => setNewPatientAddress(e.target.value)} 
                        placeholder="Enter address" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>City</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientCity} 
                        onChange={(e) => setNewPatientCity(e.target.value)} 
                        placeholder="Enter city" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>State / Province</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientStateVal} 
                        onChange={(e) => setNewPatientStateVal(e.target.value)} 
                        placeholder="Enter state or province" 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>ZIP / Postal Code</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientPinCode} 
                        onChange={(e) => setNewPatientPinCode(e.target.value)} 
                        placeholder="Enter ZIP or postal code" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Country</label>
                      <select 
                        className="form-select" 
                        value={newPatientCountry} 
                        onChange={(e) => setNewPatientCountry(e.target.value)}
                      >
                        <option value="United States">United States</option>
                        <option value="Canada">Canada</option>
                        <option value="India">India</option>
                        <option value="United Kingdom">United Kingdom</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Primary Diagnostics/Injury Notes</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientInjuryNotes} 
                        onChange={(e) => setNewPatientInjuryNotes(e.target.value)} 
                        placeholder="Spinal stiffness, cervical compression details..." 
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Emergency Contact (Optional)</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientEmergencyName} 
                        onChange={(e) => setNewPatientEmergencyName(e.target.value)} 
                        placeholder="Enter emergency contact name" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Emergency Contact Phone (Optional)</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientEmergencyPhone} 
                        onChange={(e) => setNewPatientEmergencyPhone(e.target.value)} 
                        placeholder="(555) 123-4567" 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Relationship (Optional)</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={newPatientEmergencyRelationship} 
                        onChange={(e) => setNewPatientEmergencyRelationship(e.target.value)} 
                        placeholder="e.g. Parent, Spouse, Friend" 
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 3: Account / Clinic Information */}
                <div className="glass-panel" style={{ padding: '30px', borderRadius: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '1.4rem' }}>📋</span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)' }}>Account / Clinic Information</h3>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Patient ID</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value="P-00125" 
                        disabled 
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed var(--border-light)' }}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'inline-block' }}>Auto-generated</span>
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Clinic / Branch</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={user.branch ? user.branch.name || "CareStack Physiotherapy Clinic - Boston" : "CareStack Physiotherapy Clinic - Boston"} 
                        disabled 
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed var(--border-light)' }}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'inline-block' }}>Default clinic</span>
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: '600' }}>Patient Status</label>
                      <select 
                        className="form-select" 
                        value={newPatientStatus} 
                        onChange={(e) => setNewPatientStatus(e.target.value)}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Footer Note */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 20px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.15)', borderRadius: '8px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  <span>ℹ️</span> Medical history, conditions, and treatment details will be added during sessions.
                </div>

                {/* Form Actions - Bottom of form */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '10px' }}>
                  <button 
                    type="button"
                    onClick={() => setCurrentView('patients')} 
                    className="btn btn-outline"
                    style={{ padding: '12px 24px', borderRadius: '8px', fontWeight: '600' }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn btn-primary"
                    style={{ padding: '12px 24px', borderRadius: '8px', background: '#008b8b', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', border: 'none', color: '#FFF', cursor: 'pointer' }}
                  >
                    <span>💾</span> Create Patient
                  </button>
                </div>
              </form>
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

          {/* VIEW: THERAPIST - PROFILE */}
          {currentView === 'therapist-profile' && (
            <TherapistProfileView 
              user={user} 
              handleUpdateProfile={handleUpdateProfile} 
              setCurrentView={setCurrentView} 
            />
          )}

    </>
  );
}

// ==========================================
// THERAPIST PROFILE VIEW SUB-COMPONENT
// ==========================================
export function TherapistProfileView({ user, handleUpdateProfile, setCurrentView }) {
  const [name, setName] = React.useState(user?.name || '');
  const [email, setEmail] = React.useState(user?.email || '');
  const [phone, setPhone] = React.useState(user?.phone || '');
  const [domain, setDomain] = React.useState(user?.domain || '');
  const [aboutMe, setAboutMe] = React.useState(user?.aboutMe || '');
  const [qualification, setQualification] = React.useState(user?.qualification || '');
  const [licenseNumber, setLicenseNumber] = React.useState(user?.licenseNumber || '');
  const [experience, setExperience] = React.useState(user?.experience || '8 years');
  const [website, setWebsite] = React.useState(user?.website || '');
  const [profilePic, setProfilePic] = React.useState(user?.profilePic || '');

  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPasswordModal, setShowPasswordModal] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size exceeds 2MB limit.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setProfilePic('');
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      alert('Full Name is required.');
      return;
    }
    if (!email.trim()) {
      alert('Email is required.');
      return;
    }
    setIsSaving(true);
    const result = await handleUpdateProfile({
      name, email, phone, domain, aboutMe,
      qualification, licenseNumber, experience, website, profilePic
    });
    setIsSaving(false);
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    setIsSaving(true);
    const result = await handleUpdateProfile({ password });
    setIsSaving(false);
    if (result.success) {
      setPassword('');
      setConfirmPassword('');
      setShowPasswordModal(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1200px', margin: '0 auto', color: '#0F172A' }}>

      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', margin: 0 }}>Therapist Profile</h2>
          <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '4px 0 0 0' }}>Manage your personal and professional information.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          style={{
            background: '#008b8b',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            padding: '10px 22px',
            fontSize: '0.9rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* 2-Column Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', alignItems: 'start', marginTop: '10px' }}>
        
        {/* Left column - profile forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Card 1: Profile Picture */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px' }}>
            <h4 style={{ margin: '0 0 6px 0', fontSize: '1.05rem', fontWeight: '800' }}>Profile Picture</h4>
            <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '0 0 20px 0' }}>Upload a profile picture that will be visible to patients.</p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              <div style={{ position: 'relative', width: '120px', height: '120px' }}>
                {profilePic ? (
                  <img 
                    src={profilePic} 
                    alt="Profile Avatar" 
                    style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }} 
                  />
                ) : (
                  <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'rgba(0,139,139,0.08)', color: '#008b8b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: '800', border: '2px dashed rgba(0,139,139,0.3)' }}>
                    {name ? name[0] : 'U'}
                  </div>
                )}
                <div style={{ position: 'absolute', bottom: '2px', right: '2px', width: '28px', height: '28px', borderRadius: '50%', background: '#008b8b', border: '2px solid #FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                    <circle cx="12" cy="13" r="4"/>
                  </svg>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <label 
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '8px',
                      padding: '8px 16px',
                      fontSize: '0.85rem',
                      fontWeight: '700',
                      color: '#0F172A',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                    </svg>
                    Upload New Photo
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handlePhotoUpload} 
                      style={{ display: 'none' }} 
                    />
                  </label>
                  {profilePic && (
                    <button 
                      onClick={handleRemovePhoto}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #FCA5A5',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        color: '#EF4444',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                      Remove Photo
                    </button>
                  )}
                </div>
                <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>JPG, PNG or WEBP. Max size 2MB.</span>
              </div>
            </div>
          </div>

          {/* Card 2: Personal Information */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '4px' }}>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', fontWeight: '800' }}>Personal Information</h4>
              <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Update your personal details.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Full Name *</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Email *</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Phone Number *</label>
                <input 
                  type="text" 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Domain / Specialization *</label>
                <input 
                  type="text" 
                  value={domain} 
                  placeholder="Lower Back Pain Specialist"
                  onChange={(e) => setDomain(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', position: 'relative' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>
                  <span>About Me</span>
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 'normal' }}>{aboutMe.length}/200</span>
                </label>
                <textarea 
                  value={aboutMe} 
                  maxLength={200}
                  onChange={(e) => setAboutMe(e.target.value)} 
                  placeholder="Experienced physiotherapist specialized in treating lower back pain..."
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none', height: '65px', resize: 'none' }} 
                />
              </div>
            </div>
          </div>

          {/* Card 3: Professional Information */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '12px', marginBottom: '4px' }}>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '1.05rem', fontWeight: '800' }}>Professional Information</h4>
              <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Update your professional details.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Qualification</label>
                <input 
                  type="text" 
                  value={qualification} 
                  placeholder="Doctor of Physiotherapy (DPT)"
                  onChange={(e) => setQualification(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>License Number</label>
                <input 
                  type="text" 
                  value={licenseNumber} 
                  placeholder="PT-123456"
                  onChange={(e) => setLicenseNumber(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Years of Experience</label>
                <select 
                  value={experience} 
                  onChange={(e) => setExperience(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none', background: '#FFFFFF' }}
                >
                  <option value="1 year">1 year</option>
                  <option value="2 years">2 years</option>
                  <option value="3 years">3 years</option>
                  <option value="4 years">4 years</option>
                  <option value="5 years">5 years</option>
                  <option value="6 years">6 years</option>
                  <option value="7 years">7 years</option>
                  <option value="8 years">8 years</option>
                  <option value="9 years">9 years</option>
                  <option value="10+ years">10+ years</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Clinic / Organization *</label>
                <input 
                  type="text" 
                  value={user?.clinic?.name || 'CareStack Physio Clinic'} 
                  disabled
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#64748B', backgroundColor: '#F8FAFC', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: '700', color: '#475569' }}>Website</label>
                <input 
                  type="text" 
                  value={website} 
                  placeholder="www.carestackclinic.com"
                  onChange={(e) => setWebsite(e.target.value)} 
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', color: '#0F172A', outline: 'none' }} 
                />
              </div>
            </div>
          </div>

          {/* Card 4: Change Password Card */}
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(0,139,139,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#008b8b" strokeWidth="2.5">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', fontWeight: '800' }}>Change Password</h4>
                <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Update your account password.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowPasswordModal(true)}
              style={{
                background: '#FFFFFF',
                border: '1px solid #008b8b',
                color: '#008b8b',
                borderRadius: '8px',
                padding: '8px 18px',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Change Password
            </button>
          </div>

        </div>

        {/* Right column - preview card */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '320px' }}>
          <h4 style={{ margin: '0', fontSize: '1rem', fontWeight: '800' }}>Profile Preview</h4>
          
          <div style={{ background: 'rgba(248, 250, 252, 0.7)', border: '1px solid #F1F5F9', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            {profilePic ? (
              <img 
                src={profilePic} 
                alt="Profile Preview" 
                style={{ width: '96px', height: '96px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #FFFFFF', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '16px' }} 
              />
            ) : (
              <div style={{ width: '96px', height: '96px', borderRadius: '50%', background: 'rgba(0,139,139,0.08)', color: '#008b8b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.2rem', fontWeight: '800', border: '3px solid #FFFFFF', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '16px' }}>
                {name ? name[0] : 'U'}
              </div>
            )}

            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: '0 0 6px 0', color: '#0F172A' }}>
              {name ? (name.startsWith('Dr.') ? name : 'Dr. ' + name) : 'Dr. James Carter'}
            </h3>
            <span style={{ color: '#008b8b', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Physiotherapist
            </span>
            <p style={{ color: '#64748B', fontSize: '0.8rem', margin: '6px 0 0 0', fontStyle: domain ? 'normal' : 'italic' }}>
              {domain || 'Lower Back Pain Specialist'}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '0 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px' }}>
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email || 'james.carter@carestack.com'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px' }}>
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              <span>{phone || '+1 (555) 987-6543'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px' }}>
                <rect x="4" y="2" width="16" height="20" rx="2" ry="2"/>
                <line x1="9" y1="22" x2="9" y2="16"/>
                <line x1="15" y1="22" x2="15" y2="16"/>
                <line x1="9" y1="16" x2="15" y2="16"/>
                <path d="M8 6h8M8 10h8"/>
              </svg>
              <span>{user?.clinic?.name || 'CareStack Physio Clinic'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: '#475569' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '12px' }}>
                <circle cx="12" cy="12" r="10"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{website || 'www.carestackclinic.com'}</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '15px', marginTop: '5px' }}>
            <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block', textAlign: 'center', fontStyle: 'italic' }}>
              This is how your profile appears to patients.
            </span>
          </div>
        </div>

      </div>

      {/* Change Password Dialog Modal */}
      {showPasswordModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#FFFFFF',
            padding: '30px',
            borderRadius: '12px',
            width: '400px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <div>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', fontWeight: '800' }}>Change Password</h3>
              <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>Update your account password.</p>
            </div>
            
            <form onSubmit={handleSavePassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>New Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', outline: 'none' }} 
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>Confirm New Password</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  required
                  style={{ padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '0.85rem', outline: 'none' }} 
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowPasswordModal(false)}
                  style={{
                    flex: 1,
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    color: '#64748B',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  style={{
                    flex: 1,
                    background: '#008b8b',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '10px',
                    fontSize: '0.85rem',
                    fontWeight: '700',
                    color: '#FFFFFF',
                    cursor: 'pointer'
                  }}
                >
                  {isSaving ? 'Updating...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
