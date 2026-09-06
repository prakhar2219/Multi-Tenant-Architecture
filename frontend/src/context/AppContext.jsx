import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_URL } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Auth state
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  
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
  const [therapistApptSubTab, setTherapistApptSubTab] = useState('upcoming');
  const [therapistUpcomingAppts, setTherapistUpcomingAppts] = useState([]);
  const [therapistCompletedAppts, setTherapistCompletedAppts] = useState([]);
  const [activeSession, setActiveSession] = useState(null);

  const [activeComplaint, setActiveComplaint] = useState('');
  const [activePainLevel, setActivePainLevel] = useState(5);
  const [activeMobilityScore, setActiveMobilityScore] = useState(5);
  const [activeRecoveryPercentage, setActiveRecoveryPercentage] = useState(50);
  const [activePatientReports, setActivePatientReports] = useState('');
  const [activeAssessmentNotes, setActiveAssessmentNotes] = useState('');
  const [activeTreatmentProvided, setActiveTreatmentProvided] = useState('');
  const [activeTreatmentNotes, setActiveTreatmentNotes] = useState('');
  const [activeSessionTreatments, setActiveSessionTreatments] = useState([]);
  const [activeTreatmentOverallResponse, setActiveTreatmentOverallResponse] = useState('Good');
  const [activeFollowUpRequired, setActiveFollowUpRequired] = useState('No');
  const [activeFollowUpRecommended, setActiveFollowUpRecommended] = useState('');
  const [activeHomeCare, setActiveHomeCare] = useState('');
  const [activeLifestyle, setActiveLifestyle] = useState('');
  const [activeRestrictions, setActiveRestrictions] = useState('');
  const [activePrescriptions, setActivePrescriptions] = useState([]);
  const [activeRecommendations, setActiveRecommendations] = useState([]);
  const [activeNextVisit, setActiveNextVisit] = useState('');
  const [activeAffectedArea, setActiveAffectedArea] = useState('');
  const [activePatientResponse, setActivePatientResponse] = useState('');
  const [activePastSurgeries, setActivePastSurgeries] = useState('');
  const [activeSmoking, setActiveSmoking] = useState('');
  const [activeAlcohol, setActiveAlcohol] = useState('');
  const [activeAllergies, setActiveAllergies] = useState('');
  const [activeCurrentMedications, setActiveCurrentMedications] = useState('');
  const [activeTreatmentPlan, setActiveTreatmentPlan] = useState(null);

  // Patient Clinical profile / treatment plan edit states
  const [patientFileTab, setPatientFileTab] = useState('clinical');
  const [patientAllergies, setPatientAllergies] = useState('');
  const [patientMedications, setPatientMedications] = useState('');
  const [patientInjuries, setPatientInjuries] = useState('');
  const [patientClinicalInfo, setPatientClinicalInfo] = useState('');
  const [patientSmoking, setPatientSmoking] = useState('');
  const [patientAlcohol, setPatientAlcohol] = useState('');
  const [patientHeight, setPatientHeight] = useState('');
  const [patientWeight, setPatientWeight] = useState('');
  const [patientSurgeries, setPatientSurgeries] = useState('');
  const [patientMedicalConditions, setPatientMedicalConditions] = useState('');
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

  const [newPatientDob, setNewPatientDob] = useState('');
  const [newPatientGender, setNewPatientGender] = useState('');
  const [newPatientAddress, setNewPatientAddress] = useState('');
  const [newPatientCity, setNewPatientCity] = useState('');
  const [newPatientStateVal, setNewPatientStateVal] = useState('');
  const [newPatientPinCode, setNewPatientPinCode] = useState('');
  const [newPatientCountry, setNewPatientCountry] = useState('United States');
  const [newPatientEmergencyName, setNewPatientEmergencyName] = useState('');
  const [newPatientEmergencyPhone, setNewPatientEmergencyPhone] = useState('');
  const [newPatientEmergencyRelationship, setNewPatientEmergencyRelationship] = useState('');
  const [newPatientStatus, setNewPatientStatus] = useState('Active');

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

  const handleLogin = async (e, customEmail, customPassword) => {
    if (e && e.preventDefault) e.preventDefault();
    const emailToUse = customEmail || loginEmail;
    const passwordToUse = customPassword || loginPassword;
    setAuthLoading(true);
    setAuthError('');
    try {
      const data = await apiFetch('/auth/login-staff', {
        method: 'POST',
        body: JSON.stringify({ email: emailToUse, password: passwordToUse }),
      });
      setToken(data.token);
      showToast('Logged in successfully!');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDemoLogin = async (roleEmail, rolePassword) => {
    setLoginEmail(roleEmail);
    setLoginPassword(rolePassword);
    await handleLogin(null, roleEmail, rolePassword);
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

  const handleUpdateProfile = async (profileData) => {
    try {
      const data = await apiFetch('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });
      setUser(prev => ({
        ...prev,
        ...data.user
      }));
      showToast('Profile updated successfully!');
      return { success: true };
    } catch (err) {
      showToast(err.message || 'Failed to update profile');
      return { success: false, error: err.message };
    }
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

  const fetchTherapistAppointments = async () => {
    try {
      const upcomingRes = await apiFetch('/therapist/appointments/upcoming');
      setTherapistUpcomingAppts(upcomingRes.data);
      const completedRes = await apiFetch('/therapist/appointments/completed');
      setTherapistCompletedAppts(completedRes.data);
    } catch (err) {
      console.error('Failed to fetch therapist appointments', err);
    }
  };

  const handleCheckIn = async (appointmentId) => {
    try {
      await apiFetch(`/appointments/${appointmentId}/check-in`, { method: 'POST' });
      showToast('Patient checked in successfully!');
      if (user.role === 'RECEPTIONIST') {
        fetchReceptionistData();
      } else if (user.role === 'CLINIC_ADMIN' || user.role === 'BRANCH_ADMIN') {
        fetchClinicAdminData();
      } else if (user.role === 'THERAPIST' || user.role === 'Therapist') {
        fetchTherapistAppointments();
      }
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleStartSession = async (appointmentId) => {
    try {
      const res = await apiFetch('/sessions', {
        method: 'POST',
        body: JSON.stringify({ appointmentId })
      });
      setActiveSession(res.data);
      showToast('Clinical session started!');
      
      const sess = res.data;
      if (sess.assessment) {
        setActiveComplaint(sess.assessment.symptoms || '');
        setActivePainLevel(sess.assessment.painLevel || 5);
        setActiveMobilityScore(sess.assessment.mobilityScore || 5);
        setActiveAssessmentNotes(sess.assessment.notes || '');
        setActivePatientReports(sess.assessment.observations || '');
      }
      if (sess.treatment) {
        setActiveSessionTreatments(Array.isArray(sess.treatment) ? sess.treatment : []);
        setActiveTreatmentOverallResponse(sess.treatmentSummary?.overallResponse || 'Good');
        setActiveTreatmentNotes(sess.treatmentNotes || '');
      } else {
        setActiveSessionTreatments([]);
        setActiveTreatmentOverallResponse('Good');
        setActiveTreatmentNotes('');
      }

      if (sess.prescription) {
        setPrescTitle(sess.prescription.title || '');
        setPrescNotes(sess.prescription.notes || '');
        setPrescMedications(sess.prescription.medications && sess.prescription.medications.length > 0 
          ? sess.prescription.medications 
          : [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]
        );
      } else {
        setPrescTitle('');
        setPrescNotes('');
        setPrescMedications([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
      }

      if (sess.recommendations) {
        setActiveHomeCare(sess.recommendations.homeCare || '');
        setActiveLifestyle(sess.recommendations.lifestyle || '');
        setActiveRestrictions(sess.recommendations.restrictions || '');
      } else {
        setActiveHomeCare('');
        setActiveLifestyle('');
        setActiveRestrictions('');
      }

      const appt = appointments.find(a => a._id === appointmentId) || {};
      const patient = appt.patient || {};
      setActivePastSurgeries(patient.pastSurgeries || '');
      setActiveSmoking(patient.smoking || '');
      setActiveAlcohol(patient.alcohol || '');
      setActiveAllergies(patient.allergies || '');
      setActiveCurrentMedications(patient.currentMedications || '');

      setActivePrescriptions(sess.prescriptions || []);
      setActiveRecommendations(sess.recommendations || []);
      
      setActiveConductAppointmentId(appointmentId);
      setSessionStep(1);
      setCurrentView('conduct-session');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveSessionProgress = async (sessionId, updatedData) => {
    try {
      const res = await apiFetch(`/sessions/${sessionId}`, {
        method: 'PATCH',
        body: JSON.stringify(updatedData)
      });
      setActiveSession(res.data);

      const patientId = res.data?.patientId?._id || res.data?.patientId || res.data?.patient?._id || res.data?.patient;
      if (patientId) {
        await apiFetch(`/patients/${patientId}`, {
          method: 'PUT',
          body: JSON.stringify({
            pastSurgeries: activePastSurgeries,
            smoking: activeSmoking,
            alcohol: activeAlcohol,
            allergies: activeAllergies,
            currentMedications: activeCurrentMedications
          })
        });
      }

      showToast('Session progress saved!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCompleteSession = async (sessionId, finalData) => {
    try {
      const res = await apiFetch(`/sessions/${sessionId}/complete`, {
        method: 'POST',
        body: JSON.stringify(finalData)
      });
      setActiveSession(res.data);

      const patientId = res.data?.patientId?._id || res.data?.patientId || res.data?.patient?._id || res.data?.patient;
      if (patientId) {
        await apiFetch(`/patients/${patientId}`, {
          method: 'PUT',
          body: JSON.stringify({
            pastSurgeries: activePastSurgeries,
            smoking: activeSmoking,
            alcohol: activeAlcohol,
            allergies: activeAllergies,
            currentMedications: activeCurrentMedications
          })
        });
      }

      showToast('Clinical session completed successfully!');
      
      setActiveConductAppointmentId(null);
      setActiveSession(null);
      
      fetchTherapistData();
      setCurrentView('therapist-appointments');
    } catch (err) {
      showToast(err.message);
    }
  };

  const fetchActiveTreatmentPlan = async (patientId) => {
    try {
      const res = await apiFetch(`/patients/${patientId}/treatment-plans/active`);
      setActiveTreatmentPlan(res.data);
      return res.data;
    } catch (err) {
      console.error('Failed to load active treatment plan', err);
      setActiveTreatmentPlan(null);
      return null;
    }
  };

  const handleCreateTreatmentPlan = async (patientId, planData) => {
    try {
      const res = await apiFetch(`/patients/${patientId}/treatment-plans`, {
        method: 'POST',
        body: JSON.stringify(planData)
      });
      showToast('Treatment plan registered successfully!');
      await fetchActiveTreatmentPlan(patientId);
      // Fetch patients to refresh clinical view profile details
      if (user.role === 'THERAPIST') {
        const pt = await apiFetch('/patients');
        setPatients(pt.data);
      }
      return res.data;
    } catch (err) {
      showToast(err.message);
      throw err;
    }
  };

  const handleUpdateTreatmentPlan = async (patientId, planId, planData) => {
    try {
      const res = await apiFetch(`/patients/${patientId}/treatment-plans/${planId}`, {
        method: 'PUT',
        body: JSON.stringify(planData)
      });
      showToast('Treatment plan updated successfully!');
      await fetchActiveTreatmentPlan(patientId);
      if (user.role === 'THERAPIST') {
        const pt = await apiFetch('/patients');
        setPatients(pt.data);
      }
      return res.data;
    } catch (err) {
      showToast(err.message);
      throw err;
    }
  };

  const handleEndTreatmentPlan = async (patientId, planId) => {
    try {
      const res = await apiFetch(`/patients/${patientId}/treatment-plans/${planId}/end`, {
        method: 'POST'
      });
      showToast('Treatment plan completed/ended!');
      await fetchActiveTreatmentPlan(patientId);
      if (user.role === 'THERAPIST') {
        const pt = await apiFetch('/patients');
        setPatients(pt.data);
      }
      return res.data;
    } catch (err) {
      showToast(err.message);
      throw err;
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
      await fetchTherapistAppointments();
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
    if (e && e.preventDefault) e.preventDefault();
    try {
      const bodyPayload = {
        name: newPatientName,
        email: newPatientEmail || `patient-${Date.now()}@carestack.com`,
        password: newPatientPassword || 'Welcome123',
        phone: newPatientPhone,
        primaryBranch: newPatientBranch || (user.branch?._id || user.branch?.id || user.branch),
        assignedTherapist: newPatientTherapist || user._id,
        injuryNotes: newPatientInjuryNotes,
        dob: newPatientDob,
        gender: newPatientGender,
        address: newPatientAddress,
        city: newPatientCity,
        stateVal: newPatientStateVal,
        pinCode: newPatientPinCode,
        country: newPatientCountry,
        status: newPatientStatus,
        emergencyContact: {
          name: newPatientEmergencyName,
          phone: newPatientEmergencyPhone,
          relationship: newPatientEmergencyRelationship
        },
        medicalHistory: newPatientMedicalHistory ? [{ condition: newPatientMedicalHistory, notes: 'Recorded on onboarding', dateOfOnset: new Date() }] : []
      };

      const data = await apiFetch('/patients', {
        method: 'POST',
        body: JSON.stringify(bodyPayload)
      });
      setPatients([...patients, data.data]);
      showToast('Patient record created!');
      setCurrentView('patients');
      
      // Reset all states
      setNewPatientName('');
      setNewPatientEmail('');
      setNewPatientPassword('');
      setNewPatientPhone('');
      setNewPatientBranch('');
      setNewPatientTherapist('');
      setNewPatientInjuryNotes('');
      setNewPatientMedicalHistory('');
      setNewPatientDob('');
      setNewPatientGender('');
      setNewPatientAddress('');
      setNewPatientCity('');
      setNewPatientStateVal('');
      setNewPatientPinCode('');
      setNewPatientCountry('United States');
      setNewPatientEmergencyName('');
      setNewPatientEmergencyPhone('');
      setNewPatientEmergencyRelationship('');
      setNewPatientStatus('Active');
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
      setPatientSmoking(freshPatient.smoking || '');
      setPatientAlcohol(freshPatient.alcohol || '');
      setPatientHeight(freshPatient.height || '');
      setPatientWeight(freshPatient.weight || '');
      setPatientSurgeries(freshPatient.pastSurgeries || '');
      setPatientMedicalConditions(freshPatient.medicalConditions || '');
      setPlanCondition(freshPatient.treatmentPlan?.condition || '');
      setPlanGoals(freshPatient.treatmentPlan?.goals || '');
      setPlanApproach(freshPatient.treatmentPlan?.approach || '');
      setPlanFrequency(freshPatient.treatmentPlan?.frequency || '');
      setPlanDuration(freshPatient.treatmentPlan?.duration || '');
      setPlanStatus(freshPatient.treatmentPlan?.status || 'None');
      setPlanPlannedSessions(freshPatient.treatmentPlan?.plannedSessions || 0);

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

  const handleApproveRequest = async (reqId) => {
    try {
      await apiFetch(`/appointments/${reqId}/approve`, {
        method: 'PATCH'
      });
      showToast('Appointment successfully approved & confirmed!');
      setSelectedRequest(null);
      fetchAppointmentRequests();
      const ap = await apiFetch('/appointments');
      setAppointments(ap.data);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleCompleteActiveSession = async (e) => {
    e.preventDefault();
    try {
      const treatmentProvidedStr = activeSessionTreatments.map(t => t.name).join(', ') || 'Therapy & rehabilitation';
      const compiledNotes = `
[ASSESSMENT]
Complaint: ${activeComplaint || 'None'}
Affected Area: ${activeAffectedArea || 'None'}
Patient Reports: ${activePatientReports || 'None'}
Clinical Assessment: ${activeAssessmentNotes || 'None'}

[TREATMENT]
Provided: ${treatmentProvidedStr}
Overall Response: ${activeTreatmentOverallResponse}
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
          treatmentProvided: treatmentProvidedStr,
          description: activeTreatmentNotes || (activeSessionTreatments.length > 0 ? activeSessionTreatments.map(t => `${t.name} (${t.duration} min)`).join(', ') : 'Therapy and rehabilitation performed.'),
          duration: activeSessionTreatments.reduce((sum, t) => sum + (t.duration || 0), 0) || 30,
          followUp: activeFollowUpRecommended || activeNextVisit,
          finalNotes: `Treatment: ${treatmentProvidedStr}. Notes: ${activeTreatmentNotes || 'N/A'}`
        })
      });

      // Post progress metrics automatically
      await apiFetch(`/patients/${selectedPatient._id}/progress`, {
        method: 'POST',
        body: JSON.stringify({
          painLevel: Number(activePainLevel),
          mobilityScore: Number(activeMobilityScore),
          recoveryPercentage: Number(activeRecoveryPercentage),
          therapistNotes: `Treatment: ${treatmentProvidedStr}. Notes: ${activeTreatmentNotes || 'N/A'}`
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

  return (
    <AppContext.Provider value={{
      token, setToken,
      user, setUser,
      authError, setAuthError,
      loginEmail, setLoginEmail,
      loginPassword, setLoginPassword,
      isRegisteringClinic, setIsRegisteringClinic,
      regClinicName, setRegClinicName,
      regClinicCode, setRegClinicCode,
      regAdminName, setRegAdminName,
      regAdminEmail, setRegAdminEmail,
      regAdminPassword, setRegAdminPassword,
      regBranchAddress, setRegBranchAddress,
      regSuccess, setRegSuccess,
      currentView, setCurrentView,
      notifications, setNotifications,
      showNotifications, setShowNotifications,
      clinics, setClinics,
      branches, setBranches,
      staff, setStaff,
      patients, setPatients,
      appointments, setAppointments,
      exercises, setExercises,
      payments, setPayments,
      selectedPatient, setSelectedPatient,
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
      selectedBranchId, setSelectedBranchId,
      appointmentRequests, setAppointmentRequests,
      selectedRequest, setSelectedRequest,
      selectedRequestSlots, setSelectedRequestSlots,
      selectedSlotTime, setSelectedSlotTime,
      rejectionReasonText, setRejectionReasonText,
      rejectionSuggestions, setRejectionSuggestions,
      activeConductAppointmentId, setActiveConductAppointmentId,
      sessionStep, setSessionStep,
      activeSessionNotes, setActiveSessionNotes,
      therapistApptSubTab, setTherapistApptSubTab,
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
      saKPIs, setSaKPIs,
      saHealth, setSaHealth,
      saRecentActivity, setSaRecentActivity,
      saSystemNotifications, setSaSystemNotifications,
      saBranches, setSaBranches,
      saUsers, setSaUsers,
      saPlans, setSaPlans,
      saInvoices, setSaInvoices,
      saAppointments, setSaAppointments,
      saAnalytics, setSaAnalytics,
      saAuditLogs, setSaAuditLogs,
      saExerciseTemplates, setSaExerciseTemplates,
      saSettings, setSaSettings,
      saSelectedClinic, setSaSelectedClinic,
      saSelectedClinicDetails, setSaSelectedClinicDetails,
      newSaClinicName, setNewSaClinicName,
      newSaClinicCode, setNewSaClinicCode,
      newSaClinicEmail, setNewSaClinicEmail,
      newSaClinicPhone, setNewSaClinicPhone,
      newSaClinicAddress, setNewSaClinicAddress,
      newSaClinicSub, setNewSaClinicSub,
      newSaAdminName, setNewSaAdminName,
      newSaAdminEmail, setNewSaAdminEmail,
      newSaAdminPassword, setNewSaAdminPassword,
      newPlanName, setNewPlanName,
      newPlanPrice, setNewPlanPrice,
      newPlanCycle, setNewPlanCycle,
      newPlanMaxBranches, setNewPlanMaxBranches,
      newPlanMaxStaff, setNewPlanMaxStaff,
      newPlanMaxPatients, setNewPlanMaxPatients,
      newPlanFeatures, setNewPlanFeatures,
      newSaExTitle, setNewSaExTitle,
      newSaExDesc, setNewSaExDesc,
      newSaExVideoUrl, setNewSaExVideoUrl,
      newSaExReps, setNewSaExReps,
      newSaExFreq, setNewSaExFreq,
      newSaExDuration, setNewSaExDuration,
      newSaExDifficulty, setNewSaExDifficulty,
      newSaExInstructions, setNewSaExInstructions,
      newSaExBodyPart, setNewSaExBodyPart,
      newSaExCategory, setNewSaExCategory,
      newSaExEquipment, setNewSaExEquipment,
      newSaExThumbnail, setNewSaExThumbnail,
      newSaExStatus, setNewSaExStatus,
      saSupportEmail, setSaSupportEmail,
      saSupportPhone, setSaSupportPhone,
      saPlatformName, setSaPlatformName,
      saPlatformLogo, setSaPlatformLogo,
      saPasswordMinLength, setSaPasswordMinLength,
      saMaxLoginAttempts, setSaMaxLoginAttempts,
      saSessionDuration, setSaSessionDuration,
      saDefaultApptDuration, setSaDefaultApptDuration,
      saDefaultCancellationPeriod, setSaDefaultCancellationPeriod,
      saApptReminderTiming, setSaApptReminderTiming,
      saExerciseReminderSettings, setSaExerciseReminderSettings,
      caKPIs, setCaKPIs,
      caApptsToday, setCaApptsToday,
      caBranchStats, setCaBranchStats,
      caProfile, setCaProfile,
      caSettingsState, setCaSettingsState,
      caTherapistWorkloads, setCaTherapistWorkloads,
      caAuditLogs, setCaAuditLogs,
      caReportsData, setCaReportsData,
      caExerciseTemplates, setCaExerciseTemplates,
      caProfileName, setCaProfileName,
      caProfileEmail, setCaProfileEmail,
      caProfilePhone, setCaProfilePhone,
      caProfileAddress, setCaProfileAddress,
      caProfileWebsite, setCaProfileWebsite,
      caProfileTimezone, setCaProfileTimezone,
      caProfileHoursMonFri, setCaProfileHoursMonFri,
      caProfileHoursSat, setCaProfileHoursSat,
      caSettingsDuration, setCaSettingsDuration,
      caSettingsPolicy, setCaSettingsPolicy,
      caSettingsWindow, setCaSettingsWindow,
      caSettingsEmergency, setCaSettingsEmergency,
      newCaExTitle, setNewCaExTitle,
      newCaExDesc, setNewCaExDesc,
      newCaExVideoUrl, setNewCaExVideoUrl,
      newCaExReps, setNewCaExReps,
      newCaExFreq, setNewCaExFreq,
      newCaExDuration, setNewCaExDuration,
      newCaExDifficulty, setNewCaExDifficulty,
      newInvoicePatient, setNewInvoicePatient,
      newInvoiceAmount, setNewInvoiceAmount,
      newInvoiceDesc, setNewInvoiceDesc,
      baBranchName, setBaBranchName,
      baBranchAddress, setBaBranchAddress,
      baBranchPhone, setBaBranchPhone,
      baBranchEmail, setBaBranchEmail,
      baBranchOpeningHours, setBaBranchOpeningHours,
      baBranchTimezone, setBaBranchTimezone,
      baBranchStatus, setBaBranchStatus,
      baProfileName, setBaProfileName,
      baProfileEmail, setBaProfileEmail,
      baProfilePhone, setBaProfilePhone,
      baProfilePassword, setBaProfilePassword,
      editingTherapistId, setEditingTherapistId,
      editingFeeValue, setEditingFeeValue,
      newClinicCode, setNewClinicCode,
      newClinicName, setNewClinicName,
      newStaffName, setNewStaffName,
      newStaffEmail, setNewStaffEmail,
      newStaffPassword, setNewStaffPassword,
      newStaffRole, setNewStaffRole,
      newStaffBranch, setNewStaffBranch,
      newBranchName, setNewBranchName,
      newBranchAddress, setNewBranchAddress,
      newBranchAdminName, setNewBranchAdminName,
      newBranchAdminEmail, setNewBranchAdminEmail,
      newBranchAdminPassword, setNewBranchAdminPassword,
      newPatientName, setNewPatientName,
      newPatientEmail, setNewPatientEmail,
      newPatientPassword, setNewPatientPassword,
      newPatientPhone, setNewPatientPhone,
      newPatientBranch, setNewPatientBranch,
      newPatientTherapist, setNewPatientTherapist,
      newPatientMedicalHistory, setNewPatientMedicalHistory,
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
      newApptPatient, setNewApptPatient,
      newApptTherapist, setNewApptTherapist,
      newApptBranch, setNewApptBranch,
      newApptDate, setNewApptDate,
      newApptDuration, setNewApptDuration,
      newApptNotes, setNewApptNotes,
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
      toastMessage, setToastMessage, showToast,
      
      // Handlers
      handleBranchChange,
      apiFetch,
      fetchUser,
      handleLogin,
      handleDemoLogin,
      authLoading,
      handleRegisterClinic,
      handleLogout,
      handleUpdateProfile,
      handleSaCreateClinic,
      handleSaToggleClinicStatus,
      handleSaUpgradeSubscription,
      handleSaExtendSubscription,
      handleSaCancelSubscription,
      handleSaCollectInvoice,
      handleSaCreatePlan,
      handleSaCreateExerciseTemplate,
      handleSaDeleteExerciseTemplate,
      handleSaUpdateSettings,
      handleSaViewClinicDetails,
      handleSaToggleUserStatus,
      handleSaResetUserPassword,
      handleSaMarkNotificationRead,
      fetchNotifications,
      fetchSuperAdminData,
      fetchClinicAdminData,
      fetchTherapistData,
      fetchReceptionistData,
      therapistUpcomingAppts, setTherapistUpcomingAppts,
      therapistCompletedAppts, setTherapistCompletedAppts,
      activeSession, setActiveSession,
      activeTreatmentPlan, setActiveTreatmentPlan,
      fetchActiveTreatmentPlan,
      handleCreateTreatmentPlan,
      handleUpdateTreatmentPlan,
      handleEndTreatmentPlan,
      fetchTherapistAppointments,
      handleCheckIn,
      handleStartSession,
      handleSaveSessionProgress,
      handleCompleteSession,
      handleCaUpdateProfile,
      handleCaUpdateSettings,
      handleCaCreateBranch,
      handleCaToggleBranchStatus,
      handleCaCreateStaff,
      handleCaToggleStaffStatus,
      handleCaResetStaffPassword,
      handleCaCreateExerciseTemplate,
      handleCaToggleExerciseTemplate,
      handleCaImportGlobalExercise,
      handleCaCreateInvoice,
      handleCaCollectPayment,
      handleCaCreatePatient,
      handleCaCreateAppointment,
      handleBaUpdateBranch,
      handleBaUpdateProfile,
      handleCreateStaff,
      handleCreateBranch,
      handleCreatePatient,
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
      handleScheduleRequest,
      handleRejectRequest,
      handleApproveRequest,
      handleCreateAppointment,
      handleSelectRequest,
      handleSimulateJobs,
      handleSaveTherapistFee,
      handleCreatePayment,
      formatTime12h: (time24) => {
        if (!time24) return '';
        const [h, m] = time24.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 === 0 ? 12 : h % 12;
        return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
      }
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
