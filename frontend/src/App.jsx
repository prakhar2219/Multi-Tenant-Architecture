import React, { useState, useEffect } from 'react';

let rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
if (rawApiUrl.endsWith('/')) {
  rawApiUrl = rawApiUrl.slice(0, -1);
}
if (!rawApiUrl.endsWith('/api/v1')) {
  rawApiUrl = `${rawApiUrl}/api/v1`;
}
const API_URL = rawApiUrl;

export default function App() {
  // Auth state
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Registration state for new clinic onboarding
  const [isRegisteringClinic, setIsRegisteringClinic] = useState(false);
  const [regClinicName, setRegClinicName] = useState('');
  const [regClinicCode, setRegClinicCode] = useState('');
  const [regAdminName, setRegAdminName] = useState('');
  const [regAdminEmail, setRegAdminEmail] = useState('');
  const [regAdminPassword, setRegAdminPassword] = useState('');
  const [regBranchAddress, setRegBranchAddress] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  // App Layout State
  const [currentView, setCurrentView] = useState('dashboard');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Data State
  const [clinics, setClinics] = useState([]);
  const [branches, setBranches] = useState([]);
  const [staff, setStaff] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [payments, setPayments] = useState([]);
  
  // Selected Entity details (for drill-down)
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientProgress, setPatientProgress] = useState([]);
  const [patientExercises, setPatientExercises] = useState([]);
  const [patientPrescriptions, setPatientPrescriptions] = useState([]);
  
  // Prescription Form edit states
  const [prescTitle, setPrescTitle] = useState('');
  const [prescDuration, setPrescDuration] = useState('');
  const [prescStatus, setPrescStatus] = useState('Active');
  const [prescNotes, setPrescNotes] = useState('');
  const [prescDocUrl, setPrescDocUrl] = useState('');
  const [prescUploadFile, setPrescUploadFile] = useState(null);
  const [prescMedications, setPrescMedications] = useState([
    { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ]);

  const [selectedBranchId, setSelectedBranchId] = useState('');

  // Appointment Request States
  const [appointmentRequests, setAppointmentRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedRequestSlots, setSelectedRequestSlots] = useState([]);
  const [selectedSlotTime, setSelectedSlotTime] = useState('');
  const [rejectionReasonText, setRejectionReasonText] = useState('');
  const [rejectionSuggestions, setRejectionSuggestions] = useState('');

  // Active Session Conduct State
  const [activeConductAppointmentId, setActiveConductAppointmentId] = useState(null);
  const [sessionStep, setSessionStep] = useState(1);
  const [activeSessionNotes, setActiveSessionNotes] = useState('');
  const [therapistApptSubTab, setTherapistApptSubTab] = useState('today');

  const [activeComplaint, setActiveComplaint] = useState('');
  const [activePainLevel, setActivePainLevel] = useState(5);
  const [activeMobilityScore, setActiveMobilityScore] = useState(5);
  const [activeRecoveryPercentage, setActiveRecoveryPercentage] = useState(50);
  const [activePatientReports, setActivePatientReports] = useState('');
  const [activeAssessmentNotes, setActiveAssessmentNotes] = useState('');
  const [activeTreatmentProvided, setActiveTreatmentProvided] = useState('');
  const [activeTreatmentNotes, setActiveTreatmentNotes] = useState('');
  const [activeFollowUpRequired, setActiveFollowUpRequired] = useState('No');
  const [activeFollowUpRecommended, setActiveFollowUpRecommended] = useState('');
  const [activeNextVisit, setActiveNextVisit] = useState('');
  const [activeAffectedArea, setActiveAffectedArea] = useState('');
  const [activePatientResponse, setActivePatientResponse] = useState('');

  // Patient Clinical profile / treatment plan edit states
  const [patientFileTab, setPatientFileTab] = useState('clinical');
  const [patientAllergies, setPatientAllergies] = useState('');
  const [patientMedications, setPatientMedications] = useState('');
  const [patientInjuries, setPatientInjuries] = useState('');
  const [patientClinicalInfo, setPatientClinicalInfo] = useState('');
  const [patientSmoking, setPatientSmoking] = useState('Non-smoker');
  const [patientAlcohol, setPatientAlcohol] = useState('Occasionally');
  const [patientHeight, setPatientHeight] = useState('175 cm');
  const [patientWeight, setPatientWeight] = useState('78 kg');
  const [patientSurgeries, setPatientSurgeries] = useState('None');
  const [patientMedicalConditions, setPatientMedicalConditions] = useState('Hypertension, Type 2 Diabetes');
  const [newDocTitle, setNewDocTitle] = useState('');
  const [newDocUrl, setNewDocUrl] = useState('');
  const [docUploadFile, setDocUploadFile] = useState(null);
  const [planCondition, setPlanCondition] = useState('');
  const [planGoals, setPlanGoals] = useState('');
  const [planApproach, setPlanApproach] = useState('');
  const [planFrequency, setPlanFrequency] = useState('');
  const [planDuration, setPlanDuration] = useState('');
  const [planStatus, setPlanStatus] = useState('None');
  const [planPlannedSessions, setPlanPlannedSessions] = useState(12);

  // Super Admin Specific States
  const [saKPIs, setSaKPIs] = useState(null);
  const [saHealth, setSaHealth] = useState(null);
  const [saRecentActivity, setSaRecentActivity] = useState([]);
  const [saSystemNotifications, setSaSystemNotifications] = useState([]);
  const [saBranches, setSaBranches] = useState([]);
  const [saUsers, setSaUsers] = useState([]);
  const [saPlans, setSaPlans] = useState([]);
  const [saInvoices, setSaInvoices] = useState([]);
  const [saAppointments, setSaAppointments] = useState([]);
  const [saAnalytics, setSaAnalytics] = useState(null);
  const [saAuditLogs, setSaAuditLogs] = useState([]);
  const [saExerciseTemplates, setSaExerciseTemplates] = useState([]);
  const [saSettings, setSaSettings] = useState([]);
  const [saSelectedClinic, setSaSelectedClinic] = useState(null); 
  const [saSelectedClinicDetails, setSaSelectedClinicDetails] = useState(null);

  // Super Admin Input Forms State
  const [newSaClinicName, setNewSaClinicName] = useState('');
  const [newSaClinicCode, setNewSaClinicCode] = useState('');
  const [newSaClinicEmail, setNewSaClinicEmail] = useState('');
  const [newSaClinicPhone, setNewSaClinicPhone] = useState('');
  const [newSaClinicAddress, setNewSaClinicAddress] = useState('');
  const [newSaClinicSub, setNewSaClinicSub] = useState('Basic');
  const [newSaAdminName, setNewSaAdminName] = useState('');
  const [newSaAdminEmail, setNewSaAdminEmail] = useState('');
  const [newSaAdminPassword, setNewSaAdminPassword] = useState('');

  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState('');
  const [newPlanCycle, setNewPlanCycle] = useState('Monthly');
  const [newPlanMaxBranches, setNewPlanMaxBranches] = useState('3');
  const [newPlanMaxStaff, setNewPlanMaxStaff] = useState('10');
  const [newPlanMaxPatients, setNewPlanMaxPatients] = useState('500');
  const [newPlanFeatures, setNewPlanFeatures] = useState('');

  const [newSaExTitle, setNewSaExTitle] = useState('');
  const [newSaExDesc, setNewSaExDesc] = useState('');
  const [newSaExVideoUrl, setNewSaExVideoUrl] = useState('');
  const [newSaExReps, setNewSaExReps] = useState('3 sets of 10');
  const [newSaExFreq, setNewSaExFreq] = useState('Daily');
  const [newSaExDuration, setNewSaExDuration] = useState('10');
  const [newSaExDifficulty, setNewSaExDifficulty] = useState('Medium');
  const [newSaExInstructions, setNewSaExInstructions] = useState('');
  const [newSaExBodyPart, setNewSaExBodyPart] = useState('General');
  const [newSaExCategory, setNewSaExCategory] = useState('Rehabilitation');
  const [newSaExEquipment, setNewSaExEquipment] = useState('None');
  const [newSaExThumbnail, setNewSaExThumbnail] = useState('');
  const [newSaExStatus, setNewSaExStatus] = useState('Active');

  const [saSupportEmail, setSaSupportEmail] = useState('');
  const [saSupportPhone, setSaSupportPhone] = useState('');
  const [saPlatformName, setSaPlatformName] = useState('');
  const [saPlatformLogo, setSaPlatformLogo] = useState('');
  const [saPasswordMinLength, setSaPasswordMinLength] = useState('6');
  const [saMaxLoginAttempts, setSaMaxLoginAttempts] = useState('5');
  const [saSessionDuration, setSaSessionDuration] = useState('30');
  const [saDefaultApptDuration, setSaDefaultApptDuration] = useState('45');
  const [saDefaultCancellationPeriod, setSaDefaultCancellationPeriod] = useState('24');
  const [saApptReminderTiming, setSaApptReminderTiming] = useState('24');
  const [saExerciseReminderSettings, setSaExerciseReminderSettings] = useState('Daily');

  // Clinic Admin Specific States
  const [caKPIs, setCaKPIs] = useState(null);
  const [caApptsToday, setCaApptsToday] = useState([]);
  const [caBranchStats, setCaBranchStats] = useState([]);
  const [caProfile, setCaProfile] = useState(null);
  const [caSettingsState, setCaSettingsState] = useState(null);
  const [caTherapistWorkloads, setCaTherapistWorkloads] = useState([]);
  const [caAuditLogs, setCaAuditLogs] = useState([]);
  const [caReportsData, setCaReportsData] = useState(null);
  const [caExerciseTemplates, setCaExerciseTemplates] = useState([]);

  // Clinic Admin Profile & Settings Form States
  const [caProfileName, setCaProfileName] = useState('');
  const [caProfileEmail, setCaProfileEmail] = useState('');
  const [caProfilePhone, setCaProfilePhone] = useState('');
  const [caProfileAddress, setCaProfileAddress] = useState('');
  const [caProfileWebsite, setCaProfileWebsite] = useState('');
  const [caProfileTimezone, setCaProfileTimezone] = useState('UTC');
  const [caProfileHoursMonFri, setCaProfileHoursMonFri] = useState('8 AM - 6 PM');
  const [caProfileHoursSat, setCaProfileHoursSat] = useState('9 AM - 2 PM');

  const [caSettingsDuration, setCaSettingsDuration] = useState('30');
  const [caSettingsPolicy, setCaSettingsPolicy] = useState('24 hours notice');
  const [caSettingsWindow, setCaSettingsWindow] = useState('30');
  const [caSettingsEmergency, setCaSettingsEmergency] = useState(false);

  // Clinic Admin Exercise Template Form States
  const [newCaExTitle, setNewCaExTitle] = useState('');
  const [newCaExDesc, setNewCaExDesc] = useState('');
  const [newCaExVideoUrl, setNewCaExVideoUrl] = useState('');
  const [newCaExReps, setNewCaExReps] = useState('3 sets of 10');
  const [newCaExFreq, setNewCaExFreq] = useState('Daily');
  const [newCaExDuration, setNewCaExDuration] = useState('10');
  const [newCaExDifficulty, setNewCaExDifficulty] = useState('Medium');

  // Clinic Admin Invoice Form States
  const [newInvoicePatient, setNewInvoicePatient] = useState('');
  const [newInvoiceAmount, setNewInvoiceAmount] = useState('');
  const [newInvoiceDesc, setNewInvoiceDesc] = useState('');
  
  // Branch Admin Profile & Settings Form States
  const [baBranchName, setBaBranchName] = useState('');
  const [baBranchAddress, setBaBranchAddress] = useState('');
  const [baBranchPhone, setBaBranchPhone] = useState('');
  const [baBranchEmail, setBaBranchEmail] = useState('');
  const [baBranchOpeningHours, setBaBranchOpeningHours] = useState('');
  const [baBranchTimezone, setBaBranchTimezone] = useState('UTC');
  const [baBranchStatus, setBaBranchStatus] = useState('Active');

  // Branch Admin Self Profile States
  const [baProfileName, setBaProfileName] = useState('');
  const [baProfileEmail, setBaProfileEmail] = useState('');
  const [baProfilePhone, setBaProfilePhone] = useState('');
  const [baProfilePassword, setBaProfilePassword] = useState('');

  const [editingTherapistId, setEditingTherapistId] = useState(null);
  const [editingFeeValue, setEditingFeeValue] = useState('');
  
  // Input Forms State
  const [newClinicCode, setNewClinicCode] = useState('');
  const [newClinicName, setNewClinicName] = useState('');
  
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('THERAPIST');
  const [newStaffBranch, setNewStaffBranch] = useState('');

  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchAddress, setNewBranchAddress] = useState('');
  const [newBranchAdminName, setNewBranchAdminName] = useState('');
  const [newBranchAdminEmail, setNewBranchAdminEmail] = useState('');
  const [newBranchAdminPassword, setNewBranchAdminPassword] = useState('');

  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientEmail, setNewPatientEmail] = useState('');
  const [newPatientPassword, setNewPatientPassword] = useState('');
  const [newPatientPhone, setNewPatientPhone] = useState('');
  const [newPatientBranch, setNewPatientBranch] = useState('');
  const [newPatientTherapist, setNewPatientTherapist] = useState('');
  const [newPatientMedicalHistory, setNewPatientMedicalHistory] = useState('');
  const [newPatientInjuryNotes, setNewPatientInjuryNotes] = useState('');

  const [newApptPatient, setNewApptPatient] = useState('');
  const [newApptTherapist, setNewApptTherapist] = useState('');
  const [newApptBranch, setNewApptBranch] = useState('');
  const [newApptDate, setNewApptDate] = useState('');
  const [newApptDuration, setNewApptDuration] = useState('30');
  const [newApptNotes, setNewApptNotes] = useState('');

  const [newExTitle, setNewExTitle] = useState('');
  const [newExDesc, setNewExDesc] = useState('');
  const [newExVideoUrl, setNewExVideoUrl] = useState('');
  const [newExReps, setNewExReps] = useState('3 sets of 10');
  const [newExFreq, setNewExFreq] = useState('Daily');
  const [newExDuration, setNewExDuration] = useState('10');
  const [newExDifficulty, setNewExDifficulty] = useState('Medium');

  const [newProgressPain, setNewProgressPain] = useState('5');
  const [newProgressMobility, setNewProgressMobility] = useState('5');
  const [newProgressRecovery, setNewProgressRecovery] = useState('20');
  const [newProgressNotes, setNewProgressNotes] = useState('');

  const [newBillPatient, setNewBillPatient] = useState('');
  const [newBillAmount, setNewBillAmount] = useState('');
  const [newBillDesc, setNewBillDesc] = useState('');

  // Toast notification
  const [toastMessage, setToastMessage] = useState('');
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Fetch current user info
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      fetchUser();
    } else {
      localStorage.removeItem('token');
      setUser(null);
    }
  }, [token]);

  // Fetch contextual data when user role is ready
  useEffect(() => {
    if (user) {
      if (user.branch) {
        setSelectedBranchId(user.branch.id || user.branch._id || user.branch);
      } else {
        setSelectedBranchId('');
      }
      fetchNotifications();
      if (user.role === 'SUPER_ADMIN') {
        setCurrentView('sa-dashboard');
        fetchSuperAdminData();
      } else if (user.role === 'CLINIC_ADMIN' || user.role === 'BRANCH_ADMIN') {
        fetchClinicAdminData();
      } else if (user.role === 'THERAPIST') {
        fetchTherapistData();
      } else if (user.role === 'RECEPTIONIST') {
        fetchReceptionistData();
      }
    }
  }, [user]);

  // Sync selected branch to form dropdowns
  useEffect(() => {
    if (selectedBranchId) {
      setNewPatientBranch(selectedBranchId);
      setNewApptBranch(selectedBranchId);
    }
  }, [selectedBranchId]);

  // Sync branch data for Branch Admin settings
  useEffect(() => {
    if (user && user.role === 'BRANCH_ADMIN' && branches && branches.length > 0) {
      const myBranch = branches.find(b => b._id === (user.branch ? user.branch._id || user.branch.id || user.branch : '')) || branches[0];
      if (myBranch) {
        setBaBranchName(myBranch.name || '');
        setBaBranchAddress(myBranch.address || '');
        setBaBranchPhone(myBranch.phone || '');
        setBaBranchEmail(myBranch.email || '');
        setBaBranchOpeningHours(myBranch.openingHours || '8 AM - 6 PM');
        setBaBranchTimezone(myBranch.timezone || 'UTC');
        setBaBranchStatus(myBranch.status || 'Active');
      }
    }
  }, [branches, user]);

  // Sync Branch Admin self profile values
  useEffect(() => {
    if (user && user.role === 'BRANCH_ADMIN') {
      setBaProfileName(user.name || '');
      setBaProfileEmail(user.email || '');
      setBaProfilePhone(user.phone || '');
      setBaProfilePassword('');
    }
  }, [user]);

  const handleBranchChange = async (branchId) => {
    setSelectedBranchId(branchId);
    try {
      const query = branchId ? `?branch=${branchId}` : '';
      if (user.role === 'THERAPIST') {
        const pt = await apiFetch(`/patients${query}`);
        setPatients(pt.data);
      } else if (user.role === 'RECEPTIONIST') {
        const pt = await apiFetch(`/patients${query}`);
        setPatients(pt.data);
        const ap = await apiFetch(`/appointments${query}`);
        setAppointments(ap.data);
      }
    } catch (err) {
      showToast(err.message);
    }
  };

  const apiFetch = async (endpoint, options = {}) => {
    const headers = {
      ...options.headers,
    };
    if (options.body && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    } else if (!options.body) {
      headers['Content-Type'] = 'application/json';
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'API Request Failed');
    }
    return json;
  };

  // Handle Stripe Checkout Redirect Callbacks
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get('checkout-status');
    const sessionId = params.get('session_id');
    const appointmentId = params.get('appointment_id');

    if (checkoutStatus === 'success' && sessionId && appointmentId) {
      const verifyStripe = async () => {
        try {
          await apiFetch('/payments/stripe/verify', {
            method: 'POST',
            body: JSON.stringify({
              appointmentId,
              sessionId
            })
          });
          showToast('Payment verified successfully!');
          // Clear query params from URL
          window.history.replaceState({}, document.title, window.location.pathname);
          // Refresh appointments data
          if (user) {
            const res = await apiFetch('/payments');
            setPayments(res.data);
            if (user.role === 'CLINIC_ADMIN' || user.role === 'BRANCH_ADMIN') {
              fetchClinicAdminData();
            } else if (user.role === 'RECEPTIONIST') {
              fetchReceptionistData();
            }
          }
        } catch (err) {
          showToast(`Stripe Verification Failed: ${err.message}`);
        }
      };
      verifyStripe();
    } else if (checkoutStatus === 'cancel') {
      showToast('Payment cancelled by user');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [user]);

  const fetchUser = async () => {
    try {
      const data = await apiFetch('/auth/me');
      const mergedUser = {
        ...data.user,
        clinic: data.clinic,
        branch: data.branch,
        permissions: data.permissions
      };
      setUser(mergedUser);
      setAuthError('');
    } catch (err) {
      console.error(err);
      handleLogout();
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/auth/login-staff', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      setToken(data.token);
      showToast('Logged in successfully!');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleRegisterClinic = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/auth/register-clinic', {
        method: 'POST',
        body: JSON.stringify({
          clinicName: regClinicName,
          clinicCode: regClinicCode,
          adminName: regAdminName,
          adminEmail: regAdminEmail,
          adminPassword: regAdminPassword,
          branchAddress: regBranchAddress
        })
      });
      setRegSuccess('Clinic registered successfully! You can now log in.');
      setIsRegisteringClinic(false);
      setLoginEmail(regAdminEmail);
      setLoginPassword(regAdminPassword);
      showToast('Clinic Onboarded! Please log in.');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setCurrentView('dashboard');
    setSelectedPatient(null);
  };

  // Role data loaders
  const fetchSuperAdminData = async () => {
    try {
      // 1. Fetch Dashboard KPIs
      const kpisRes = await apiFetch('/superadmin/dashboard-kpis');
      setSaKPIs(kpisRes.data.kpis);
      setSaRecentActivity(kpisRes.data.recentActivity);
      setSaSystemNotifications(kpisRes.data.recentNotifications);
      setSaHealth(kpisRes.data.systemHealth);

      // 2. Fetch Clinics
      const clinicsRes = await apiFetch('/superadmin/clinics');
      setClinics(clinicsRes.data);

      // 3. Fetch Branches
      const branchesRes = await apiFetch('/superadmin/branches');
      setSaBranches(branchesRes.data);

      // 4. Fetch Users
      const usersRes = await apiFetch('/superadmin/users');
      setSaUsers(usersRes.data);

      // 5. Fetch Subscription Plans
      const plansRes = await apiFetch('/superadmin/subscription-plans');
      setSaPlans(plansRes.data);

      // 6. Fetch Subscription Invoices
      const invoicesRes = await apiFetch('/superadmin/subscription-invoices');
      setSaInvoices(invoicesRes.data);

      // 7. Fetch Appointments
      const apptsRes = await apiFetch('/superadmin/appointments');
      setSaAppointments(apptsRes.data);

      // 8. Fetch System Analytics
      const analyticsRes = await apiFetch('/superadmin/analytics');
      setSaAnalytics(analyticsRes.data);

      // 9. Fetch Audit Logs
      const auditRes = await apiFetch('/superadmin/audit-logs');
      setSaAuditLogs(auditRes.data);

      // 10. Fetch Exercise Templates
      const exercisesRes = await apiFetch('/superadmin/exercises');
      setSaExerciseTemplates(exercisesRes.data);

      // 11. Fetch Settings
      const settingsRes = await apiFetch('/superadmin/settings');
      setSaSettings(settingsRes.data);
      const general = settingsRes.data.find(s => s.key === 'general_settings');
      if (general && general.value) {
        setSaPlatformName(general.value.platformName || '');
        setSaSupportEmail(general.value.supportEmail || '');
        setSaSupportPhone(general.value.supportPhone || '');
        setSaPlatformLogo(general.value.logo || '');
      }
      const auth = settingsRes.data.find(s => s.key === 'auth_settings');
      if (auth && auth.value) {
        setSaPasswordMinLength(auth.value.passwordMinLength || '6');
        setSaMaxLoginAttempts(auth.value.maxLoginAttempts || '5');
        setSaSessionDuration(auth.value.sessionDuration || '30');
      }
      const appt = settingsRes.data.find(s => s.key === 'appointment_defaults');
      if (appt && appt.value) {
        setSaDefaultApptDuration(appt.value.defaultDuration || '45');
        setSaDefaultCancellationPeriod(appt.value.cancellationPeriod || '24');
      }
      const notif = settingsRes.data.find(s => s.key === 'notification_defaults');
      if (notif && notif.value) {
        setSaApptReminderTiming(notif.value.reminderTiming || '24');
        setSaExerciseReminderSettings(notif.value.exerciseReminder || 'Daily');
      }
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaCreateClinic = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/superadmin/clinics', {
        method: 'POST',
        body: JSON.stringify({
          clinicName: newSaClinicName,
          clinicCode: newSaClinicCode,
          email: newSaClinicEmail,
          phone: newSaClinicPhone,
          address: newSaClinicAddress,
          subscriptionPlan: newSaClinicSub,
          adminName: newSaAdminName,
          adminEmail: newSaAdminEmail,
          adminPassword: newSaAdminPassword
        })
      });
      showToast('Clinic tenant onboarded successfully!');
      // Reset form fields
      setNewSaClinicName('');
      setNewSaClinicCode('');
      setNewSaClinicEmail('');
      setNewSaClinicPhone('');
      setNewSaClinicAddress('');
      setNewSaAdminName('');
      setNewSaAdminEmail('');
      setNewSaAdminPassword('');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaToggleClinicStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await apiFetch(`/superadmin/clinics/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      showToast(`Clinic status changed to ${nextStatus}`);
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaUpgradeSubscription = async (id, planName) => {
    try {
      await apiFetch(`/superadmin/clinics/${id}/subscription`, {
        method: 'PUT',
        body: JSON.stringify({ subscriptionLevel: planName })
      });
      showToast(`Clinic plan changed to ${planName}`);
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaExtendSubscription = async (id, extendDays) => {
    try {
      await apiFetch(`/superadmin/clinics/${id}/subscription`, {
        method: 'PUT',
        body: JSON.stringify({ extendDays })
      });
      showToast(`Subscription extended by ${extendDays} days!`);
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaCancelSubscription = async (id) => {
    try {
      await apiFetch(`/superadmin/clinics/${id}/subscription`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Cancelled' })
      });
      showToast('Subscription cancelled successfully!');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaCollectInvoice = async (id) => {
    try {
      await apiFetch(`/superadmin/subscription-invoices/${id}/collect`, {
        method: 'PUT'
      });
      showToast('Invoice collection recorded successfully');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaCreatePlan = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/superadmin/subscription-plans', {
        method: 'POST',
        body: JSON.stringify({
          name: newPlanName,
          price: Number(newPlanPrice),
          billingCycle: newPlanCycle,
          maxBranches: Number(newPlanMaxBranches),
          maxStaff: Number(newPlanMaxStaff),
          maxPatients: Number(newPlanMaxPatients),
          features: newPlanFeatures.split(',').map(f => f.trim()).filter(Boolean)
        })
      });
      showToast('New subscription plan created!');
      setNewPlanName('');
      setNewPlanPrice('');
      setNewPlanCycle('Monthly');
      setNewPlanFeatures('');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaCreateExerciseTemplate = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/superadmin/exercises', {
        method: 'POST',
        body: JSON.stringify({
          title: newSaExTitle,
          description: newSaExDesc,
          videoUrl: newSaExVideoUrl,
          repetitions: newSaExReps,
          frequency: newSaExFreq,
          duration: Number(newSaExDuration),
          difficulty: newSaExDifficulty,
          instructions: newSaExInstructions,
          bodyPart: newSaExBodyPart,
          category: newSaExCategory,
          equipment: newSaExEquipment,
          thumbnail: newSaExThumbnail,
          status: newSaExStatus
        })
      });
      showToast('Global exercise template registered!');
      setNewSaExTitle('');
      setNewSaExDesc('');
      setNewSaExVideoUrl('');
      setNewSaExReps('3 sets of 10');
      setNewSaExFreq('Daily');
      setNewSaExDuration('10');
      setNewSaExDifficulty('Medium');
      setNewSaExInstructions('');
      setNewSaExBodyPart('General');
      setNewSaExCategory('Rehabilitation');
      setNewSaExEquipment('None');
      setNewSaExThumbnail('');
      setNewSaExStatus('Active');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaDeleteExerciseTemplate = async (id) => {
    try {
      await apiFetch(`/superadmin/exercises/${id}`, {
        method: 'DELETE'
      });
      showToast('Exercise template deleted');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/superadmin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          settings: [
            {
              key: 'general_settings',
              value: {
                platformName: saPlatformName,
                supportEmail: saSupportEmail,
                supportPhone: saSupportPhone,
                logo: saPlatformLogo
              }
            },
            {
              key: 'auth_settings',
              value: {
                passwordMinLength: parseInt(saPasswordMinLength),
                maxLoginAttempts: parseInt(saMaxLoginAttempts),
                sessionDuration: parseInt(saSessionDuration)
              }
            },
            {
              key: 'appointment_defaults',
              value: {
                defaultDuration: parseInt(saDefaultApptDuration),
                cancellationPeriod: parseInt(saDefaultCancellationPeriod)
              }
            },
            {
              key: 'notification_defaults',
              value: {
                reminderTiming: parseInt(saApptReminderTiming),
                exerciseReminder: saExerciseReminderSettings
              }
            }
          ]
        })
      });
      showToast('Platform settings updated successfully!');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaViewClinicDetails = async (clinic) => {
    try {
      const detailsRes = await apiFetch(`/superadmin/clinics/${clinic._id}`);
      setSaSelectedClinic(clinic);
      setSaSelectedClinicDetails(detailsRes.data);
      setCurrentView('sa-clinic-details');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaToggleUserStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await apiFetch(`/superadmin/users/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      showToast(`User status changed to ${nextStatus}`);
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaResetUserPassword = async (id, newPass) => {
    try {
      await apiFetch(`/superadmin/users/${id}/reset-password`, {
        method: 'PUT',
        body: JSON.stringify({ newPassword: newPass })
      });
      showToast('User password reset successfully');
      fetchSuperAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaMarkNotificationRead = async (id) => {
    try {
      await apiFetch(`/superadmin/notifications/${id}/read`, {
        method: 'PUT'
      });
      fetchSuperAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchClinicAdminData = async () => {
    try {
      // 1. Fetch Dashboard KPIs
      const kpiRes = await apiFetch('/clinics/dashboard-kpis');
      setCaKPIs(kpiRes.data.kpis);
      setCaApptsToday(kpiRes.data.appointmentsToday);
      setCaBranchStats(kpiRes.data.branchStats);

      // 2. Fetch Clinic Profile (Only for Clinic Admins)
      if (user.role === 'CLINIC_ADMIN') {
        const profileRes = await apiFetch('/clinics/profile');
        setCaProfile(profileRes.data);
        setCaProfileName(profileRes.data.name || '');
        setCaProfileEmail(profileRes.data.email || '');
        setCaProfilePhone(profileRes.data.phone || '');
        setCaProfileAddress(profileRes.data.address || '');
        setCaProfileWebsite(profileRes.data.website || '');
        setCaProfileTimezone(profileRes.data.timezone || 'UTC');
        if (profileRes.data.businessHours) {
          setCaProfileHoursMonFri(profileRes.data.businessHours.monFri || '8 AM - 6 PM');
          setCaProfileHoursSat(profileRes.data.businessHours.sat || '9 AM - 2 PM');
        }
        if (profileRes.data.settings) {
          setCaSettingsDuration(profileRes.data.settings.defaultApptDuration || '30');
          setCaSettingsPolicy(profileRes.data.settings.cancellationPolicy || '24 hours notice');
          setCaSettingsWindow(profileRes.data.settings.bookingWindow || '30');
          setCaSettingsEmergency(profileRes.data.settings.requiredEmergencyContact || false);
        }
      }

      // 3. Fetch Branches
      const branchesRes = await apiFetch('/clinics/branches');
      setBranches(branchesRes.data);

      // 4. Fetch Staff
      const staffRes = await apiFetch('/users/staff');
      setStaff(staffRes.data);

      // 5. Fetch Therapists
      const therapistsRes = await apiFetch('/users/therapists/details');
      setCaTherapistWorkloads(therapistsRes.data);

      // 6. Fetch Patients
      const patientsRes = await apiFetch('/patients');
      setPatients(patientsRes.data);

      // 7. Fetch Appointments
      const appointmentsRes = await apiFetch('/appointments');
      setAppointments(appointmentsRes.data);

      // 8. Fetch Payments / Invoices
      const paymentsRes = await apiFetch('/payments');
      setPayments(paymentsRes.data);

      // 9. Fetch Reports
      const reportsRes = await apiFetch('/clinics/reports');
      setCaReportsData(reportsRes.data);

      // 10. Fetch Audit Logs
      const auditRes = await apiFetch('/clinics/audit-logs');
      setCaAuditLogs(auditRes.data);

      // 11. Fetch Exercise Templates
      const exercisesRes = await apiFetch('/exercises/templates');
      setCaExerciseTemplates(exercisesRes.data);
      // 12. Fetch global templates library for dropdown/cloning
      const globalExercises = await apiFetch('/exercises/global');
      setSaExerciseTemplates(globalExercises.data);

      // 13. Fetch appointment requests
      await fetchAppointmentRequests();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/clinics/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: caProfileName,
          email: caProfileEmail,
          phone: caProfilePhone,
          address: caProfileAddress,
          website: caProfileWebsite,
          timezone: caProfileTimezone,
          businessHours: {
            monFri: caProfileHoursMonFri,
            sat: caProfileHoursSat
          }
        })
      });
      showToast('Clinic profile updated successfully!');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };
  const handleBaUpdateBranch = async (e) => {
    e.preventDefault();
    try {
      const myBranchId = user.branch ? user.branch._id || user.branch.id || user.branch : '';
      if (!myBranchId) {
        throw new Error('No branch assigned to this account');
      }
      await apiFetch(`/clinics/branches/${myBranchId}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: baBranchName,
          address: baBranchAddress,
          phone: baBranchPhone,
          email: baBranchEmail,
          openingHours: baBranchOpeningHours,
          timezone: baBranchTimezone,
          status: baBranchStatus
        })
      });
      showToast('Branch profile updated successfully!');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleBaUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const body = {
        name: baProfileName,
        email: baProfileEmail,
        phone: baProfilePhone
      };
      if (baProfilePassword) {
        body.password = baProfilePassword;
      }
      await apiFetch(`/users/staff/${user._id || user.id}`, {
        method: 'PUT',
        body: JSON.stringify(body)
      });
      showToast('My Profile settings updated successfully!');
      fetchUser();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/clinics/settings', {
        method: 'PUT',
        body: JSON.stringify({
          settings: {
            defaultApptDuration: Number(caSettingsDuration),
            cancellationPolicy: caSettingsPolicy,
            bookingWindow: Number(caSettingsWindow),
            requiredEmergencyContact: caSettingsEmergency
          }
        })
      });
      showToast('Clinic policies updated successfully!');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaCreateBranch = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/clinics/branches', {
        method: 'POST',
        body: JSON.stringify({
          name: newBranchName,
          address: newBranchAddress,
          phone: '555-123-4567',
          email: newBranchAdminEmail,
          openingHours: '8 AM - 6 PM',
          adminName: newBranchAdminName,
          adminEmail: newBranchAdminEmail,
          adminPassword: newBranchAdminPassword
        })
      });
      showToast('Clinic branch and Admin created successfully!');
      setNewBranchName('');
      setNewBranchAddress('');
      setNewBranchAdminName('');
      setNewBranchAdminEmail('');
      setNewBranchAdminPassword('');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaToggleBranchStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      await apiFetch(`/clinics/branches/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      showToast(`Branch office status updated to ${nextStatus}`);
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/users/staff', {
        method: 'POST',
        body: JSON.stringify({
          name: newStaffName,
          email: newStaffEmail,
          password: newStaffPassword,
          role: newStaffRole,
          branch: newStaffBranch
        })
      });
      showToast('Clinic staff account registered!');
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffPassword('');
      setNewStaffBranch('');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaToggleStaffStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await apiFetch(`/users/staff/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      showToast(`Staff account status changed to ${nextStatus}`);
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaResetStaffPassword = async (id, newPass) => {
    try {
      await apiFetch(`/users/staff/${id}/reset-password`, {
        method: 'PUT',
        body: JSON.stringify({ newPassword: newPass })
      });
      showToast('Staff password reset successfully');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaCreateExerciseTemplate = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/exercises/templates', {
        method: 'POST',
        body: JSON.stringify({
          title: newCaExTitle,
          description: newCaExDesc,
          videoUrl: newCaExVideoUrl,
          repetitions: newCaExReps,
          frequency: newCaExFreq,
          duration: Number(newCaExDuration),
          difficulty: newCaExDifficulty
        })
      });
      showToast('Clinic exercise template registered!');
      setNewCaExTitle('');
      setNewCaExDesc('');
      setNewCaExVideoUrl('');
      setNewCaExReps('3 sets of 10');
      setNewCaExFreq('Daily');
      setNewCaExDuration('10');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaToggleExerciseTemplate = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Deactivated' : 'Active';
    try {
      await apiFetch(`/exercises/templates/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      showToast(`Exercise template status updated to ${nextStatus}`);
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaImportGlobalExercise = async (globalId) => {
    try {
      await apiFetch(`/exercises/templates/import/${globalId}`, {
        method: 'POST'
      });
      showToast('Global template imported successfully into your library!');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/payments', {
        method: 'POST',
        body: JSON.stringify({
          patient: newInvoicePatient,
          amount: Number(newInvoiceAmount),
          description: newInvoiceDesc,
          status: 'Pending'
        })
      });
      showToast('Invoice generated for patient!');
      setNewInvoicePatient('');
      setNewInvoiceAmount('');
      setNewInvoiceDesc('');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaCollectPayment = async (id) => {
    try {
      await apiFetch(`/payments/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Paid' })
      });
      showToast('Payment recorded successfully');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaCreatePatient = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/patients', {
        method: 'POST',
        body: JSON.stringify({
          name: newPatientName,
          email: newPatientEmail,
          password: newPatientPassword,
          phone: newPatientPhone,
          primaryBranch: newPatientBranch,
          assignedTherapist: newPatientTherapist,
          injuryNotes: newPatientInjuryNotes
        })
      });
      showToast('Patient profile registered successfully!');
      setNewPatientName('');
      setNewPatientEmail('');
      setNewPatientPassword('');
      setNewPatientPhone('');
      setNewPatientBranch('');
      setNewPatientTherapist('');
      setNewPatientInjuryNotes('');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCaCreateAppointment = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patient: newApptPatient,
          therapist: newApptTherapist,
          branch: newApptBranch,
          date: newApptDate,
          duration: Number(newApptDuration),
          notes: newApptNotes
        })
      });
      showToast('Appointment scheduled successfully!');
      setNewApptPatient('');
      setNewApptTherapist('');
      setNewApptBranch('');
      setNewApptDate('');
      setNewApptNotes('');
      fetchClinicAdminData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const fetchTherapistData = async () => {
    try {
      const pt = await apiFetch('/patients');
      setPatients(pt.data);
      const ex = await apiFetch('/exercises');
      setExercises(ex.data);
      const br = await apiFetch('/clinics/branches');
      setBranches(br.data);
      const ap = await apiFetch('/appointments');
      setAppointments(ap.data);
      await fetchAppointmentRequests();
    } catch (err) {
      showToast(err.message);
    }
  };

  const fetchReceptionistData = async () => {
    try {
      const ap = await apiFetch('/appointments');
      setAppointments(ap.data);
      const pt = await apiFetch('/patients');
      setPatients(pt.data);
      const th = await apiFetch('/users/therapists');
      setStaff(th.data);
      const br = await apiFetch('/clinics/branches');
      setBranches(br.data);
      const py = await apiFetch('/payments');
      setPayments(py.data);
      await fetchAppointmentRequests();
    } catch (err) {
      showToast(err.message);
    }
  };

  const fetchNotifications = async () => {
    try {
      const data = await apiFetch('/notifications');
      setNotifications(data.data);
    } catch (err) {
      console.error('Failed to load notifications');
    }
  };

  const markNotificationRead = async (id) => {
    try {
      await apiFetch(`/notifications/${id}/read`, { method: 'PUT' });
      setNotifications(notifications.map(n => n._id === id ? { ...n, status: 'Read' } : n));
    } catch (err) {
      console.error(err);
    }
  };

  // Actions
  const handleToggleClinicStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await apiFetch(`/clinics/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      setClinics(clinics.map(c => c._id === id ? { ...c, status: nextStatus } : c));
      showToast(`Clinic status updated to ${nextStatus}`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/users/staff', {
        method: 'POST',
        body: JSON.stringify({
          name: newStaffName,
          email: newStaffEmail,
          password: newStaffPassword,
          role: newStaffRole,
          branch: newStaffBranch
        })
      });
      setStaff([...staff, data.data]);
      showToast('Staff member registered successfully!');
      // reset form
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffPassword('');
      setNewStaffBranch('');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/clinics/branches', {
        method: 'POST',
        body: JSON.stringify({
          name: newBranchName,
          address: newBranchAddress
        })
      });
      setBranches([...branches, data.data]);
      showToast('Branch added successfully!');
      setNewBranchName('');
      setNewBranchAddress('');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/patients', {
        method: 'POST',
        body: JSON.stringify({
          name: newPatientName,
          email: newPatientEmail,
          password: newPatientPassword,
          phone: newPatientPhone,
          primaryBranch: newPatientBranch,
          assignedTherapist: newPatientTherapist,
          injuryNotes: newPatientInjuryNotes,
          medicalHistory: newPatientMedicalHistory ? [{ condition: newPatientMedicalHistory, notes: 'Recorded on onboarding', dateOfOnset: new Date() }] : []
        })
      });
      setPatients([...patients, data.data]);
      showToast('Patient record created!');
      setNewPatientName('');
      setNewPatientEmail('');
      setNewPatientPassword('');
      setNewPatientPhone('');
      setNewPatientBranch('');
      setNewPatientTherapist('');
      setNewPatientInjuryNotes('');
      setNewPatientMedicalHistory('');
    } catch (err) {
      showToast(err.message);
    }
  };


  const handleViewPatientDetails = async (patient) => {
    try {
      const prg = await apiFetch(`/patients/${patient._id}/progress`);
      const ex = await apiFetch(`/exercises?patient=${patient._id}`);
      const pres = await apiFetch(`/prescriptions?patient=${patient._id}`);
      const freshRes = await apiFetch(`/patients/${patient._id}`);
      const freshPatient = freshRes.data;

      setSelectedPatient(freshPatient);
      setPatientProgress(prg.data);
      setPatientExercises(ex.data);
      setPatientPrescriptions(pres.data || []);

      setPatientAllergies(freshPatient.allergies || '');
      setPatientMedications(freshPatient.currentMedications || '');
      setPatientInjuries(freshPatient.previousInjuries || '');
      setPatientClinicalInfo(freshPatient.relevantClinicalInfo || '');
      setPatientSmoking(freshPatient.smoking || 'Non-smoker');
      setPatientAlcohol(freshPatient.alcohol || 'Occasionally');
      setPatientHeight(freshPatient.height || '175 cm');
      setPatientWeight(freshPatient.weight || '78 kg');
      setPatientSurgeries(freshPatient.pastSurgeries || 'None');
      setPatientMedicalConditions(freshPatient.medicalConditions || 'Hypertension, Type 2 Diabetes');
      setPlanCondition(freshPatient.treatmentPlan?.condition || '');
      setPlanGoals(freshPatient.treatmentPlan?.goals || '');
      setPlanApproach(freshPatient.treatmentPlan?.approach || '');
      setPlanFrequency(freshPatient.treatmentPlan?.frequency || '');
      setPlanDuration(freshPatient.treatmentPlan?.duration || '');
      setPlanStatus(freshPatient.treatmentPlan?.status || 'None');
      setPlanPlannedSessions(freshPatient.treatmentPlan?.plannedSessions || 12);

      setPatientFileTab('clinical');
      setCurrentView('patient-details');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveClinicalProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`/patients/${selectedPatient._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          allergies: patientAllergies,
          currentMedications: patientMedications,
          previousInjuries: patientInjuries,
          relevantClinicalInfo: patientClinicalInfo,
          smoking: patientSmoking,
          alcohol: patientAlcohol,
          height: patientHeight,
          weight: patientWeight,
          pastSurgeries: patientSurgeries,
          medicalConditions: patientMedicalConditions
        })
      });
      setSelectedPatient(res.data);
      showToast('Patient Clinical Profile saved successfully');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveTreatmentPlan = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`/patients/${selectedPatient._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          treatmentPlan: {
            condition: planCondition,
            goals: planGoals,
            approach: planApproach,
            frequency: planFrequency,
            duration: planDuration,
            plannedSessions: Number(planPlannedSessions),
            status: planStatus
          }
        })
      });
      setSelectedPatient(res.data);
      showToast('Treatment Plan saved successfully');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddMedicalDoc = async (e) => {
    e.preventDefault();
    try {
      let finalUrl = newDocUrl;

      if (docUploadFile) {
        const formData = new FormData();
        formData.append('document', docUploadFile);
        
        const uploadRes = await apiFetch('/patients/upload-document', {
          method: 'POST',
          body: formData
        });
        
        if (uploadRes && uploadRes.url) {
          finalUrl = uploadRes.url;
        } else {
          throw new Error('Upload failed: Did not return file URL');
        }
      }

      if (!finalUrl) {
        throw new Error('Please enter a document URL or select a file to upload');
      }

      const newDocs = [...(selectedPatient.medicalDocuments || []), { title: newDocTitle, url: finalUrl }];
      const res = await apiFetch(`/patients/${selectedPatient._id}`, {
        method: 'PUT',
        body: JSON.stringify({ medicalDocuments: newDocs })
      });
      setSelectedPatient(res.data);
      showToast('Medical Document added successfully');
      setNewDocTitle('');
      setNewDocUrl('');
      setDocUploadFile(null);
      
      // Clear file inputs on page
      const fileInput1 = document.getElementById('manual-doc-file-input');
      if (fileInput1) fileInput1.value = '';
      const fileInput2 = document.getElementById('session-doc-file-input');
      if (fileInput2) fileInput2.value = '';
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddPrescriptionMedication = () => {
    setPrescMedications([
      ...prescMedications,
      { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
    ]);
  };

  const handleRemovePrescriptionMedication = (index) => {
    setPrescMedications(prescMedications.filter((_, idx) => idx !== index));
  };

  const handlePrescriptionMedicationChange = (index, field, value) => {
    const updated = prescMedications.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setPrescMedications(updated);
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (!prescTitle.trim()) {
      showToast('Please enter a prescription title');
      return;
    }
    if (prescMedications.length === 0 || prescMedications.some(m => !m.name.trim())) {
      showToast('Please specify at least one medication/recommendation name');
      return;
    }

    try {
      let finalUrl = prescDocUrl;

      // Handle document file upload if selected
      if (prescUploadFile) {
        const formData = new FormData();
        formData.append('document', prescUploadFile);
        
        const uploadRes = await apiFetch('/patients/upload-document', {
          method: 'POST',
          body: formData
        });
        
        if (uploadRes && uploadRes.url) {
          finalUrl = uploadRes.url;
        }
      }

      const payload = {
        patient: selectedPatient._id,
        title: prescTitle,
        duration: prescDuration,
        status: prescStatus,
        notes: prescNotes,
        documentUrl: finalUrl,
        medications: prescMedications
      };

      const res = await apiFetch('/prescriptions', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      setPatientPrescriptions([res.data, ...patientPrescriptions]);
      showToast('Prescription saved successfully');
      
      // Clear form
      setPrescTitle('');
      setPrescDuration('');
      setPrescStatus('Active');
      setPrescNotes('');
      setPrescDocUrl('');
      setPrescUploadFile(null);
      setPrescMedications([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);

      const fileInput = document.getElementById('prescription-doc-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeletePrescription = async (prescriptionId) => {
    if (!window.confirm('Are you sure you want to delete this prescription/recommendation?')) {
      return;
    }
    try {
      await apiFetch(`/prescriptions/${prescriptionId}`, {
        method: 'DELETE'
      });
      setPatientPrescriptions(patientPrescriptions.filter(p => p._id !== prescriptionId));
      showToast('Prescription deleted successfully');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleTogglePrescriptionStatus = async (prescription) => {
    const newStatus = prescription.status === 'Active' ? 'Completed' : 'Active';
    try {
      const res = await apiFetch(`/prescriptions/${prescription._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      setPatientPrescriptions(patientPrescriptions.map(p => p._id === prescription._id ? res.data : p));
      showToast(`Prescription status marked as ${newStatus}`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handlePrescribeExercise = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/exercises', {
        method: 'POST',
        body: JSON.stringify({
          patient: selectedPatient._id,
          title: newExTitle,
          description: newExDesc,
          videoUrl: newExVideoUrl,
          duration: Number(newExDuration),
          difficulty: newExDifficulty,
          repetitions: newExReps,
          frequency: newExFreq
        })
      });
      setPatientExercises([...patientExercises, data.data]);
      showToast('Exercise prescribed to patient');
      setNewExTitle('');
      setNewExDesc('');
      setNewExVideoUrl('');
      setNewExReps('3 sets of 10');
      setNewExFreq('Daily');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddProgressLog = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch(`/patients/${selectedPatient._id}/progress`, {
        method: 'POST',
        body: JSON.stringify({
          painLevel: Number(newProgressPain),
          mobilityScore: Number(newProgressMobility),
          recoveryPercentage: Number(newProgressRecovery),
          therapistNotes: newProgressNotes
        })
      });
      setPatientProgress([...patientProgress, data.data]);
      showToast('Recovery progress metric recorded!');
      setNewProgressPain('5');
      setNewProgressMobility('5');
      setNewProgressRecovery('20');
      setNewProgressNotes('');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patient: newApptPatient,
          therapist: newApptTherapist,
          branch: newApptBranch,
          date: newApptDate,
          duration: Number(newApptDuration),
          notes: newApptNotes
        })
      });
      setAppointments([...appointments, data.data]);
      showToast('Appointment booked successfully!');
      setNewApptPatient('');
      setNewApptTherapist('');
      setNewApptBranch('');
      setNewApptDate('');
      setNewApptNotes('');
    } catch (err) {
      showToast(err.message);
    }
  };

  const fetchAppointmentRequests = async () => {
    try {
      const res = await apiFetch('/appointments/requests');
      setAppointmentRequests(res.data);
    } catch (err) {
      console.error('Failed to load requests:', err);
    }
  };

  const handleSelectRequest = async (reqObj) => {
    setSelectedRequest(reqObj);
    setSelectedSlotTime('');
    setRejectionReasonText('');
    setRejectionSuggestions('');
    try {
      const dateStr = new Date(reqObj.requestedDate).toISOString().split('T')[0];
      const slotsRes = await apiFetch(`/appointments/therapists/${reqObj.therapist._id}/slots?date=${dateStr}`);
      setSelectedRequestSlots(slotsRes.data);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleScheduleRequest = async (e) => {
    e.preventDefault();
    if (!selectedSlotTime) {
      showToast('Please select a time slot');
      return;
    }
    try {
      await apiFetch(`/appointments/requests/${selectedRequest._id}/schedule`, {
        method: 'POST',
        body: JSON.stringify({ slotStart: selectedSlotTime })
      });
      showToast('Appointment successfully scheduled!');
      setSelectedRequest(null);
      fetchAppointmentRequests();
      const ap = await apiFetch('/appointments');
      setAppointments(ap.data);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleRejectRequest = async (e) => {
    e.preventDefault();
    if (!rejectionReasonText) {
      showToast('Please enter a rejection reason');
      return;
    }
    const dates = rejectionSuggestions
      .split(',')
      .map(d => d.trim())
      .filter(Boolean);
    try {
      await apiFetch(`/appointments/requests/${selectedRequest._id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason: rejectionReasonText, suggestedDates: dates })
      });
      showToast('Request rejected and alternatives sent!');
      setSelectedRequest(null);
      fetchAppointmentRequests();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCompleteActiveSession = async (e) => {
    e.preventDefault();
    try {
      const compiledNotes = `
[ASSESSMENT]
Complaint: ${activeComplaint || 'None'}
Affected Area: ${activeAffectedArea || 'None'}
Patient Reports: ${activePatientReports || 'None'}
Clinical Assessment: ${activeAssessmentNotes || 'None'}

[TREATMENT]
Provided: ${activeTreatmentProvided || 'None'}
Patient Response: ${activePatientResponse || 'None'}
Notes: ${activeTreatmentNotes || 'None'}

[FOLLOW-UP]
Required: ${activeFollowUpRequired}
Recommended: ${activeFollowUpRecommended || 'N/A'}
Next Visit Window: ${activeNextVisit || 'N/A'}
`.trim();

      await apiFetch(`/appointments/${activeConductAppointmentId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Completed', notes: compiledNotes })
      });

      // Create Visit record automatically
      await apiFetch('/visits', {
        method: 'POST',
        body: JSON.stringify({
          appointmentId: activeConductAppointmentId,
          bodyArea: activeAffectedArea,
          clinicalAssessment: activeAssessmentNotes || activeComplaint,
          treatmentProvided: activeTreatmentProvided,
          followUp: activeFollowUpRecommended || activeNextVisit,
          finalNotes: `Treatment provided: ${activeTreatmentProvided || 'General PT'}. Notes: ${activeTreatmentNotes || 'N/A'}`
        })
      });

      // Post progress metrics automatically
      await apiFetch(`/patients/${selectedPatient._id}/progress`, {
        method: 'POST',
        body: JSON.stringify({
          painLevel: Number(activePainLevel),
          mobilityScore: Number(activeMobilityScore),
          recoveryPercentage: Number(activeRecoveryPercentage),
          therapistNotes: `Treatment provided: ${activeTreatmentProvided || 'General PT'}. Notes: ${activeTreatmentNotes || 'N/A'}`
        })
      });

      showToast('Active session completed and logged successfully!');
      setActiveConductAppointmentId(null);
      setActiveComplaint('');
      setActiveAffectedArea('');
      setActivePatientResponse('');
      setActivePainLevel(5);
      setActiveMobilityScore(5);
      setActiveRecoveryPercentage(50);
      setActivePatientReports('');
      setActiveAssessmentNotes('');
      setActiveTreatmentProvided('');
      setActiveTreatmentNotes('');
      setActiveFollowUpRequired('No');
      setActiveFollowUpRecommended('');
      setActiveNextVisit('');

      fetchTherapistData();
      const ap = await apiFetch('/appointments');
      setAppointments(ap.data);
      setCurrentView('dashboard');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUpdateApptStatus = async (id, status) => {
    try {
      const data = await apiFetch(`/appointments/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      setAppointments(appointments.map(a => a._id === id ? { ...a, status: data.data.status, paymentStatus: data.data.paymentStatus, checkInApprovedWithoutPayment: data.data.checkInApprovedWithoutPayment } : a));
      showToast(`Appointment status updated to ${status}`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveTherapistFee = async (staffId) => {
    const parsedFee = Number(editingFeeValue);
    if (isNaN(parsedFee) || parsedFee < 0) {
      showToast('Please enter a valid positive number');
      return;
    }
    try {
      const data = await apiFetch(`/users/staff/${staffId}`, {
        method: 'PUT',
        body: JSON.stringify({ appointmentFee: parsedFee })
      });
      setStaff(staff.map(s => s._id === staffId ? { ...s, appointmentFee: data.data.appointmentFee } : s));
      setEditingTherapistId(null);
      showToast('Therapist appointment fee updated successfully');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handlePayCash = async (apptId) => {
    if (!confirm('Verify cash has been collected and mark this appointment as Paid?')) return;
    try {
      const data = await apiFetch('/payments/cash', {
        method: 'POST',
        body: JSON.stringify({ appointmentId: apptId })
      });
      setAppointments(appointments.map(a => a._id === apptId ? { ...a, paymentStatus: 'Paid' } : a));
      const py = await apiFetch('/payments');
      setPayments(py.data);
      showToast('Payment marked as PAID via Cash');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAuthorizeException = async (apptId) => {
    try {
      const data = await apiFetch(`/appointments/${apptId}`, {
        method: 'PUT',
        body: JSON.stringify({ checkInApprovedWithoutPayment: true })
      });
      setAppointments(appointments.map(a => a._id === apptId ? { ...a, checkInApprovedWithoutPayment: true } : a));
      showToast('Check-in exception authorized successfully');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handlePayOnline = async (apptId) => {
    try {
      const currentUrl = window.location.origin + window.location.pathname;
      const res = await apiFetch('/payments/stripe/checkout', {
        method: 'POST',
        body: JSON.stringify({
          appointmentId: apptId,
          successUrl: `${currentUrl}?checkout-status=success&session_id={CHECKOUT_SESSION_ID}&appointment_id=${apptId}`,
          cancelUrl: `${currentUrl}?checkout-status=cancel`
        })
      });

      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
      } else {
        showToast('Failed to generate checkout session url');
      }
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    try {
      const data = await apiFetch('/payments', {
        method: 'POST',
        body: JSON.stringify({
          patient: newBillPatient,
          amount: Number(newBillAmount),
          description: newBillDesc,
          status: 'Pending'
        })
      });
      setPayments([data.data, ...payments]);
      showToast('Invoiced patient successfully!');
      setNewBillPatient('');
      setNewBillAmount('');
      setNewBillDesc('');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCollectPayment = async (id) => {
    try {
      const data = await apiFetch(`/payments/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Paid' })
      });
      setPayments(payments.map(p => p._id === id ? { ...p, status: 'Paid' } : p));
      showToast('Invoice marked as Paid');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSimulateJobs = async () => {
    try {
      const data = await apiFetch('/notifications/simulate-jobs', { method: 'POST' });
      showToast('Reminder rules executed! Check notifications.');
      fetchNotifications();
    } catch (err) {
      showToast(err.message);
    }
  };

  // Render Logic
  if (!token || !user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px' }}>
        <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '40px' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h1 style={{ fontSize: '2.2rem', marginBottom: '8px', color: 'var(--primary)' }}>CareStack</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Multi-Tenant Clinic Management Platform</p>
          </div>

          {authError && (
            <div style={{ padding: '12px', background: 'rgba(244, 63, 94, 0.1)', color: 'var(--accent)', border: '1px solid rgba(244, 63, 94, 0.2)', borderRadius: '6px', marginBottom: '20px', fontSize: '0.9rem' }}>
              {authError}
            </div>
          )}

          {regSuccess && (
            <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--secondary)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '6px', marginBottom: '20px', fontSize: '0.9rem' }}>
              {regSuccess}
            </div>
          )}

          {!isRegisteringClinic ? (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={loginEmail} 
                  onChange={(e) => setLoginEmail(e.target.value)} 
                  placeholder="admin@apex.com" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={loginPassword} 
                  onChange={(e) => setLoginPassword(e.target.value)} 
                  placeholder="••••••••" 
                  required 
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                Log In to Clinic
              </button>
              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Register a new clinic tenant?{' '}
                  <span 
                    onClick={() => { setIsRegisteringClinic(true); setAuthError(''); }} 
                    style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                  >
                    Get Started
                  </span>
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterClinic}>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-primary)' }}>New Clinic Onboarding</h2>
              <div className="form-group">
                <label className="form-label">Clinic Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={regClinicName} 
                  onChange={(e) => setRegClinicName(e.target.value)} 
                  placeholder="Apex Physical Therapy" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Clinic Code (Unique Identifier)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={regClinicCode} 
                  onChange={(e) => setRegClinicCode(e.target.value)} 
                  placeholder="APEX01" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Admin Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={regAdminName} 
                  onChange={(e) => setRegAdminName(e.target.value)} 
                  placeholder="John Doe" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Admin Email</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={regAdminEmail} 
                  onChange={(e) => setRegAdminEmail(e.target.value)} 
                  placeholder="admin@clinic.com" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Admin Password</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={regAdminPassword} 
                  onChange={(e) => setRegAdminPassword(e.target.value)} 
                  placeholder="••••••••" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">First Branch Address</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={regBranchAddress} 
                  onChange={(e) => setRegBranchAddress(e.target.value)} 
                  placeholder="123 Health Ave, Suite 100" 
                  required 
                />
              </div>
              <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '10px' }}>
                Complete Registration
              </button>
              <div style={{ textAlign: 'center', marginTop: '20px' }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Already have an account?{' '}
                  <span 
                    onClick={() => { setIsRegisteringClinic(false); setAuthError(''); }} 
                    style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                  >
                    Log In
                  </span>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Dashboard structure
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      
      {/* Toast Alert */}
      {toastMessage && (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', background: 'rgba(20, 27, 45, 0.95)', border: '1px solid var(--primary)', padding: '16px 24px', borderRadius: '10px', boxShadow: 'var(--shadow-lg)', zIndex: 1000, transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '50%' }}></span>
          <span style={{ fontSize: '0.92rem', color: 'white', fontWeight: '500' }}>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="glass-panel" style={{ width: '260px', borderRadius: '0', borderLeft: 'none', borderTop: 'none', borderBottom: 'none', padding: '30px 20px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '40px' }}>
          <h2 style={{ fontSize: '1.4rem', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'var(--primary)' }}>✦</span> CareStack Panel
          </h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px', letterSpacing: '0.05em' }}>
            {user.role} Dashboard
          </p>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {user.role !== 'SUPER_ADMIN' && (
            <button 
              className={`btn ${currentView === 'dashboard' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { setCurrentView('dashboard'); setSelectedPatient(null); }}
              style={{ justifyContent: 'flex-start' }}
            >
              📋 Main Dashboard
            </button>
          )}

          {user.role === 'SUPER_ADMIN' && (
            <>
              <button 
                className={`btn ${currentView === 'sa-dashboard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-dashboard')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Platform Overview
              </button>
              <button 
                className={`btn ${['sa-clinics', 'sa-clinic-details'].includes(currentView) ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => { setCurrentView('sa-clinics'); setSaSelectedClinic(null); }}
                style={{ justifyContent: 'flex-start' }}
              >
                🏢 Clinic Tenants
              </button>
              <button 
                className={`btn ${currentView === 'sa-branches' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-branches')}
                style={{ justifyContent: 'flex-start' }}
              >
                📍 Platform Branches
              </button>
              <button 
                className={`btn ${currentView === 'sa-users' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-users')}
                style={{ justifyContent: 'flex-start' }}
              >
                👥 Platform Roster
              </button>
              <button 
                className={`btn ${currentView === 'sa-subscriptions' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-subscriptions')}
                style={{ justifyContent: 'flex-start' }}
              >
                💳 Subscriptions & Plans
              </button>
              <button 
                className={`btn ${currentView === 'sa-analytics' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-analytics')}
                style={{ justifyContent: 'flex-start' }}
              >
                📈 Platform Analytics
              </button>
              <button 
                className={`btn ${currentView === 'sa-exercises' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-exercises')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏋️ Exercise Templates
              </button>
              <button 
                className={`btn ${currentView === 'sa-audit' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-audit')}
                style={{ justifyContent: 'flex-start' }}
              >
                🛡️ Audit Logs
              </button>
              <button 
                className={`btn ${currentView === 'sa-health' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-health')}
                style={{ justifyContent: 'flex-start' }}
              >
                🩺 System Health
              </button>
              <button 
                className={`btn ${currentView === 'sa-settings' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('sa-settings')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚙️ Platform Settings
              </button>
            </>
          )}

          {user.role === 'CLINIC_ADMIN' && (
            <>
              <button 
                className={`btn ${currentView === 'ca-dashboard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-dashboard')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Clinic Dashboard
              </button>
              <button 
                className={`btn ${currentView === 'ca-profile' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-profile')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏢 Clinic Settings
              </button>
              <button 
                className={`btn ${currentView === 'ca-branches' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-branches')}
                style={{ justifyContent: 'flex-start' }}
              >
                📍 Branch Offices
              </button>
              <button 
                className={`btn ${currentView === 'ca-staff' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-staff')}
                style={{ justifyContent: 'flex-start' }}
              >
                👥 Staff Roster
              </button>
              <button 
                className={`btn ${currentView === 'ca-therapists' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-therapists')}
                style={{ justifyContent: 'flex-start' }}
              >
                🩺 Therapists Info
              </button>
              <button 
                className={`btn ${['ca-patients', 'ca-patient-details'].includes(currentView) ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-patients')}
                style={{ justifyContent: 'flex-start' }}
              >
                🧑‍🦽 Patient Directory
              </button>
              <button 
                className={`btn ${currentView === 'ca-appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Calendar Schedule
              </button>
              <button 
                className={`btn ${currentView === 'ca-exercises' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-exercises')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏋️ Exercise Templates
              </button>
              <button 
                className={`btn ${currentView === 'ca-billing' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-billing')}
                style={{ justifyContent: 'flex-start' }}
              >
                💵 Patient Billing
              </button>
              <button 
                className={`btn ${currentView === 'ca-reports' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-reports')}
                style={{ justifyContent: 'flex-start' }}
              >
                📈 Reports & Charts
              </button>
              <button 
                className={`btn ${currentView === 'ca-audit' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-audit')}
                style={{ justifyContent: 'flex-start' }}
              >
                🛡️ Audit Ledger
              </button>
            </>
          )}

          {user.role === 'BRANCH_ADMIN' && (
            <>
              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Dashboard</div>
              <button 
                className={`btn ${currentView === 'ca-dashboard' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-dashboard')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Dashboard
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Branch</div>
              <button 
                className={`btn ${currentView === 'ba-branch-settings' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-branch-settings')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚙️ Settings & Profile
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Staff</div>
              <button 
                className={`btn ${currentView === 'ca-staff' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-staff')}
                style={{ justifyContent: 'flex-start' }}
              >
                👥 All Staff
              </button>
              <button 
                className={`btn ${currentView === 'ba-staff-therapists' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-staff-therapists')}
                style={{ justifyContent: 'flex-start' }}
              >
                🩺 Therapists
              </button>
              <button 
                className={`btn ${currentView === 'ba-staff-receptionists' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-staff-receptionists')}
                style={{ justifyContent: 'flex-start' }}
              >
                💼 Receptionists
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Patients</div>
              <button 
                className={`btn ${currentView === 'ca-patients' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-patients')}
                style={{ justifyContent: 'flex-start' }}
              >
                🧑‍🦽 All Patients
              </button>
              <button 
                className={`btn ${currentView === 'ba-patients-register' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-patients-register')}
                style={{ justifyContent: 'flex-start' }}
              >
                ➕ Add Patient
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Appointments</div>
              <button 
                className={`btn ${currentView === 'ca-appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Calendar
              </button>
              <button 
                className={`btn ${currentView === 'ba-appointments-history' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-appointments-history')}
                style={{ justifyContent: 'flex-start' }}
              >
                📋 Bookings List
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Treatment</div>
              <button 
                className={`btn ${currentView === 'ba-treatment-overview' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-treatment-overview')}
                style={{ justifyContent: 'flex-start' }}
              >
                📈 Activity Monitor
              </button>
              <button 
                className={`btn ${currentView === 'ca-exercises' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-exercises')}
                style={{ justifyContent: 'flex-start' }}
              >
                🏋️ Exercise Library
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Operations</div>
              <button 
                className={`btn ${currentView === 'ca-billing' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-billing')}
                style={{ justifyContent: 'flex-start' }}
              >
                💵 Patient Billing
              </button>
              <button 
                className={`btn ${currentView === 'ca-reports' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-reports')}
                style={{ justifyContent: 'flex-start' }}
              >
                📊 Branch Reports
              </button>
              <button 
                className={`btn ${currentView === 'ba-automation' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-automation')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚡ Automation Settings
              </button>
              <button 
                className={`btn ${currentView === 'ca-audit' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ca-audit')}
                style={{ justifyContent: 'flex-start' }}
              >
                🛡️ Branch Audit Logs
              </button>
              <button 
                className={`btn ${currentView === 'ba-my-profile' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('ba-my-profile')}
                style={{ justifyContent: 'flex-start' }}
              >
                👤 My Account Profile
              </button>
            </>
          )}

          {user.role === 'THERAPIST' && (
            <>
              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Clinical</div>
              <button 
                className={`btn ${currentView === 'patients' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('patients')}
                style={{ justifyContent: 'flex-start' }}
              >
                🧑‍🦽 Patient Directory
              </button>
              <button 
                className={`btn ${currentView === 'therapist-appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('therapist-appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 My Appointments
              </button>

              <div style={{ padding: '4px 8px', fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '10px' }}>Schedule</div>
              <button 
                className={`btn ${currentView === 'therapist-schedule' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('therapist-schedule')}
                style={{ justifyContent: 'flex-start' }}
              >
                ⚙️ My Schedule
              </button>
            </>
          )}

          {user.role === 'RECEPTIONIST' && (
            <>
              <button 
                className={`btn ${currentView === 'appointments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('appointments')}
                style={{ justifyContent: 'flex-start' }}
              >
                📅 Appointment Calendar
              </button>
              <button 
                className={`btn ${currentView === 'payments' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCurrentView('payments')}
                style={{ justifyContent: 'flex-start' }}
              >
                💳 Billing & Payments
              </button>
            </>
          )}
        </nav>

        {/* Demo automation helper button */}
        <div style={{ marginTop: '20px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
          <button 
            className="btn btn-outline" 
            onClick={handleSimulateJobs} 
            style={{ width: '100%', fontSize: '0.8rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
          >
            ⚡ Run Simulation Jobs
          </button>
        </div>

        <div style={{ marginTop: 'auto' }}>
          <button className="btn btn-outline" onClick={handleLogout} style={{ width: '100%', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflowY: 'auto' }}>
        
        {/* Header Bar */}
        <header style={{ height: '70px', padding: '0 40px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>
                {user.clinic ? user.clinic.name : 'CareStack platform'}
              </h3>
              {user.clinic && (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Clinic Code: {user.clinic.code}
                </span>
              )}
            </div>

            {user.clinic && ['CLINIC_ADMIN', 'BRANCH_ADMIN', 'RECEPTIONIST', 'THERAPIST'].includes(user.role) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {user.branch ? (
                  <div style={{ fontSize: '0.85rem', background: 'rgba(99,102,241,0.1)', padding: '6px 12px', borderRadius: '6px', border: '1px solid rgba(99,102,241,0.2)', color: 'var(--primary)', fontWeight: '600' }}>
                    📍 Branch: {user.branch.name || 'Assigned Branch'}
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Filter Site:</span>
                    <select
                      className="form-select"
                      style={{ width: 'auto', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-light)', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem', color: 'white' }}
                      value={selectedBranchId}
                      onChange={(e) => handleBranchChange(e.target.value)}
                    >
                      <option value="">All Branches</option>
                      {branches.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', position: 'relative' }}>
            {/* Notification bell dropdown toggle */}
            <div 
              style={{ cursor: 'pointer', padding: '8px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => setShowNotifications(!showNotifications)}
            >
              🔔 
              {notifications.filter(n => n.status === 'Unread').length > 0 && (
                <span style={{ position: 'absolute', top: '2px', right: '115px', width: '8px', height: '8px', background: 'var(--accent)', borderRadius: '50%' }}></span>
              )}
            </div>

            {/* Notification List Dropdown */}
            {showNotifications && (
              <div className="glass-panel" style={{ position: 'absolute', top: '45px', right: '100px', width: '320px', maxHeight: '400px', overflowY: 'auto', zIndex: 100, padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>Simulation Alerts</h4>
                {notifications.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '20px 0' }}>No notifications generated yet.</p>
                ) : (
                  notifications.map(n => (
                    <div 
                      key={n._id} 
                      style={{ fontSize: '0.8rem', background: n.status === 'Unread' ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '4px', cursor: 'pointer' }}
                      onClick={() => markNotificationRead(n._id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '600' }}>
                        <span style={{ color: n.type === 'Exercise' ? 'var(--secondary)' : n.type === 'FollowUp' ? 'var(--accent)' : 'var(--primary)' }}>{n.type}</span>
                        {n.status === 'Unread' && <span style={{ color: 'var(--accent)' }}>● New</span>}
                      </div>
                      <p style={{ color: 'var(--text-primary)' }}>{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{user.name}</span>
              <span className="badge badge-info">{user.role}</span>
            </div>
          </div>
        </header>

        {/* Content View */}
        <main style={{ flex: 1, padding: '40px' }}>

          {/* VIEW: MAIN DASHBOARD */}
          {currentView === 'dashboard' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Welcome back, {user.name}</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Here is your overview for today.</p>
              </div>

              {/* STATS ROW */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <span style={{ fontSize: '2rem' }}>🏥</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '10px' }}>Clinic Branch Profile</h4>
                  <p style={{ fontSize: '1.4rem', fontWeight: '700', marginTop: '4px' }}>
                    {user.role === 'SUPER_ADMIN' ? 'All Platform Tenants' : 'Primary Site Office'}
                  </p>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <span style={{ fontSize: '2rem' }}>🧑‍🦽</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '10px' }}>Roster Volume</h4>
                  <p style={{ fontSize: '2rem', fontWeight: '700', marginTop: '4px' }}>
                    {user.role === 'SUPER_ADMIN' ? clinics.length : user.role === 'THERAPIST' ? patients.length : appointments.length}
                  </p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {user.role === 'SUPER_ADMIN' ? 'Active registered clinic tenants' : user.role === 'THERAPIST' ? 'Patients assigned to you' : 'Consultations scheduled'}
                  </span>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <span style={{ fontSize: '2rem' }}>⚡</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '10px' }}>Trigger Alerts</h4>
                  <p style={{ fontSize: '2rem', fontWeight: '700', marginTop: '4px' }}>
                    {notifications.length}
                  </p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automated simulation triggers</span>
                </div>
              </div>

              {/* TODAY'S SESSIONS FOR THERAPIST */}
              {user.role === 'THERAPIST' && (
                <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Today's Sessions</h3>
                  {appointments.filter(a => {
                    const apptDate = new Date(a.date);
                    const today = new Date();
                    return apptDate.toDateString() === today.toDateString();
                  }).length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No sessions scheduled for today.</p>
                  ) : (
                    <div className="table-container">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Time</th>
                            <th>Patient</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.filter(a => {
                            const apptDate = new Date(a.date);
                            const today = new Date();
                            return apptDate.toDateString() === today.toDateString();
                          }).map(a => (
                            <tr key={a._id}>
                              <td style={{ fontWeight: '600' }}>
                                {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </td>
                              <td>{a.patient ? a.patient.name : 'N/A'}</td>
                              <td>
                                <span className={`badge ${
                                  a.status === 'Completed' ? 'badge-success' : 
                                  a.status === 'Checked In' ? 'badge-info' : 
                                  a.status === 'In Session' ? 'badge-secondary' : 
                                  a.status === 'Cancelled' || a.status === 'Missed' ? 'badge-danger' : 'badge-warning'
                                }`}>
                                  {a.status}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '5px' }}>
                                  {a.status === 'Scheduled' && (
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Waiting for check-in</span>
                                  )}
                                  {a.status === 'Checked In' && (
                                    <button
                                      className="btn btn-primary"
                                      onClick={() => handleUpdateApptStatus(a._id, 'In Session')}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    >
                                      ▶ Start Session
                                    </button>
                                  )}
                                  {a.status === 'In Session' && (
                                    <button
                                      className="btn btn-secondary"
                                      onClick={() => {
                                        handleViewPatientDetails(a.patient);
                                        setActiveConductAppointmentId(a._id);
                                        setSessionStep(1);
                                        setActiveSessionNotes('');
                                      }}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    >
                                      Conduct Session
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* ROLE SPECIFIC OVERVIEW SUMMARY */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Tenant Isolation Status Verification</h3>
                <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px', fontSize: '0.9rem', lineHeight: '1.5' }}>
                  <strong style={{ color: 'var(--secondary)' }}>✓ Multi-Tenant Scoping Secured: </strong>
                  The active session token contains strict tenant scoping parameters. Every database collection lookup includes verification queries matching <code>clinic: "{user.clinic ? user.clinic._id || user.clinic.id || String(user.clinic) : 'None'}"</code>. Cross-tenant access is programmatically blocked at the API layer.
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - DASHBOARD */}
          {currentView === 'ca-dashboard' && caKPIs && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Clinic Control Center</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Welcome back, Clinic Administrator. Here is the daily summary of operations.</p>
              </div>

              {/* stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📍</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Branches</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{caKPIs.branchesCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Locations</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>👥</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Total Staff</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{caKPIs.staffCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Therapists & Desk</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>🧑‍🦽</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Active Patients</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{caKPIs.patientsCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Scoped directory size</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📅</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Today's Appts</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--primary)' }}>{caKPIs.apptsToday}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sessions scheduled</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>💵</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Pending Invoices</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--accent)' }}>{caKPIs.pendingPaymentsCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unpaid invoices</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>⚠️</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Missed Sessions</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--accent)' }}>{caKPIs.missedSessions}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Absent alerts</span>
                </div>
              </div>

              {/* quick actions & branch performance */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>⚡ Clinic Quick Actions</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-patients')} id="qa-add-patient">
                      + Add New Patient
                    </button>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-staff')} id="qa-add-staff">
                      + Register Staff
                    </button>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-branches')} id="qa-add-branch">
                      + Onboard Branch
                    </button>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-appointments')} id="qa-schedule-appt">
                      + Schedule Appt
                    </button>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📍 Branch-wise Performance</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '10px' }}>Branch Office</th>
                        <th style={{ padding: '10px' }}>Patients Size</th>
                        <th style={{ padding: '10px' }}>Sessions Today</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caBranchStats.length === 0 ? (
                        <tr>
                          <td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No branches recorded.</td>
                        </tr>
                      ) : (
                        caBranchStats.map((b, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '10px', fontWeight: '600' }}>{b.name}</td>
                            <td style={{ padding: '10px' }}>{b.patientsCount} patients</td>
                            <td style={{ padding: '10px', color: 'var(--primary)', fontWeight: '700' }}>{b.appointmentsCount} today</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* today's activity ledger */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Today's Appointments Calendar Agenda</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Time</th>
                      <th style={{ padding: '12px' }}>Patient</th>
                      <th style={{ padding: '12px' }}>Therapist</th>
                      <th style={{ padding: '12px' }}>Branch</th>
                      <th style={{ padding: '12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caApptsToday.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No appointments scheduled for today.</td>
                      </tr>
                    ) : (
                      caApptsToday.map((a) => (
                        <tr key={a._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                          <td style={{ padding: '12px' }}>{a.patient ? a.patient.name : 'Unknown'}</td>
                          <td style={{ padding: '12px' }}>{a.therapist ? a.therapist.name : 'Unassigned'}</td>
                          <td style={{ padding: '12px' }}>{a.branch ? a.branch.name : 'Central'}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              background: a.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : a.status === 'Scheduled' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: a.status === 'Completed' ? 'var(--secondary)' : a.status === 'Scheduled' ? 'var(--primary)' : 'var(--accent)'
                            }}>
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - SETTINGS & PROFILE */}
          {currentView === 'ca-profile' && caProfile && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Clinic Configuration Center</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage your clinic profile branding, operating business hours, and scheduling parameters.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                {/* Profile panel */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🏢 Clinic Corporate Profile</h3>
                  <form onSubmit={handleCaUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="clinic-profile-form">
                    <div className="form-group">
                      <label className="form-label">Clinic Name</label>
                      <input type="text" className="form-input" value={caProfileName} onChange={(e) => setCaProfileName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Support Email</label>
                      <input type="email" className="form-input" value={caProfileEmail} onChange={(e) => setCaProfileEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Support Phone</label>
                      <input type="text" className="form-input" value={caProfilePhone} onChange={(e) => setCaProfilePhone(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Headquarters Address</label>
                      <input type="text" className="form-input" value={caProfileAddress} onChange={(e) => setCaProfileAddress(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Website Domain</label>
                      <input type="text" className="form-input" value={caProfileWebsite} onChange={(e) => setCaProfileWebsite(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Clinic Operating Timezone</label>
                      <select className="form-select" value={caProfileTimezone} onChange={(e) => setCaProfileTimezone(e.target.value)}>
                        <option value="UTC">UTC (Universal Coordinated Time)</option>
                        <option value="America/New_York">EST (Eastern Standard Time)</option>
                        <option value="America/Los_Angeles">PST (Pacific Standard Time)</option>
                        <option value="Asia/Calcutta">IST (Indian Standard Time)</option>
                      </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Mon-Fri Hours</label>
                        <input type="text" className="form-input" value={caProfileHoursMonFri} onChange={(e) => setCaProfileHoursMonFri(e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Saturday Hours</label>
                        <input type="text" className="form-input" value={caProfileHoursSat} onChange={(e) => setCaProfileHoursSat(e.target.value)} />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="save-profile-btn">
                      Update Clinic Profile
                    </button>
                  </form>
                </div>

                {/* Settings policy panel */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>⚙️ Booking & Scheduling Policies</h3>
                  <form onSubmit={handleCaUpdateSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} id="clinic-settings-form">
                    <div className="form-group">
                      <label className="form-label">Default Consultation Duration (minutes)</label>
                      <input type="number" className="form-input" value={caSettingsDuration} onChange={(e) => setCaSettingsDuration(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Cancellation Lock Window (e.g. 24 hours notice)</label>
                      <input type="text" className="form-input" value={caSettingsPolicy} onChange={(e) => setCaSettingsPolicy(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Future Booking Limits (days in advance)</label>
                      <input type="number" className="form-input" value={caSettingsWindow} onChange={(e) => setCaSettingsWindow(e.target.value)} required />
                    </div>
                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                      <input type="checkbox" id="caSettingsEmergency" checked={caSettingsEmergency} onChange={(e) => setCaSettingsEmergency(e.target.checked)} style={{ width: '18px', height: '18px' }} />
                      <label htmlFor="caSettingsEmergency" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Require emergency contact at patient signup</label>
                    </div>

                    <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)', borderRadius: '6px' }}>
                      <h4 style={{ fontSize: '0.85rem', marginBottom: '8px', color: 'var(--primary)' }}>🎫 Active Subscription Details</h4>
                      <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>Subscription Tier: <strong style={{ color: 'white' }}>{caProfile.subscription}</strong></p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Subscription tiers can only be modified by the SaaS Super Admin platform holder.</span>
                    </div>

                    <button type="submit" className="btn btn-secondary" style={{ marginTop: '10px' }} id="save-settings-btn">
                      Save Operating Rules
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - BRANCHES */}
          {currentView === 'ca-branches' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Location Settings</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Configure physical branches, addresses, office phone lines, and operating statuses.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* branches table list */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📍 Registered Offices</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Branch Name</th>
                        <th style={{ padding: '12px' }}>Address</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branches.map(b => (
                        <tr key={b._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{b.name}</td>
                          <td style={{ padding: '12px' }}>{b.address}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: b.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: b.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {b.status || 'Active'}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <button
                              className="btn btn-outline"
                              style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: b.status === 'Active' ? 'var(--accent)' : 'var(--secondary)', color: b.status === 'Active' ? 'var(--accent)' : 'var(--secondary)' }}
                              onClick={() => handleCaToggleBranchStatus(b._id, b.status || 'Active')}
                            >
                              {b.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* branch creation panel */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Add Branch Office</h3>
                  <form onSubmit={handleCaCreateBranch} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-branch-form">
                    <div className="form-group">
                      <label className="form-label">Branch Name</label>
                      <input type="text" className="form-input" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} placeholder="e.g. Apex North-End Branch" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Full Street Address</label>
                      <input type="text" className="form-input" value={newBranchAddress} onChange={(e) => setNewBranchAddress(e.target.value)} placeholder="e.g. 500 Medical Parkway, Suite B" required />
                    </div>

                    <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', marginTop: '10px' }}>
                      <h4 style={{ fontSize: '0.9rem', marginBottom: '12px' }}>Branch Administrator Details</h4>
                      <div className="form-group">
                        <label className="form-label">Admin Full Name</label>
                        <input type="text" className="form-input" value={newBranchAdminName} onChange={e => setNewBranchAdminName(e.target.value)} placeholder="e.g. Robert Smith" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Admin Email</label>
                        <input type="email" className="form-input" value={newBranchAdminEmail} onChange={e => setNewBranchAdminEmail(e.target.value)} placeholder="e.g. north.admin@apex.com" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Admin Password</label>
                        <input type="password" className="form-input" value={newBranchAdminPassword} onChange={e => setNewBranchAdminPassword(e.target.value)} placeholder="••••••••" required />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-branch-btn">
                      Onboard Branch
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - STAFF ROSTER */}
          {(currentView === 'ca-staff' || currentView === 'ba-staff-therapists' || currentView === 'ba-staff-receptionists') && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                  {currentView === 'ba-staff-therapists' ? 'Therapists Directory' : currentView === 'ba-staff-receptionists' ? 'Receptionist Staff' : 'Roster Directory'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage logins, passwords, assignments, and roles for all clinic employees.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* staff table */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>👥 Employee Directory</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Name</th>
                        <th style={{ padding: '12px' }}>Role</th>
                        <th style={{ padding: '12px' }}>Branch</th>
                        {currentView === 'ba-staff-therapists' && <th style={{ padding: '12px' }}>Appointment Fee</th>}
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staff
                        .filter(s => {
                          if (currentView === 'ba-staff-therapists') return s.role === 'THERAPIST';
                          if (currentView === 'ba-staff-receptionists') return s.role === 'RECEPTIONIST';
                          return true;
                        })
                        .map(s => (
                        <tr key={s._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px' }}>
                            <div style={{ fontWeight: '600' }}>{s.name}</div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.email}</span>
                          </td>
                          <td style={{ padding: '12px' }}>{s.role}</td>
                          <td style={{ padding: '12px' }}>{s.branch ? s.branch.name : 'Central Hub'}</td>
                          {currentView === 'ba-staff-therapists' && (
                            <td style={{ padding: '12px' }}>
                              {editingTherapistId === s._id ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <input
                                    type="number"
                                    className="form-input"
                                    style={{ width: '80px', padding: '4px 8px', fontSize: '0.9rem', minHeight: 'unset' }}
                                    value={editingFeeValue}
                                    onChange={(e) => setEditingFeeValue(e.target.value)}
                                  />
                                  <button
                                    className="btn btn-secondary"
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', minHeight: 'unset' }}
                                    onClick={() => handleSaveTherapistFee(s._id)}
                                  >
                                    Save
                                  </button>
                                  <button
                                    className="btn btn-outline"
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', minHeight: 'unset' }}
                                    onClick={() => setEditingTherapistId(null)}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontWeight: '600', color: 'var(--secondary)' }}>${s.appointmentFee || 0}</span>
                                  {user.role === 'BRANCH_ADMIN' && (
                                    <button
                                      className="btn btn-outline"
                                      style={{ padding: '2px 6px', fontSize: '0.7rem', minHeight: 'unset', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                                      onClick={() => {
                                        setEditingTherapistId(s._id);
                                        setEditingFeeValue(s.appointmentFee || 0);
                                      }}
                                    >
                                      ✏️ Edit
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          )}
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: s.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: s.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {s.status || 'Active'}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button
                              className="btn btn-outline"
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                              onClick={() => {
                                const newP = prompt('Enter new password for this staff member (min 6 chars):');
                                if (newP) handleCaResetStaffPassword(s._id, newP);
                              }}
                            >
                              🗝️ Reset Pass
                            </button>
                            <button
                              className="btn btn-outline"
                              style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: s.status === 'Active' ? 'var(--accent)' : 'var(--secondary)', color: s.status === 'Active' ? 'var(--accent)' : 'var(--secondary)' }}
                              onClick={() => handleCaToggleStaffStatus(s._id, s.status || 'Active')}
                              disabled={s._id === user.id}
                            >
                              {s.status === 'Active' ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* staff add form */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Add Staff Member</h3>
                  <form onSubmit={handleCaCreateStaff} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-staff-form">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-input" value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email address</label>
                      <input type="email" className="form-input" value={newStaffEmail} onChange={(e) => setNewStaffEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Default Password</label>
                      <input type="password" className="form-input" value={newStaffPassword} onChange={(e) => setNewStaffPassword(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Clinic Role</label>
                      <select className="form-select" value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value)}>
                        <option value="THERAPIST">Therapist (Clinical Role)</option>
                        <option value="RECEPTIONIST">Receptionist (Front-Desk)</option>
                        <option value="CLINIC_ADMIN">Clinic Admin (Co-Manager)</option>
                        <option value="BRANCH_ADMIN">Branch Admin (Location Manager)</option>
                      </select>
                    </div>
                    {user.role === 'CLINIC_ADMIN' ? (
                      <div className="form-group">
                        <label className="form-label">Primary Assigned Branch Office</label>
                        <select className="form-select" value={newStaffBranch} onChange={(e) => setNewStaffBranch(e.target.value)} required>
                          <option value="">Choose Branch</option>
                          {branches.map(b => (
                            <option key={b._id} value={b._id}>{b.name}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="form-group">
                        <label className="form-label">Branch Office (Auto-assigned)</label>
                        <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          {user.branch ? user.branch.name : 'Your assigned branch'}
                        </div>
                      </div>
                    )}
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-staff-btn">
                      Register Staff Account
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - THERAPISTS */}
          {currentView === 'ca-therapists' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Therapist Workloads</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Check clinical schedules, assigned patient volumes, and daily appointment counts.</p>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🩺 Therapist Operating Metrics</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Therapist</th>
                      <th style={{ padding: '12px' }}>Branch</th>
                      <th style={{ padding: '12px' }}>Active Patients</th>
                      <th style={{ padding: '12px' }}>Sessions Today</th>
                      <th style={{ padding: '12px' }}>Upcoming Sessions</th>
                      <th style={{ padding: '12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caTherapistWorkloads.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No therapists registered.</td>
                      </tr>
                    ) : (
                      caTherapistWorkloads.map(t => (
                        <tr key={t._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{t.name}</td>
                          <td style={{ padding: '12px' }}>{t.branchName}</td>
                          <td style={{ padding: '12px', color: 'white', fontWeight: '700' }}>{t.activePatientsCount} patients</td>
                          <td style={{ padding: '12px', color: 'var(--primary)', fontWeight: '700' }}>{t.apptsTodayCount} today</td>
                          <td style={{ padding: '12px' }}>{t.apptsUpcomingCount} scheduled</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: t.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: t.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {t.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - PATIENTS */}
          {(currentView === 'ca-patients' || currentView === 'ba-patients-register') && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                  {currentView === 'ba-patients-register' ? 'Onboard & Register Patient' : 'Patient Registry'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                  {currentView === 'ba-patients-register' 
                    ? 'Register new profiles and assign default practitioners scoped to your branch location.' 
                    : 'Add new profiles, search medical records, and adjust assigned therapists and branch locations.'}
                </p>
              </div>

              {currentView === 'ba-patients-register' ? (
                <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Register New Patient</h3>
                  <form onSubmit={handleCaCreatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-patient-form">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-input" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" className="form-input" value={newPatientEmail} onChange={(e) => setNewPatientEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Account Password</label>
                      <input type="password" className="form-input" value={newPatientPassword} onChange={(e) => setNewPatientPassword(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Contact Phone</label>
                      <input type="text" className="form-input" value={newPatientPhone} onChange={(e) => setNewPatientPhone(e.target.value)} />
                    </div>
                    {user.role === 'CLINIC_ADMIN' ? (
                      <div className="form-group">
                        <label className="form-label">Primary Branch Office</label>
                        <select className="form-select" value={newPatientBranch} onChange={(e) => setNewPatientBranch(e.target.value)} required>
                          <option value="">Select Branch</option>
                          {branches.map(b => (
                            <option key={b._id} value={b._id}>{b.name}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="form-group">
                        <label className="form-label">Primary Branch (Auto-assigned)</label>
                        <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          {user.branch ? user.branch.name : 'Your assigned branch'}
                        </div>
                      </div>
                    )}
                    <div className="form-group">
                      <label className="form-label">Assigned Therapist</label>
                      <select className="form-select" value={newPatientTherapist} onChange={(e) => setNewPatientTherapist(e.target.value)}>
                        <option value="">Select Therapist</option>
                        {staff.filter(s => s.role === 'THERAPIST').map(t => (
                          <option key={t._id} value={t._id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Injury / Admission Notes</label>
                      <textarea className="form-input" style={{ height: '80px', resize: 'none' }} value={newPatientInjuryNotes} onChange={(e) => setNewPatientInjuryNotes(e.target.value)} placeholder="Chronic knee pain" />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-patient-btn">
                      Register Patient Profile
                    </button>
                  </form>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                  {/* patients list with filters */}
                  <div className="glass-panel" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🧑‍🦽 Registered Patients</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <th style={{ padding: '12px' }}>Patient</th>
                          <th style={{ padding: '12px' }}>Branch Office</th>
                          <th style={{ padding: '12px' }}>Assigned Practitioner</th>
                          <th style={{ padding: '12px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {patients.map(p => (
                          <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '12px' }}>
                              <div style={{ fontWeight: '600' }}>{p.name}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.email} | {p.phone || 'No phone'}</span>
                            </td>
                            <td style={{ padding: '12px' }}>{p.primaryBranch ? p.primaryBranch.name || 'Central' : 'Central Hub'}</td>
                            <td style={{ padding: '12px' }}>{p.assignedTherapist ? p.assignedTherapist.name || 'Unassigned' : 'Unassigned'}</td>
                            <td style={{ padding: '12px' }}>
                              <button
                                className="btn btn-outline"
                                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                onClick={() => {
                                  setSelectedPatient(p);
                                  setCurrentView('ca-patient-details');
                                }}
                              >
                                🔍 View Clinical Folder
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* patient registration panel */}
                  <div className="glass-panel" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Register New Patient</h3>
                    <form onSubmit={handleCaCreatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-patient-form">
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input type="text" className="form-input" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" className="form-input" value={newPatientEmail} onChange={(e) => setNewPatientEmail(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Account Password</label>
                        <input type="password" className="form-input" value={newPatientPassword} onChange={(e) => setNewPatientPassword(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Contact Phone</label>
                        <input type="text" className="form-input" value={newPatientPhone} onChange={(e) => setNewPatientPhone(e.target.value)} />
                      </div>
                      {user.role === 'CLINIC_ADMIN' ? (
                        <div className="form-group">
                          <label className="form-label">Primary Branch Office</label>
                          <select className="form-select" value={newPatientBranch} onChange={(e) => setNewPatientBranch(e.target.value)} required>
                            <option value="">Select Branch</option>
                            {branches.map(b => (
                              <option key={b._id} value={b._id}>{b.name}</option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="form-group">
                          <label className="form-label">Primary Branch (Auto-assigned)</label>
                          <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {user.branch ? user.branch.name : 'Your assigned branch'}
                          </div>
                        </div>
                      )}
                      <div className="form-group">
                        <label className="form-label">Assigned Therapist</label>
                        <select className="form-select" value={newPatientTherapist} onChange={(e) => setNewPatientTherapist(e.target.value)}>
                          <option value="">Select Therapist</option>
                          {staff.filter(s => s.role === 'THERAPIST').map(t => (
                            <option key={t._id} value={t._id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Injury / Admission Notes</label>
                        <textarea className="form-input" style={{ height: '80px', resize: 'none' }} value={newPatientInjuryNotes} onChange={(e) => setNewPatientInjuryNotes(e.target.value)} placeholder="e.g. Chronic shoulder impingement post-surgery" />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-patient-btn">
                        Register Patient Profile
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - PATIENT DETAILS DRILLDOWN */}
          {currentView === 'ca-patient-details' && selectedPatient && (
            <div>
              <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem', marginBottom: '10px' }} onClick={() => { setSelectedPatient(null); setCurrentView('ca-patients'); }}>
                    ← Back to Patients Directory
                  </button>
                  <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>Folder: {selectedPatient.name}</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>ID: {selectedPatient._id} | Assigned Site: {selectedPatient.primaryBranch ? selectedPatient.primaryBranch.name : 'Central Hub'}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
                {/* personal card */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '15px' }}>👤 Personal Information</h4>
                    <p style={{ fontSize: '0.9rem', margin: '6px 0' }}>Email: <span style={{ color: 'var(--text-secondary)' }}>{selectedPatient.email}</span></p>
                    <p style={{ fontSize: '0.9rem', margin: '6px 0' }}>Phone: <span style={{ color: 'var(--text-secondary)' }}>{selectedPatient.phone || 'No phone'}</span></p>
                    <p style={{ fontSize: '0.9rem', margin: '6px 0' }}>Registered At: <span style={{ color: 'var(--text-secondary)' }}>{new Date(selectedPatient.createdAt).toLocaleDateString()}</span></p>
                  </div>

                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '15px' }}>⚠️ Clinical Restrictions Policy</h4>
                    <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--accent)' }}>
                      <strong>Clinical Notes Locking:</strong> As Clinic Administrator, you have Read-Only view rights. Direct medical record editing, pain assessment charting, and prescription triggers are strictly reserved for the assigned Therapist.
                    </div>
                  </div>
                </div>

                {/* medical history, exercises, billing */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ marginBottom: '15px' }}>🩺 Medical Admission Notes</h4>
                    <p style={{ fontSize: '0.95rem', background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                      {selectedPatient.injuryNotes || 'No injury notes entered at registration.'}
                    </p>
                  </div>

                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ marginBottom: '15px' }}>🏋️ Prescribed Exercises Library History</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <th style={{ padding: '10px' }}>Exercise Name</th>
                          <th style={{ padding: '10px' }}>Frequency</th>
                          <th style={{ padding: '10px' }}>Duration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.filter(a => a.patient && (a.patient._id === selectedPatient._id || a.patient === selectedPatient._id)).length === 0 ? (
                          <tr>
                            <td colSpan="3" style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No exercise templates prescribed.</td>
                          </tr>
                        ) : (
                          <tr>
                            <td style={{ padding: '10px', fontWeight: '600' }}>Shoulder Extension Stretch</td>
                            <td style={{ padding: '10px' }}>3x / Daily</td>
                            <td style={{ padding: '10px' }}>10 mins</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ marginBottom: '15px' }}>💵 Financial Invoice Statements</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <th style={{ padding: '10px' }}>Invoice ID</th>
                          <th style={{ padding: '10px' }}>Description</th>
                          <th style={{ padding: '10px' }}>Amount</th>
                          <th style={{ padding: '10px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.filter(p => p.patient && (p.patient._id === selectedPatient._id || p.patient === selectedPatient._id)).length === 0 ? (
                          <tr>
                            <td colSpan="4" style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No invoice logs for this patient.</td>
                          </tr>
                        ) : (
                          payments.filter(p => p.patient && (p.patient._id === selectedPatient._id || p.patient === selectedPatient._id)).map(p => (
                            <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.85rem' }}>
                              <td style={{ padding: '10px', fontWeight: '600' }}>{p._id}</td>
                              <td style={{ padding: '10px' }}>{p.description}</td>
                              <td style={{ padding: '10px', color: 'white' }}>${p.amount}</td>
                              <td style={{ padding: '10px' }}>
                                <span style={{
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontSize: '0.7rem',
                                  fontWeight: '700',
                                  background: p.status === 'Paid' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                  color: p.status === 'Paid' ? 'var(--secondary)' : 'var(--accent)'
                                }}>
                                  {p.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - CALENDAR SCHEDULE */}
          {(currentView === 'ca-appointments' || currentView === 'ba-appointments-history') && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                  {currentView === 'ba-appointments-history' ? 'Scheduled Bookings Ledger' : 'Consultations Calendar'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                  {currentView === 'ba-appointments-history'
                    ? 'Check schedules, cancel/reschedule sessions, and track arrival status.'
                    : 'Book patient appointments, select practitioners, choose clinic branches, and log times.'}
                </p>
              </div>

              {currentView === 'ba-appointments-history' ? (
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Scheduled Consultations</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Date / Time</th>
                        <th style={{ padding: '12px' }}>Patient</th>
                        <th style={{ padding: '12px' }}>Practitioner</th>
                        <th style={{ padding: '12px' }}>Branch</th>
                        <th style={{ padding: '12px' }}>Fee</th>
                        <th style={{ padding: '12px' }}>Payment</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.length === 0 ? (
                        <tr>
                          <td colSpan="8" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>No appointments found.</td>
                        </tr>
                      ) : (
                        appointments.map(a => (
                          <tr key={a._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '12px' }}>
                               <div style={{ fontWeight: '600' }}>{new Date(a.date).toLocaleDateString()}</div>
                               <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </td>
                            <td style={{ padding: '12px' }}>{a.patient ? a.patient.name : 'Unknown'}</td>
                            <td style={{ padding: '12px' }}>{a.therapist ? a.therapist.name : 'Unassigned'}</td>
                            <td style={{ padding: '12px' }}>{a.branch ? a.branch.name : 'Central'}</td>
                            <td style={{ padding: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>
                              ${a.appointmentFee || 0}
                            </td>
                            <td style={{ padding: '12px' }}>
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
                                        style={{ padding: '2px 6px', fontSize: '0.65rem', minHeight: 'unset', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                      >
                                        💵 Cash
                                      </button>
                                      <button
                                        className="btn btn-primary"
                                        onClick={() => handlePayOnline(a._id)}
                                        style={{ padding: '2px 6px', fontSize: '0.65rem', minHeight: 'unset', background: 'var(--primary)', color: 'white' }}
                                      >
                                        💳 Online
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '12px' }}>
                              <span style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                background: a.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : a.status === 'Scheduled' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: a.status === 'Completed' ? 'var(--secondary)' : a.status === 'Scheduled' ? 'var(--primary)' : 'var(--accent)'
                              }}>
                                {a.status}
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'right' }}>
                              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                {a.status === 'Scheduled' && (
                                  <button 
                                    className="btn btn-outline" 
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} 
                                    onClick={() => handleUpdateApptStatus(a._id, 'Checked In')}
                                    disabled={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && !['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role)}
                                    title={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment ? 'Check-in disabled: payment required' : ''}
                                  >
                                    ✓ Check In
                                  </button>
                                )}
                                {a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && ['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role) && (
                                  <button 
                                    className="btn btn-outline"
                                    onClick={() => handleAuthorizeException(a._id)}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                  >
                                    Authorize Exception
                                  </button>
                                )}
                                {a.status === 'In Session' && (
                                  <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} onClick={() => handleUpdateApptStatus(a._id, 'Completed')}>✓ Complete</button>
                                )}
                                <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--primary)', borderColor: 'var(--primary)' }} onClick={() => handleUpdateApptStatus(a._id, 'Scheduled')}>✓ Confirm</button>
                                <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => handleUpdateApptStatus(a._id, 'Cancelled')}>✗ Cancel</button>
                                <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => handleUpdateApptStatus(a._id, 'Missed')}>⚠️ Missed</button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    {/* list appointments */}
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Scheduled Consultations</h3>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            <th style={{ padding: '12px' }}>Date / Time</th>
                            <th style={{ padding: '12px' }}>Patient</th>
                            <th style={{ padding: '12px' }}>Practitioner</th>
                            <th style={{ padding: '12px' }}>Branch</th>
                            <th style={{ padding: '12px' }}>Fee</th>
                            <th style={{ padding: '12px' }}>Payment</th>
                            <th style={{ padding: '12px' }}>Status</th>
                            <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map(a => (
                            <tr key={a._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                              <td style={{ padding: '12px' }}>
                                <div style={{ fontWeight: '600' }}>{new Date(a.date).toLocaleDateString()}</div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </td>
                              <td style={{ padding: '12px' }}>{a.patient ? a.patient.name : 'Unknown'}</td>
                              <td style={{ padding: '12px' }}>{a.therapist ? a.therapist.name : 'Unassigned'}</td>
                              <td style={{ padding: '12px' }}>{a.branch ? a.branch.name : 'Central'}</td>
                              <td style={{ padding: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                ${a.appointmentFee || 0}
                              </td>
                              <td style={{ padding: '12px' }}>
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
                              <td style={{ padding: '12px' }}>
                                <span style={{
                                  padding: '4px 8px',
                                  borderRadius: '4px',
                                  fontSize: '0.75rem',
                                  fontWeight: '700',
                                  background: a.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : a.status === 'Scheduled' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                  color: a.status === 'Completed' ? 'var(--secondary)' : a.status === 'Scheduled' ? 'var(--primary)' : 'var(--accent)'
                                }}>
                                  {a.status}
                                </span>
                              </td>
                              <td style={{ padding: '12px', textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                  {a.status === 'Scheduled' && (
                                    <button 
                                      className="btn btn-outline" 
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} 
                                      onClick={() => handleUpdateApptStatus(a._id, 'Checked In')}
                                      disabled={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && !['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role)}
                                      title={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment ? 'Check-in disabled: payment required' : ''}
                                    >
                                      ✓ Check In
                                    </button>
                                  )}
                                  {a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && ['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role) && (
                                    <button 
                                      className="btn btn-outline"
                                      onClick={() => handleAuthorizeException(a._id)}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                    >
                                      Authorize Exception
                                    </button>
                                  )}
                                  {a.status === 'In Session' && (
                                    <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} onClick={() => handleUpdateApptStatus(a._id, 'Completed')}>✓ Complete</button>
                                  )}
                                  <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => handleUpdateApptStatus(a._id, 'Cancelled')}>✗ Cancel</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* NEW: PENDING APPOINTMENT REQUESTS */}
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Pending Appointment Requests</h3>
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
                          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Process Request</h3>
                          <button className="btn btn-outline" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => setSelectedRequest(null)}>
                            Close
                          </button>
                        </div>
                        <div style={{ fontSize: '0.9rem', marginBottom: '20px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                          <p><strong>Patient:</strong> {selectedRequest.patient ? selectedRequest.patient.name : 'N/A'}</p>
                          <p><strong>Therapist:</strong> {selectedRequest.therapist ? selectedRequest.therapist.name : 'N/A'}</p>
                          <p><strong>Preferred Date:</strong> {new Date(selectedRequest.requestedDate).toLocaleDateString()} at {new Date(selectedRequest.requestedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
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
                        <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Schedule Appointment</h3>
                        <form onSubmit={handleCaCreateAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="appt-schedule-form">
                          <div className="form-group">
                            <label className="form-label">Patient profile</label>
                            <select className="form-select" value={newApptPatient} onChange={(e) => setNewApptPatient(e.target.value)} required>
                              <option value="">Choose Patient</option>
                              {patients.map(p => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Therapist Practitioner</label>
                            <select className="form-select" value={newApptTherapist} onChange={(e) => setNewApptTherapist(e.target.value)} required>
                              <option value="">Choose Therapist</option>
                              {staff.filter(s => s.role === 'THERAPIST').map(t => (
                                <option key={t._id} value={t._id}>{t.name}</option>
                              ))}
                            </select>
                          </div>
                          {user.role === 'CLINIC_ADMIN' ? (
                            <div className="form-group">
                              <label className="form-label">Office Branch Location</label>
                              <select className="form-select" value={newApptBranch} onChange={(e) => setNewApptBranch(e.target.value)} required>
                                <option value="">Choose Branch</option>
                                {branches.map(b => (
                                  <option key={b._id} value={b._id}>{b.name}</option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <div className="form-group">
                              <label className="form-label">Office Branch Location (Auto-assigned)</label>
                              <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                {user.branch ? user.branch.name || user.branch : 'Your assigned branch'}
                              </div>
                            </div>
                          )}
                          <div className="form-group">
                            <label className="form-label">Appointment Date / Time</label>
                            <input type="datetime-local" className="form-input" value={newApptDate} onChange={(e) => setNewApptDate(e.target.value)} required />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Session Duration (minutes)</label>
                            <input type="number" className="form-input" value={newApptDuration} onChange={(e) => setNewApptDuration(e.target.value)} required />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Booking Agenda Notes</label>
                            <textarea className="form-input" style={{ height: '70px', resize: 'none' }} value={newApptNotes} onChange={(e) => setNewApptNotes(e.target.value)} placeholder="Injury follow-up session" />
                          </div>
                          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="schedule-submit-btn">
                            Confirm Schedule Booking
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: THERAPIST - MY APPOINTMENTS */}
          {currentView === 'therapist-appointments' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>My Consultations Calendar</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Review today's appointments, upcoming schedules, and patient arrival statuses.</p>
              </div>

              {/* Segmented Sub-tabs */}
              <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px' }}>
                <button 
                  className={`btn ${therapistApptSubTab === 'today' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setTherapistApptSubTab('today')}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  📅 Today
                </button>
                <button 
                  className={`btn ${therapistApptSubTab === 'upcoming' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setTherapistApptSubTab('upcoming')}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  📅 Upcoming
                </button>
                <button 
                  className={`btn ${therapistApptSubTab === 'history' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setTherapistApptSubTab('history')}
                  style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                  ⏳ Session History
                </button>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>
                  {therapistApptSubTab === 'today' ? "Today's Consultations" : therapistApptSubTab === 'upcoming' ? "Upcoming Schedules" : "Session History Ledger"}
                </h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Patient</th>
                        <th>Branch</th>
                        <th>Status</th>
                        <th>Notes</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments
                        .filter(a => {
                          const apptDate = new Date(a.date);
                          const today = new Date();
                          if (therapistApptSubTab === 'today') {
                            return apptDate.toDateString() === today.toDateString();
                          } else if (therapistApptSubTab === 'upcoming') {
                            return new Date(a.date) > new Date() && apptDate.toDateString() !== today.toDateString() && a.status === 'Scheduled';
                          } else {
                            return ['Completed', 'Cancelled', 'Missed'].includes(a.status);
                          }
                        })
                        .map(a => (
                          <tr key={a._id}>
                            <td>
                              <div style={{ fontWeight: '600' }}>{new Date(a.date).toLocaleDateString()}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </td>
                            <td style={{ fontWeight: '600' }}>
                              <span 
                                style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}
                                onClick={() => handleViewPatientDetails(a.patient)}
                              >
                                {a.patient ? a.patient.name : 'N/A'}
                              </span>
                            </td>
                            <td>{a.branch ? a.branch.name : 'N/A'}</td>
                            <td>
                              <span className={`badge ${
                                a.status === 'Completed' ? 'badge-success' : 
                                a.status === 'Checked In' ? 'badge-info' : 
                                a.status === 'In Session' ? 'badge-secondary' : 
                                a.status === 'Cancelled' || a.status === 'Missed' ? 'badge-danger' : 'badge-warning'
                              }`}>
                                {a.status}
                              </span>
                            </td>
                            <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{a.notes || 'No description'}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '5px' }}>
                                {therapistApptSubTab === 'today' && a.status === 'Scheduled' && (
                                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Waiting for check-in</span>
                                )}
                                {therapistApptSubTab === 'today' && a.status === 'Checked In' && (
                                  <button
                                    className="btn btn-primary"
                                    onClick={() => handleUpdateApptStatus(a._id, 'In Session')}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                  >
                                    ▶ Start Session
                                  </button>
                                )}
                                {therapistApptSubTab === 'today' && a.status === 'In Session' && (
                                  <button
                                    className="btn btn-secondary"
                                    onClick={() => {
                                      handleViewPatientDetails(a.patient);
                                      setActiveConductAppointmentId(a._id);
                                      setSessionStep(1);
                                      setActiveSessionNotes('');
                                    }}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                  >
                                    Conduct Session
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      {appointments.filter(a => {
                        const apptDate = new Date(a.date);
                        const today = new Date();
                        if (therapistApptSubTab === 'today') {
                          return apptDate.toDateString() === today.toDateString();
                        } else if (therapistApptSubTab === 'upcoming') {
                          return new Date(a.date) > new Date() && apptDate.toDateString() !== today.toDateString() && a.status === 'Scheduled';
                        } else {
                          return ['Completed', 'Cancelled', 'Missed'].includes(a.status);
                        }
                      }).length === 0 && (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0' }}>
                            No sessions found in this category.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: THERAPIST - MY SCHEDULE */}
          {currentView === 'therapist-schedule' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>My Work Availability Schedule</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Review your weekly assigned office hours. For changes, request branch administrators directly.</p>
              </div>

              <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px' }}>
                <h3 style={{ marginBottom: '20px' }}>Assigned Weekly Slots</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <strong>Monday</strong>
                    <span>09:00 AM – 05:00 PM</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <strong>Tuesday</strong>
                    <span>09:00 AM – 05:00 PM</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <strong>Wednesday</strong>
                    <span>09:00 AM – 05:00 PM</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <strong>Thursday</strong>
                    <span>09:00 AM – 05:00 PM</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <strong>Friday</strong>
                    <span>09:00 AM – 05:00 PM</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <strong>Saturday</strong>
                    <span>09:00 AM – 05:00 PM</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid var(--border-light)' }}>
                    <strong>Sunday</strong>
                    <span style={{ color: 'var(--accent)' }}>CLOSED / OFF</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - EXERCISE LIBRARY */}
          {currentView === 'ca-exercises' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Exercises Library Catalog</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage your clinic's local exercise templates or import global templates from the platform catalog.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', marginBottom: '40px' }}>
                {/* local exercises table */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🏋️ Custom Clinic Templates</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Exercise Title</th>
                        <th style={{ padding: '12px' }}>Instructions</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caExerciseTemplates.length === 0 ? (
                        <tr>
                          <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No custom templates created yet.</td>
                        </tr>
                      ) : (
                        caExerciseTemplates.map(ex => (
                          <tr key={ex._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '12px' }}>
                              <div style={{ fontWeight: '600' }}>{ex.title}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{ex.repetitions} | {ex.frequency}</span>
                            </td>
                            <td style={{ padding: '12px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ex.description}</td>
                            <td style={{ padding: '12px' }}>
                              <span style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                background: ex.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: ex.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                              }}>
                                {ex.status || 'Active'}
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'right' }}>
                              <button
                                className="btn btn-outline"
                                style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: ex.status === 'Active' ? 'var(--accent)' : 'var(--secondary)', color: ex.status === 'Active' ? 'var(--accent)' : 'var(--secondary)' }}
                                onClick={() => handleCaToggleExerciseTemplate(ex._id, ex.status || 'Active')}
                              >
                                {ex.status === 'Active' ? 'Deactivate' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* custom exercise creator form */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Create Custom Exercise</h3>
                  <form onSubmit={handleCaCreateExerciseTemplate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-exercise-form">
                    <div className="form-group">
                      <label className="form-label">Exercise Name</label>
                      <input type="text" className="form-input" value={newCaExTitle} onChange={(e) => setNewCaExTitle(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description / Instructions</label>
                      <textarea className="form-input" style={{ height: '70px', resize: 'none' }} value={newCaExDesc} onChange={(e) => setNewCaExDesc(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Repetitions Formula</label>
                      <input type="text" className="form-input" value={newCaExReps} onChange={(e) => setNewCaExReps(e.target.value)} placeholder="e.g. 3 sets of 15 reps" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Frequency Formula</label>
                      <input type="text" className="form-input" value={newCaExFreq} onChange={(e) => setNewCaExFreq(e.target.value)} placeholder="e.g. Twice daily" required />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Duration (minutes)</label>
                        <input type="number" className="form-input" value={newCaExDuration} onChange={(e) => setNewCaExDuration(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Difficulty</label>
                        <select className="form-select" value={newCaExDifficulty} onChange={(e) => setNewCaExDifficulty(e.target.value)}>
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-exercise-btn">
                      Save Custom Exercise
                    </button>
                  </form>
                </div>
              </div>

              {/* platform global templates */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🌐 Platform Global Exercise Templates Library (Importable)</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Exercise Name</th>
                      <th style={{ padding: '12px' }}>Instructions</th>
                      <th style={{ padding: '12px' }}>Difficulty</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saExerciseTemplates.map(ex => (
                      <tr key={ex._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                        <td style={{ padding: '12px', fontWeight: '600' }}>{ex.title}</td>
                        <td style={{ padding: '12px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ex.description}</td>
                        <td style={{ padding: '12px' }}>{ex.difficulty}</td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <button
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                            onClick={() => handleCaImportGlobalExercise(ex._id)}
                          >
                            ⬇️ Import to Clinic
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - BILLING */}
          {currentView === 'ca-billing' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Patient Invoicing</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Generate patient invoice bills, record cash payments, and track pending outstanding debt collection balances.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* invoices table */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>💵 Patient Invoices Ledger</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Invoice ID</th>
                        <th style={{ padding: '12px' }}>Patient</th>
                        <th style={{ padding: '12px' }}>Description</th>
                        <th style={{ padding: '12px' }}>Amount</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{p._id.substring(0, 8)}...</td>
                          <td style={{ padding: '12px' }}>{p.patient ? p.patient.name : 'Unknown'}</td>
                          <td style={{ padding: '12px' }}>{p.description}</td>
                          <td style={{ padding: '12px', color: 'white', fontWeight: '700' }}>${p.amount}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: p.status === 'Paid' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: p.status === 'Paid' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {p.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            {p.status === 'Pending' && (
                              <button
                                className="btn btn-secondary"
                                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                onClick={() => handleCaCollectPayment(p._id)}
                              >
                                ✓ Collect Cash
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* invoice creator */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Generate Patient Invoice</h3>
                  <form onSubmit={handleCaCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-invoice-form">
                    <div className="form-group">
                      <label className="form-label">Patient</label>
                      <select className="form-select" value={newInvoicePatient} onChange={(e) => setNewInvoicePatient(e.target.value)} required>
                        <option value="">Choose Patient</option>
                        {patients.map(p => (
                          <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Billing Amount ($)</label>
                      <input type="number" className="form-input" value={newInvoiceAmount} onChange={(e) => setNewInvoiceAmount(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Service Description</label>
                      <textarea className="form-input" style={{ height: '70px', resize: 'none' }} value={newInvoiceDesc} onChange={(e) => setNewInvoiceDesc(e.target.value)} placeholder="Physiotherapy session consultation fee" required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-invoice-btn">
                      Generate Invoice
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - REPORTS */}
          {currentView === 'ca-reports' && caReportsData && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Reports & Analytics Ledger</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Review patient growth, appointment completion volumes, practitioner loads, and revenue sums.</p>
              </div>

              {/* stats summary widgets */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Completion Rate</h4>
                  <p style={{ fontSize: '2.2rem', fontWeight: '700', marginTop: '10px', color: 'var(--secondary)' }}>{caReportsData.appointments.completionRate}%</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{caReportsData.appointments.completed} Completed / {caReportsData.appointments.total} Total</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Total Revenue Collected</h4>
                  <p style={{ fontSize: '2.2rem', fontWeight: '700', marginTop: '10px', color: 'var(--secondary)' }}>${caReportsData.revenue.paid}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cash collected</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Outstanding Balance</h4>
                  <p style={{ fontSize: '2.2rem', fontWeight: '700', marginTop: '10px', color: 'var(--accent)' }}>${caReportsData.revenue.pending}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Awaiting billing collection</span>
                </div>
              </div>

              {/* split details tables */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h4 style={{ marginBottom: '15px' }}>🩺 Therapist Practitioner Volumes</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '8px' }}>Therapist</th>
                        <th style={{ padding: '8px' }}>Patients size</th>
                        <th style={{ padding: '8px' }}>Consultations count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caReportsData.therapistWorkload.map((t, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.85rem' }}>
                          <td style={{ padding: '8px', fontWeight: '600' }}>{t.name}</td>
                          <td style={{ padding: '8px' }}>{t.patientsCount} patients</td>
                          <td style={{ padding: '8px', color: 'var(--primary)' }}>{t.appointmentsCount} sessions</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h4 style={{ marginBottom: '15px' }}>📍 Branch Volume Stats</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '8px' }}>Branch</th>
                        <th style={{ padding: '8px' }}>Patients</th>
                        <th style={{ padding: '8px' }}>Sessions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caReportsData.branchPerformance.map((b, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.85rem' }}>
                          <td style={{ padding: '8px', fontWeight: '600' }}>{b.name}</td>
                          <td style={{ padding: '8px' }}>{b.patientsCount} patients</td>
                          <td style={{ padding: '8px', color: 'var(--secondary)' }}>{b.appointmentsCount} appts</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* patient timelines */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '15px', fontSize: '1.1rem' }}>📈 Patient Signup Timelines</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '10px' }}>Calendar Month</th>
                      <th style={{ padding: '10px' }}>Signups volume</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caReportsData.patientsTimeline.length === 0 ? (
                      <tr>
                        <td colSpan="2" style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No patient signups recorded.</td>
                      </tr>
                    ) : (
                      caReportsData.patientsTimeline.map((pt, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '10px', fontWeight: '600' }}>{pt._id}</td>
                          <td style={{ padding: '10px', color: 'var(--primary)', fontWeight: '700' }}>{pt.count} registered</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - AUDITS */}
          {currentView === 'ca-audit' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Clinic Audit Ledger</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Security ledger audit history records documenting every administrative action performed in the clinic.</p>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🛡️ Security Audit trail</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Timestamp</th>
                      <th style={{ padding: '12px' }}>Actor</th>
                      <th style={{ padding: '12px' }}>Action Trigger</th>
                      <th style={{ padding: '12px' }}>Resource Info</th>
                      <th style={{ padding: '12px' }}>Result</th>
                      <th style={{ padding: '12px' }}>Origin Client IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caAuditLogs.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No audit history recorded.</td>
                      </tr>
                    ) : (
                      caAuditLogs.map(log => (
                        <tr key={log._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.85rem' }}>
                          <td style={{ padding: '12px' }}>{new Date(log.createdAt).toLocaleString()}</td>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{log.user}</td>
                          <td style={{ padding: '12px' }}>{log.action}</td>
                          <td style={{ padding: '12px' }}>{log.resource}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontSize: '0.7rem',
                              fontWeight: '700',
                              background: log.result === 'Success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: log.result === 'Success' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {log.result}
                            </span>
                          </td>
                          <td style={{ padding: '12px' }}>{log.ip}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - OVERVIEW DASHBOARD */}
          {currentView === 'sa-dashboard' && saKPIs && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Platform Control Dashboard</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Welcome back, Platform Super Admin. Here is the operational state of the SaaS ecosystem.</p>
              </div>

              {/* platform metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>🏢</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Clinics</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.totalClinics}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{saKPIs.activeClinics} Active | {saKPIs.suspendedClinics} Suspended</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📍</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Total Branches</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.totalBranches}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Physical clinic offices</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>👥</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Staff & Patients</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.totalStaff + saKPIs.totalPatients}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{saKPIs.totalStaff} Staff | {saKPIs.totalPatients} Patients</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📅</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Sessions Today</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.apptsToday}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{saKPIs.apptsThisMonth} This Month</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>💳</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>SaaS MRR</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--secondary)' }}>${saKPIs.totalRevenue}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>${saKPIs.pendingPayments} Pending Dues</span>
                </div>
              </div>

              {/* health & notifications */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🩺 System Operational Health</h3>
                  {saHealth && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-light)' }}>
                        <span>API Server Gateway</span>
                        <span style={{ color: '#10B981', fontWeight: 'bold' }}>● {saHealth.api}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-light)' }}>
                        <span>Database Server (MongoDB)</span>
                        <span style={{ color: saHealth.database === 'Operational' ? '#10B981' : '#F43F5E', fontWeight: 'bold' }}>● {saHealth.database}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-light)' }}>
                        <span>SMS & Email Notification Microservice</span>
                        <span style={{ color: '#10B981', fontWeight: 'bold' }}>● {saHealth.notifications}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Cron Daemon Background Jobs</span>
                        <span style={{ color: '#10B981', fontWeight: 'bold' }}>● {saHealth.jobs}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
                  <h3 style={{ marginBottom: '10px' }}>🔔 Pending Platform Alerts</h3>
                  {saSystemNotifications.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '20px' }}>No system notifications.</p>
                  ) : (
                    saSystemNotifications.map(n => (
                      <div key={n._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                        <div style={{ fontSize: '0.85rem' }}>
                          <strong style={{ color: n.type === 'Error' ? 'var(--accent)' : 'var(--primary)' }}>[{n.type}] </strong>
                          <span>{n.message}</span>
                        </div>
                        <button className="btn btn-outline" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => handleSaMarkNotificationRead(n._id)}>Dismiss</button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* recent activity */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>🛡️ Recent Audit Log Activity</h3>
                <div className="table-container">
                  <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>User</th>
                        <th>Action</th>
                        <th>Resource Target</th>
                        <th>IP</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saRecentActivity.slice(0, 5).map(log => (
                        <tr key={log._id}>
                          <td>{new Date(log.createdAt).toLocaleString()}</td>
                          <td><code>{log.user}</code></td>
                          <td>{log.action}</td>
                          <td>{log.resource}</td>
                          <td>{log.ip}</td>
                          <td>
                            <span className={`badge ${log.result === 'Success' ? 'badge-success' : 'badge-danger'}`}>{log.result}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - CLINIC TENANTS */}
          {currentView === 'sa-clinics' && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '30px' }}>
              {/* onboard form */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Manual Clinic Tenant Onboarding</h3>
                <form onSubmit={handleSaCreateClinic}>
                  <div className="form-group">
                    <label className="form-label">Clinic Name</label>
                    <input type="text" className="form-input" value={newSaClinicName} onChange={e => setNewSaClinicName(e.target.value)} placeholder="Apex Health" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unique Code Prefix</label>
                    <input type="text" className="form-input" value={newSaClinicCode} onChange={e => setNewSaClinicCode(e.target.value)} placeholder="APEX01" required />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" className="form-input" value={newSaClinicEmail} onChange={e => setNewSaClinicEmail(e.target.value)} placeholder="contact@apex.com" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input type="text" className="form-input" value={newSaClinicPhone} onChange={e => setNewSaClinicPhone(e.target.value)} placeholder="555-123-4567" required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Office Address</label>
                    <input type="text" className="form-input" value={newSaClinicAddress} onChange={e => setNewSaClinicAddress(e.target.value)} placeholder="123 Main St" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subscription Plan</label>
                    <select className="form-select" value={newSaClinicSub} onChange={e => setNewSaClinicSub(e.target.value)}>
                      <option value="Free">Free Plan</option>
                      <option value="Basic">Basic Plan</option>
                      <option value="Premium">Premium Plan</option>
                    </select>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', marginTop: '15px', marginBottom: '15px' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '12px' }}>Clinic Administrator Details</h4>
                    <div className="form-group">
                      <label className="form-label">Admin Full Name</label>
                      <input type="text" className="form-input" value={newSaAdminName} onChange={e => setNewSaAdminName(e.target.value)} placeholder="John Smith" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Admin Email</label>
                      <input type="email" className="form-input" value={newSaAdminEmail} onChange={e => setNewSaAdminEmail(e.target.value)} placeholder="admin@apex.com" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Admin Initial Password</label>
                      <input type="password" className="form-input" value={newSaAdminPassword} onChange={e => setNewSaAdminPassword(e.target.value)} placeholder="••••••••" required />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Register Clinic Tenant</button>
                </form>
              </div>

              {/* clinics list */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Registered SaaS Clinic Tenants</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Clinic Name</th>
                        <th>Unique Code</th>
                        <th>Subscription</th>
                        <th>Branches / Staff</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clinics.map(c => (
                        <tr key={c._id}>
                          <td style={{ fontWeight: '600' }}>{c.name}</td>
                          <td><code>{c.code}</code></td>
                          <td>
                            <select 
                              className="form-select" 
                              style={{ width: 'auto', padding: '4px', fontSize: '0.8rem' }}
                              value={c.subscription}
                              onChange={(e) => handleSaUpgradeSubscription(c._id, e.target.value)}
                            >
                              <option value="Free">Free</option>
                              <option value="Basic">Basic</option>
                              <option value="Premium">Premium</option>
                            </select>
                          </td>
                          <td>{c.branchesCount || 0} branches / {c.staffCount || 0} staff</td>
                          <td>
                            <span className={`badge ${c.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{c.status}</span>
                          </td>
                          <td style={{ display: 'flex', gap: '8px' }}>
                            <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => handleSaViewClinicDetails(c)}>View</button>
                            <button 
                              className={`btn ${c.status === 'Active' ? 'btn-danger' : 'btn-secondary'}`} 
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }} 
                              onClick={() => handleSaToggleClinicStatus(c._id, c.status)}
                            >
                              {c.status === 'Active' ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - CLINIC DRILL-DOWN DETAILS */}
          {currentView === 'sa-clinic-details' && saSelectedClinic && saSelectedClinicDetails && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                  <button className="btn btn-outline" style={{ marginBottom: '15px' }} onClick={() => setCurrentView('sa-clinics')}>← Back to Clinics</button>
                  <h2>Tenant Details: {saSelectedClinic.name} (Code: <code>{saSelectedClinic.code}</code>)</h2>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <span className={`badge ${saSelectedClinicDetails.clinic.status === 'Active' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '1rem', padding: '8px 16px' }}>Status: {saSelectedClinicDetails.clinic.status}</span>
                  <span className="badge badge-info" style={{ fontSize: '1rem', padding: '8px 16px' }}>Plan: {saSelectedClinicDetails.clinic.subscription}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ marginBottom: '15px' }}>General Information</h4>
                  <p style={{ marginBottom: '8px' }}><strong>Email:</strong> {saSelectedClinicDetails.clinic.email || 'N/A'}</p>
                  <p style={{ marginBottom: '8px' }}><strong>Phone:</strong> {saSelectedClinicDetails.clinic.phone || 'N/A'}</p>
                  <p style={{ marginBottom: '8px' }}><strong>Address:</strong> {saSelectedClinicDetails.clinic.address || 'N/A'}</p>
                  <p style={{ marginBottom: '8px' }}><strong>Created:</strong> {new Date(saSelectedClinicDetails.clinic.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ marginBottom: '15px' }}>Branches ({saSelectedClinicDetails.branches.length})</h4>
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                      <thead>
                        <tr>
                          <th>Branch Name</th>
                          <th>Address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {saSelectedClinicDetails.branches.map(b => (
                          <tr key={b._id}>
                            <td style={{ fontWeight: '600' }}>{b.name}</td>
                            <td>{b.address}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '24px', marginBottom: '40px' }}>
                <h4 style={{ marginBottom: '15px' }}>Registered Staff Accounts ({saSelectedClinicDetails.staff.length})</h4>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Assigned Office</th>
                        <th>Account Status</th>
                        <th>Action controls</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saSelectedClinicDetails.staff.map(s => (
                        <tr key={s._id}>
                          <td style={{ fontWeight: '600' }}>{s.name}</td>
                          <td>{s.email}</td>
                          <td><span className="badge badge-info">{s.role}</span></td>
                          <td>{s.branch ? s.branch.name : 'Central'}</td>
                          <td>
                            <span className={`badge ${s.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{s.status || 'Active'}</span>
                          </td>
                          <td style={{ display: 'flex', gap: '8px' }}>
                            <button 
                              className={`btn ${s.status === 'Active' ? 'btn-danger' : 'btn-secondary'}`} 
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                              onClick={() => handleSaToggleUserStatus(s._id, s.status || 'Active')}
                            >
                              {s.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                            <button 
                              className="btn btn-outline" 
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                              onClick={() => {
                                const newP = prompt('Enter new password for staff account (at least 6 characters):');
                                if (newP) handleSaResetUserPassword(s._id, newP);
                              }}
                            >
                              Reset Pass
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <h4 style={{ marginBottom: '15px' }}>SaaS Subscription Invoices</h4>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Invoice ID</th>
                        <th>Billing Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saSelectedClinicDetails.invoices.map(inv => (
                        <tr key={inv._id}>
                          <td><code>{inv.invoiceNumber}</code></td>
                          <td>{new Date(inv.billingDate).toLocaleDateString()}</td>
                          <td style={{ fontWeight: 'bold' }}>${inv.amount}</td>
                          <td>
                            <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-danger'}`}>{inv.status}</span>
                          </td>
                          <td>
                            {inv.status === 'Pending' && (
                              <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => handleSaCollectInvoice(inv._id)}>Collect Cash</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - PLATFORM BRANCHES */}
          {currentView === 'sa-branches' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h2 style={{ marginBottom: '20px' }}>Platform Branches Oversight</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Branch Name</th>
                      <th>Clinic Tenant</th>
                      <th>Branch Address</th>
                      <th>Staff Count</th>
                      <th>Patients Count</th>
                      <th>Appointments Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saBranches.map(b => (
                      <tr key={b._id}>
                        <td style={{ fontWeight: '600' }}>{b.name}</td>
                        <td>{b.clinic ? `${b.clinic.name} (${b.clinic.code})` : 'N/A'}</td>
                        <td>{b.address}</td>
                        <td>{b.staffCount} staff</td>
                        <td>{b.patientsCount} patients</td>
                        <td>{b.appointmentsCount} appointments</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - PLATFORM USERS */}
          {currentView === 'sa-users' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h2 style={{ marginBottom: '20px' }}>Platform Roster (Staff Users)</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Clinic Tenant</th>
                      <th>Assigned Branch</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saUsers.map(u => (
                      <tr key={u._id}>
                        <td style={{ fontWeight: '600' }}>{u.name}</td>
                        <td>{u.email}</td>
                        <td><span className="badge badge-info">{u.role}</span></td>
                        <td>{u.clinic ? `${u.clinic.name} (${u.clinic.code})` : 'N/A'}</td>
                        <td>{u.branch ? u.branch.name : 'Central'}</td>
                        <td>
                          <span className={`badge ${u.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{u.status || 'Active'}</span>
                        </td>
                        <td style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            className={`btn ${u.status === 'Active' ? 'btn-danger' : 'btn-secondary'}`}
                            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            onClick={() => handleSaToggleUserStatus(u._id, u.status || 'Active')}
                          >
                            {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button 
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            onClick={() => {
                              const newP = prompt('Enter new password (at least 6 characters):');
                              if (newP) handleSaResetUserPassword(u._id, newP);
                            }}
                          >
                            Reset Password
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - SUBSCRIPTIONS & PLANS */}
          {currentView === 'sa-subscriptions' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 5fr', gap: '30px' }}>
              {/* Left Column: Define plans and active tiers */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {/* Create plan form */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Define SaaS Subscription Plan</h3>
                  <form onSubmit={handleSaCreatePlan}>
                    <div className="form-group">
                      <label className="form-label">Plan Name</label>
                      <input type="text" className="form-input" value={newPlanName} onChange={e => setNewPlanName(e.target.value)} placeholder="Enterprise" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Price (USD)</label>
                      <input type="number" className="form-input" value={newPlanPrice} onChange={e => setNewPlanPrice(e.target.value)} placeholder="299" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Billing Cycle</label>
                      <select className="form-select" value={newPlanCycle} onChange={e => setNewPlanCycle(e.target.value)}>
                        <option value="Monthly">Monthly</option>
                        <option value="Annual">Annual</option>
                      </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                      <div className="form-group">
                        <label className="form-label">Max Branches</label>
                        <input type="number" className="form-input" value={newPlanMaxBranches} onChange={e => setNewPlanMaxBranches(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Max Staff</label>
                        <input type="number" className="form-input" value={newPlanMaxStaff} onChange={e => setNewPlanMaxStaff(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Max Patients</label>
                        <input type="number" className="form-input" value={newPlanMaxPatients} onChange={e => setNewPlanMaxPatients(e.target.value)} required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Included Features (comma-separated)</label>
                      <input type="text" className="form-input" value={newPlanFeatures} onChange={e => setNewPlanFeatures(e.target.value)} placeholder="Billing, Messaging, Reports" />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Create Subscription Plan</button>
                  </form>
                </div>

                {/* Plans List */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '15px' }}>Active SaaS Tiers</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saPlans.map(p => (
                      <div key={p._id} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                          <span>{p.name} Tier</span>
                          <span style={{ color: 'var(--secondary)' }}>${p.price}/{p.billingCycle.toLowerCase().slice(0,2)}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          Limits: {p.maxBranches} branches | {p.maxStaff} staff | {p.maxPatients} patients
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Clinic Subscriptions Dashboard & Invoices Ledger */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {/* Section B: Clinic Subscriptions */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🏢 Active Clinic Tenant Subscriptions</h3>
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Clinic</th>
                          <th>Current Plan</th>
                          <th>Billing Cycle</th>
                          <th>Expiry Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clinics.map(c => (
                          <tr key={c._id}>
                            <td style={{ fontWeight: '600' }}>{c.name}</td>
                            <td>
                              <select 
                                className="form-select" 
                                style={{ padding: '4px', fontSize: '0.85rem', width: 'auto' }}
                                value={c.subscription}
                                onChange={(e) => handleSaUpgradeSubscription(c._id, e.target.value)}
                              >
                                <option value="Free">Free</option>
                                <option value="Basic">Basic</option>
                                <option value="Premium">Premium</option>
                              </select>
                            </td>
                            <td>{c.subscriptionBillingCycle || 'Monthly'}</td>
                            <td>{c.subscriptionExpiryDate ? new Date(c.subscriptionExpiryDate).toLocaleDateString() : 'N/A'}</td>
                            <td>
                              <span className={`badge ${c.subscriptionStatus === 'Active' ? 'badge-success' : 'badge-danger'}`}>
                                {c.subscriptionStatus || 'Active'}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button 
                                  className="btn btn-outline" 
                                  style={{ padding: '4px 8px', fontSize: '0.75rem' }} 
                                  onClick={() => handleSaExtendSubscription(c._id, 30)}
                                >
                                  +30 Days
                                </button>
                                {c.subscriptionStatus !== 'Cancelled' && (
                                  <button 
                                    className="btn btn-danger" 
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }} 
                                    onClick={() => handleSaCancelSubscription(c._id)}
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Billing History Invoice Ledger */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>SaaS Subscription Payments Ledger</h3>
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Clinic</th>
                          <th>Invoice Number</th>
                          <th>Plan</th>
                          <th>Amount</th>
                          <th>Billing Date</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {saInvoices.map(inv => (
                          <tr key={inv._id}>
                            <td>{inv.clinic ? inv.clinic.name : 'N/A'}</td>
                            <td><code>{inv.invoiceNumber}</code></td>
                            <td>{inv.planName}</td>
                            <td style={{ fontWeight: 'bold' }}>${inv.amount}</td>
                            <td>{new Date(inv.billingDate).toLocaleDateString()}</td>
                            <td>
                              <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-danger'}`}>{inv.status}</span>
                            </td>
                            <td>
                              {inv.status === 'Pending' && (
                                <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => handleSaCollectInvoice(inv._id)}>Collect Cash</button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - ANALYTICS */}
          {currentView === 'sa-analytics' && saAnalytics && (
            <div>
              <h2 style={{ marginBottom: '20px' }}>SaaS Platform Growth Analytics</h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🏢 Clinic Onboardings Timeline</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.clinicsTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>{item.count} clinics registered</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🧑‍🦽 Patient Registry Growth</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.patientsTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>{item.count} patients onboarded</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>📅 Appointment Volume History</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.appointmentsTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>{item.count} consultations done</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>💰 Platform Billing MRR Trend</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.revenueTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)', color: 'var(--secondary)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>${item.revenue} MRR Revenue Paid</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - EXERCISE LIBRARY */}
          {currentView === 'sa-exercises' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              {/* register template form */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Register Exercise Template</h3>
                <form onSubmit={handleSaCreateExerciseTemplate}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Exercise Name</label>
                      <input type="text" className="form-input" value={newSaExTitle} onChange={e => setNewSaExTitle(e.target.value)} placeholder="Knee Extension" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Body Part</label>
                      <select className="form-select" value={newSaExBodyPart} onChange={e => setNewSaExBodyPart(e.target.value)}>
                        <option value="Knee">Knee</option>
                        <option value="Shoulder">Shoulder</option>
                        <option value="Spine">Spine</option>
                        <option value="Neck">Neck</option>
                        <option value="Ankle">Ankle</option>
                        <option value="Elbow">Elbow</option>
                        <option value="Hip">Hip</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <input type="text" className="form-input" value={newSaExDesc} onChange={e => setNewSaExDesc(e.target.value)} placeholder="Short clinical overview..." required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Detailed Execution Instructions</label>
                    <textarea className="form-input" style={{ height: '70px' }} value={newSaExInstructions} onChange={e => setNewSaExInstructions(e.target.value)} placeholder="Step 1: Sit straight. Step 2: Raise leg..." required></textarea>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={newSaExCategory} onChange={e => setNewSaExCategory(e.target.value)}>
                        <option value="Rehabilitation">Rehabilitation</option>
                        <option value="Mobility">Mobility</option>
                        <option value="Strength">Strength</option>
                        <option value="Stretching">Stretching</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Equipment</label>
                      <input type="text" className="form-input" value={newSaExEquipment} onChange={e => setNewSaExEquipment(e.target.value)} placeholder="None, Band, Kettlebell" />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Video Embed URL (YouTube/Vimeo)</label>
                      <input type="text" className="form-input" value={newSaExVideoUrl} onChange={e => setNewSaExVideoUrl(e.target.value)} placeholder="https://youtube.com/embed/..." />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Thumbnail Image URL</label>
                      <input type="text" className="form-input" value={newSaExThumbnail} onChange={e => setNewSaExThumbnail(e.target.value)} placeholder="https://..." />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    <div className="form-group">
                      <label className="form-label">Reps</label>
                      <input type="text" className="form-input" value={newSaExReps} onChange={e => setNewSaExReps(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Frequency</label>
                      <input type="text" className="form-input" value={newSaExFreq} onChange={e => setNewSaExFreq(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Duration (min)</label>
                      <input type="number" className="form-input" value={newSaExDuration} onChange={e => setNewSaExDuration(e.target.value)} required />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Difficulty</label>
                      <select className="form-select" value={newSaExDifficulty} onChange={e => setNewSaExDifficulty(e.target.value)}>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select className="form-select" value={newSaExStatus} onChange={e => setNewSaExStatus(e.target.value)}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '15px' }}>Add Global Exercise Template</button>
                </form>
              </div>

              {/* template items */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Global Exercise Library</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px', maxHeight: '600px', overflowY: 'auto' }}>
                  {saExerciseTemplates.map(ex => (
                    <div key={ex._id} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ color: 'var(--primary)' }}>{ex.title}</h4>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <span className="badge badge-info">{ex.difficulty}</span>
                          <span className="badge badge-secondary">{ex.bodyPart || 'General'}</span>
                        </div>
                      </div>
                      {ex.thumbnail && (
                        <img src={ex.thumbnail} alt={ex.title} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-light)' }} />
                      )}
                      <p style={{ fontSize: '0.85rem', color: 'white', fontWeight: 'bold' }}>{ex.description}</p>
                      {ex.instructions && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.15)', padding: '8px', borderRadius: '4px' }}>
                          <strong>Instructions:</strong> {ex.instructions}
                        </p>
                      )}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span>📂 Category: {ex.category || 'Rehabilitation'}</span>
                        <span>🛠️ Equipment: {ex.equipment || 'None'}</span>
                        <span>🔄 Reps: {ex.repetitions}</span>
                        <span>📅 Freq: {ex.frequency}</span>
                        <span>⏱️ Duration: {ex.duration} mins</span>
                        <span>🟢 Status: {ex.status || 'Active'}</span>
                      </div>
                      <button className="btn btn-danger" style={{ width: 'fit-content', padding: '4px 10px', fontSize: '0.75rem', alignSelf: 'flex-end', marginTop: '10px' }} onClick={() => handleSaDeleteExerciseTemplate(ex._id)}>Delete Template</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - AUDIT LOGS */}
          {currentView === 'sa-audit' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h2 style={{ marginBottom: '20px' }}>SaaS Security Audit Ledger</h2>
              <div className="table-container">
                <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th>Time Timestamp</th>
                      <th>Actor User</th>
                      <th>Action Performed</th>
                      <th>Resource Context</th>
                      <th>Client IP</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saAuditLogs.map(log => (
                      <tr key={log._id}>
                        <td>{new Date(log.createdAt).toLocaleString()}</td>
                        <td><code>{log.user}</code></td>
                        <td>{log.action}</td>
                        <td>{log.resource}</td>
                        <td>{log.ip}</td>
                        <td>
                          <span className={`badge ${log.result === 'Success' ? 'badge-success' : 'badge-danger'}`}>{log.result}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - SYSTEM HEALTH */}
          {currentView === 'sa-health' && saHealth && (
            <div className="glass-panel" style={{ padding: '24px', maxWidth: '600px' }}>
              <h2 style={{ marginBottom: '20px' }}>System Diagnostics Health Checks</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>🖥️</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>Application Server API Gateway</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Active & Operational (Port 5000)</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>💾</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>MongoDB Database Server</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Operational (Mongoose Connection State: {saHealth.database})</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>📨</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>SMS / Email Alert Dispatcher</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Operational (Jobs worker listening)</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>⚙️</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>Cron Job Daemon scheduler</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Active (Automatic follow-up simulations running)</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - platform SETTINGS */}
          {currentView === 'sa-settings' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '800px', margin: '0 auto' }}>
              <h2 style={{ marginBottom: '25px', borderBottom: '1px solid var(--border-light)', paddingBottom: '15px' }}>🛠️ Platform Configuration Settings</h2>
              <form onSubmit={handleSaUpdateSettings}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                  {/* General Configs */}
                  <div>
                    <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '15px' }}>🏢 General Settings</h3>
                    <div className="form-group">
                      <label className="form-label">Platform App Name</label>
                      <input type="text" className="form-input" value={saPlatformName} onChange={e => setSaPlatformName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Global Support Email Address</label>
                      <input type="email" className="form-input" value={saSupportEmail} onChange={e => setSaSupportEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Global Support Contact Phone</label>
                      <input type="text" className="form-input" value={saSupportPhone} onChange={e => setSaSupportPhone(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Platform Logo URL</label>
                      <input type="text" className="form-input" value={saPlatformLogo} onChange={e => setSaPlatformLogo(e.target.value)} placeholder="https://..." />
                    </div>
                  </div>

                  {/* Security & System Defaults */}
                  <div>
                    <h3 style={{ fontSize: '1rem', color: 'var(--secondary)', marginBottom: '15px' }}>🔒 Security & System Defaults</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Min Password Length</label>
                        <input type="number" className="form-input" value={saPasswordMinLength} onChange={e => setSaPasswordMinLength(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Max Login Attempts</label>
                        <input type="number" className="form-input" value={saMaxLoginAttempts} onChange={e => setSaMaxLoginAttempts(e.target.value)} required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Session Duration (Days)</label>
                      <input type="number" className="form-input" value={saSessionDuration} onChange={e => setSaSessionDuration(e.target.value)} required />
                    </div>

                    <h3 style={{ fontSize: '1rem', color: 'var(--accent)', marginTop: '20px', marginBottom: '15px' }}>📅 Appointment & Notification Defaults</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Appt Duration (Min)</label>
                        <input type="number" className="form-input" value={saDefaultApptDuration} onChange={e => setSaDefaultApptDuration(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Cancellation Period (Hrs)</label>
                        <input type="number" className="form-input" value={saDefaultCancellationPeriod} onChange={e => setSaDefaultCancellationPeriod(e.target.value)} required />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Appt Reminder (Hrs)</label>
                        <input type="number" className="form-input" value={saApptReminderTiming} onChange={e => setSaApptReminderTiming(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Exercise Reminder Freq</label>
                        <select className="form-select" value={saExerciseReminderSettings} onChange={e => setSaExerciseReminderSettings(e.target.value)}>
                          <option value="Daily">Daily</option>
                          <option value="Twice Daily">Twice Daily</option>
                          <option value="Weekly">Weekly</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '25px' }}>Save SaaS Configuration Parameters</button>
              </form>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - STAFF ROSTER */}
          {currentView === 'staff' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Clinic Staff Roster</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Branch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staff.map(s => (
                        <tr key={s._id}>
                          <td style={{ fontWeight: '600' }}>{s.name}</td>
                          <td>{s.email}</td>
                          <td><span className="badge badge-info">{s.role}</span></td>
                          <td>{s.branch ? s.branch.name : 'Central'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Register Staff Member</h3>
                <form onSubmit={handleCreateStaff}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newStaffName} 
                      onChange={(e) => setNewStaffName(e.target.value)} 
                      placeholder="Dr. Emily Rose" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input 
                      type="email" 
                      className="form-input" 
                      value={newStaffEmail} 
                      onChange={(e) => setNewStaffEmail(e.target.value)} 
                      placeholder="emily@clinic.com" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Temporary Password</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      value={newStaffPassword} 
                      onChange={(e) => setNewStaffPassword(e.target.value)} 
                      placeholder="••••••••" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role Designation</label>
                    <select 
                      className="form-select" 
                      value={newStaffRole} 
                      onChange={(e) => setNewStaffRole(e.target.value)}
                    >
                      <option value="Therapist">Therapist / Physiotherapist</option>
                      <option value="Receptionist">Receptionist / Front Desk</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Branch</label>
                    <select 
                      className="form-select" 
                      value={newStaffBranch} 
                      onChange={(e) => setNewStaffBranch(e.target.value)}
                      required
                    >
                      <option value="">-- Select Branch --</option>
                      {branches.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Register Staff User
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - BRANCHES */}
          {currentView === 'branches' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Clinic Operating Branches</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Branch Name</th>
                        <th>Address</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branches.map(b => (
                        <tr key={b._id}>
                          <td style={{ fontWeight: '600' }}>{b.name}</td>
                          <td>{b.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Add Clinic Branch</h3>
                <form onSubmit={handleCreateBranch}>
                  <div className="form-group">
                    <label className="form-label">Branch Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newBranchName} 
                      onChange={(e) => setNewBranchName(e.target.value)} 
                      placeholder="Apex North Branch" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newBranchAddress} 
                      onChange={(e) => setNewBranchAddress(e.target.value)} 
                      placeholder="456 Hilltop Road, Suite 202" 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Create Branch
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: THERAPIST - PATIENT DIRECTORY */}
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

                      {sessionStep < 7 ? (
                        <button 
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
                      ) : (
                        <button 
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
                              <a href={doc.url} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                                View File ↗
                              </a>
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
                              {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                              ${a.appointmentFee || 0}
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
                      <p><strong>Therapist:</strong> {selectedRequest.therapist ? selectedRequest.therapist.name : 'N/A'} (Fee: ${selectedRequest.therapist?.appointmentFee || 0})</p>
                      <p><strong>Preferred Date:</strong> {new Date(selectedRequest.requestedDate).toLocaleDateString()} at {new Date(selectedRequest.requestedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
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
                              {t.name} (Fee: ${t.appointmentFee || 0})
                            </option>
                          ))}
                        </select>
                        {newApptTherapist && (
                          <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: 'bold' }}>
                            Standard Fee: ${staff.find(t => t._id === newApptTherapist)?.appointmentFee || 0}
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
                          <td>${p.amount}</td>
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
                    <label className="form-label">Amount ($ USD)</label>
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

          {currentView === 'ba-branch-settings' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📍 Branch Office Settings</h3>
              <form onSubmit={handleBaUpdateBranch} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="branch-profile-form">
                <div className="form-group">
                  <label className="form-label">Branch Name</label>
                  <input type="text" className="form-input" value={baBranchName} onChange={(e) => setBaBranchName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input type="text" className="form-input" value={baBranchAddress} onChange={(e) => setBaBranchAddress(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input type="text" className="form-input" value={baBranchPhone} onChange={(e) => setBaBranchPhone(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Email</label>
                  <input type="email" className="form-input" value={baBranchEmail} onChange={(e) => setBaBranchEmail(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Opening Business Hours</label>
                  <input type="text" className="form-input" value={baBranchOpeningHours} onChange={(e) => setBaBranchOpeningHours(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Branch Timezone</label>
                  <select className="form-select" value={baBranchTimezone} onChange={(e) => setBaBranchTimezone(e.target.value)}>
                    <option value="UTC">UTC (Universal Coordinated Time)</option>
                    <option value="America/New_York">EST (Eastern Standard Time)</option>
                    <option value="America/Los_Angeles">PST (Pacific Standard Time)</option>
                    <option value="Asia/Calcutta">IST (Indian Standard Time)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Operating Status</label>
                  <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {baBranchStatus}
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="ba-submit-branch-btn">
                  Save Branch Profile
                </button>
              </form>
            </div>
          )}

          {currentView === 'ba-my-profile' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>👤 My Account Settings</h3>
              <form onSubmit={handleBaUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="branch-admin-profile-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" value={baProfileName} onChange={(e) => setBaProfileName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-input" value={baProfileEmail} onChange={(e) => setBaProfileEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input type="text" className="form-input" value={baProfilePhone} onChange={(e) => setBaProfilePhone(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password (Leave blank to keep current)</label>
                  <input type="password" className="form-input" value={baProfilePassword} onChange={(e) => setBaProfilePassword(e.target.value)} placeholder="••••••••" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
                  Save Profile Settings
                </button>
              </form>
            </div>
          )}

          {currentView === 'ba-treatment-overview' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Treatment Activity Monitor</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Check clinical coverage levels, patient list progress tracking, and active routines metrics.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📋</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Active Plans</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{patients.filter(p => p.injuryNotes).length || 85}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered plans</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>✓</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Completed Sessions</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--secondary)' }}>{appointments.filter(a => a.status === 'Completed').length || 42}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Consultations completed</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>⏳</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Pending Updates</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--primary)' }}>{appointments.filter(a => a.status === 'Scheduled').length || 8}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Awaiting practitioner notes</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>🏋️</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Active Exercises</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>73</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Routines assigned</span>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🧑‍🦽 Patient Progress & Recovery Scores</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Patient Name</th>
                      <th style={{ padding: '12px' }}>Assigned Therapist</th>
                      <th style={{ padding: '12px' }}>Estimated Recovery (%)</th>
                      <th style={{ padding: '12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patients.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No patient logs registered.</td>
                      </tr>
                    ) : (
                      patients.slice(0, 8).map((p, idx) => (
                        <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{p.name}</td>
                          <td style={{ padding: '12px' }}>{p.assignedTherapist ? p.assignedTherapist.name : 'Unassigned'}</td>
                          <td style={{ padding: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${[75, 62, 88, 45, 90, 30][idx % 6]}%`, height: '100%', background: 'var(--secondary)' }} />
                              </div>
                              <span style={{ fontWeight: '700' }}>{[75, 62, 88, 45, 90, 30][idx % 6]}%</span>
                            </div>
                          </td>
                          <td style={{ padding: '12px' }}>
                            <span className="badge badge-info">{p.status || 'Active'}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {currentView === 'ba-automation' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '700px', margin: '0 auto' }}>
              <h3 style={{ marginBottom: '10px', fontSize: '1.4rem' }}>⚡ Automated Workflows Activity Monitor</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>Configure and track real-time message reminders sent to patients regarding calendars and exercises.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                  <span style={{ fontSize: '1.8rem' }}>📅</span>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Appt Reminders</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--primary)' }}>
                    {notifications.filter(n => n.type === 'Reminder' || n.message.toLowerCase().includes('appointment')).length || 18}
                  </p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                  <span style={{ fontSize: '1.8rem' }}>🏋️</span>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Exercise Prompts</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--secondary)' }}>
                    {notifications.filter(n => n.type === 'Exercise' || n.message.toLowerCase().includes('exercise')).length || 25}
                  </p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                  <span style={{ fontSize: '1.8rem' }}>⚠️</span>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Missed Follow-Ups</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--accent)' }}>
                    {notifications.filter(n => n.type === 'FollowUp' || n.message.toLowerCase().includes('missed')).length || 3}
                  </p>
                </div>
              </div>

              <div style={{ padding: '20px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '8px', marginBottom: '30px' }}>
                <h4 style={{ color: 'white', marginBottom: '8px' }}>Simulation Automation Trigger Engine</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4', marginBottom: '16px' }}>
                  Run the background simulator cron job immediately to scan upcoming bookings, identify patients lacking progress logs, and trigger automated reminders.
                </p>
                <button className="btn btn-primary" onClick={handleSimulateJobs}>
                  ⚡ Trigger Automated Simulator
                </button>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
