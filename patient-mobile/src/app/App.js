import React, { useState, useEffect, useRef } from 'react';
import { 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert,
  StatusBar,
  SafeAreaView,
  RefreshControl,
  Image,
  Animated,
  Switch,
  Modal,
  Platform,
  TouchableWithoutFeedback,
  useWindowDimensions,
  BackHandler
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as NavigationBar from 'expo-navigation-bar';
import { WebView } from 'react-native-webview';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as ImagePicker from 'expo-image-picker';

// Config / services / theme / utils
import { styles } from '../theme/styles';
import { Colors } from '../theme/colors';
import { apiFetch, getCachedToken, cacheToken, clearCachedToken } from '../services/api';
import { 
  getGreetingText, 
  getAvatarStyles, 
  getNotificationGroupHeader, 
  formatNotificationTime,
  getAge
} from '../utils/helpers';

// Components
import CustomPicker from '../components/common/CustomPicker';

// Features
import LoginScreen from '../features/auth/screens/LoginScreen';
import SignUpScreen from '../features/auth/screens/SignUpScreen';
import ForgotPasswordScreen from '../features/auth/screens/ForgotPasswordScreen';
import SignUpSuccessScreen from '../features/auth/screens/SignUpSuccessScreen';
import NotificationsModal from '../features/dashboard/components/NotificationsModal';
import RecentActivityModal from '../features/dashboard/components/RecentActivityModal';
import HomeScreen from '../features/dashboard/screens/HomeScreen';
import ExercisesScreen from '../features/exercises/screens/ExercisesScreen';
import AppointmentsScreen from '../features/appointments/screens/AppointmentsScreen';
import ProfileScreen from '../features/profile/screens/ProfileScreen';
import RecordsScreen from '../features/records/screens/RecordsScreen';

export default function AppOrchestrator() {
  // Auth state
  const [token, setTokenState] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authScreen, setAuthScreen] = useState('login'); // 'login' or 'signup'

  // Exit/Quit modal states
  const [showExitModal, setShowExitModal] = useState(false);
  const [exitActionType, setExitActionType] = useState('exit'); // 'exit' or 'logout'

  // Temporary signup data cache for success screen redirection
  const [tempSignupData, setTempSignupData] = useState(null);

  // Splash Screen State
  const [showSplash, setShowSplash] = useState(true);

  // Login form state
  const [clinicCode, setClinicCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // App Navigation View ('home', 'exercises', 'appointments', 'progress', 'profile')
  const [activeTab, setActiveTab] = useState('home');
  const [recordsSubScreen, setRecordsSubScreen] = useState(null);

  const { width: windowWidth } = useWindowDimensions();
  const horizontalScrollRef = useRef(null);
  const TABS = ['home', 'appointments', 'progress', 'profile'];

  // Data states
  const [exercises, setExercises] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [progressLogs, setProgressLogs] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Log completion modal/state
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [logReps, setLogReps] = useState('10');
  const [logPain, setLogPain] = useState('5');
  const [logNotes, setLogNotes] = useState('');

  // Scheduling workflow states
  const [appointmentRequests, setAppointmentRequests] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedTherapistId, setSelectedTherapistId] = useState('');
  const [selectedRequestedDate, setSelectedRequestedDate] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [reRequestingRequestId, setReRequestingRequestId] = useState(null);
  const [apptSubTab, setApptSubTab] = useState('scheduled');
  const [refreshing, setRefreshing] = useState(false);

  // Custom interactive layout states
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [bookingReason, setBookingReason] = useState('Back Pain & Stiffness');
  const [bookingNotes, setBookingNotes] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [paymentAppointment, setPaymentAppointment] = useState(null);
  const [invoiceAppointment, setInvoiceAppointment] = useState(null);
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [stripeCheckoutData, setStripeCheckoutData] = useState(null);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showRecentActivityModal, setShowRecentActivityModal] = useState(false);
  const [selectedNotificationFilter, setSelectedNotificationFilter] = useState('All');

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [showImagePickerOptions, setShowImagePickerOptions] = useState(false);
  const [showDocUploadModal, setShowDocUploadModal] = useState(false);
  const [uploadDocTitle, setUploadDocTitle] = useState('');
  const [selectedUploadBase64, setSelectedUploadBase64] = useState('');
  const [showDocPickerOptions, setShowDocPickerOptions] = useState(false);
  const [docTab, setDocTab] = useState('clinic');
  const [docUploadType, setDocUploadType] = useState('X-Ray');
  const [docUploadName, setDocUploadName] = useState('');
  const [docUploadDate, setDocUploadDate] = useState(new Date().toISOString().split('T')[0]);
  const [docUploadNotes, setDocUploadNotes] = useState('');
  const [viewingDocUrl, setViewingDocUrl] = useState(null);
  const [viewingDocTitle, setViewingDocTitle] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTitle, setPickerTitle] = useState('');
  const [pickerOptions, setPickerOptions] = useState([]);
  const [pickerCallback, setPickerCallback] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);
  const [visits, setVisits] = useState([]);

  // Profile Edit fields
  const [editPhone, setEditPhone] = useState('');
  const [editDob, setEditDob] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editBloodGroup, setEditBloodGroup] = useState('');
  const [editGender, setEditGender] = useState('Male');
  const [editAddress, setEditAddress] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editStateVal, setEditStateVal] = useState('');
  const [editPinCode, setEditPinCode] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editAllergies, setEditAllergies] = useState('');
  const [editMedicalConditions, setEditMedicalConditions] = useState('');
  const [editHeight, setEditHeight] = useState('');
  const [editWeight, setEditWeight] = useState('');
  const [editPastSurgeries, setEditPastSurgeries] = useState('');
  const [editSmoking, setEditSmoking] = useState('');
  const [editAlcohol, setEditAlcohol] = useState('');

  // Emergency contact fields
  const [editEmergencyName, setEditEmergencyName] = useState('');
  const [editEmergencyPhone, setEditEmergencyPhone] = useState('');
  const [editEmergencyRel, setEditEmergencyRel] = useState('');
  const [editEmergencyEmail, setEditEmergencyEmail] = useState('');
  const [editEmergencyAddress, setEditEmergencyAddress] = useState('');
  const [editEmergencyIsPrimary, setEditEmergencyIsPrimary] = useState(false);

  const [showEmergencyContact, setShowEmergencyContact] = useState(false);
  const [selectedEmergencyContactIndex, setSelectedEmergencyContactIndex] = useState(null);
  const [showAddEditContactModal, setShowAddEditContactModal] = useState(false);
  const [showContactActionSheet, setShowContactActionSheet] = useState(false);
  const [actionContactIndex, setActionContactIndex] = useState(null);
  
  const [showNotificationPreferences, setShowNotificationPreferences] = useState(false);
  const [prefApptReminders, setPrefApptReminders] = useState(true);
  const [prefMedicalUpdates, setPrefMedicalUpdates] = useState(true);
  const [prefInvoices, setPrefInvoices] = useState(true);
  const [prefReminders, setPrefReminders] = useState(true);
  const [prefPromotions, setPrefPromotions] = useState(false);
  const [prefSystemUpdates, setPrefSystemUpdates] = useState(true);
  const [prefSMS, setPrefSMS] = useState(true);
  const [prefEmail, setPrefEmail] = useState(true);
  const [prefPush, setPrefPush] = useState(true);

  const [showInvoicesList, setShowInvoicesList] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const [showHelpSupport, setShowHelpSupport] = useState(false);

  // Treatment plans subscreen states
  const [treatmentTab, setTreatmentTab] = useState('current');
  const [showTreatmentCallout, setShowTreatmentCallout] = useState(true);
  const [viewingTreatmentPlan, setViewingTreatmentPlan] = useState(null);

  // Copy local API reference
  const wrapApiFetch = async (endpoint, options = {}) => {
    return apiFetch(endpoint, options, token);
  };

  const openPicker = (title, options, callback) => {
    setPickerTitle(title);
    setPickerOptions(options);
    setPickerCallback(() => callback);
    setPickerVisible(true);
  };

  const handleStatePress = () => {
    openPicker(
      'Select State',
      ['Haryana', 'Delhi', 'Uttar Pradesh', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Punjab', 'Gujarat', 'Rajasthan'],
      (val) => setEditStateVal(val)
    );
  };

  const handleCountryPress = () => {
    openPicker(
      'Select Country',
      ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore'],
      (val) => setEditCountry(val)
    );
  };

  const handleBloodGroupPress = () => {
    openPicker(
      'Select Blood Group',
      ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
      (val) => setEditBloodGroup(val)
    );
  };

  const handleSelectImage = async (useCamera = false) => {
    try {
      setShowImagePickerOptions(false);
      const permissionResult = useCamera 
        ? await ImagePicker.requestCameraPermissionsAsync() 
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert('Permission Denied', `You need to allow access to your ${useCamera ? 'camera' : 'gallery'} to change your profile picture.`);
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
            base64: true,
          })
        : await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
            base64: true,
          });

      if (!result.canceled && result.assets && result.assets[0].base64) {
        const base64Uri = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setLoading(true);
        const res = await wrapApiFetch(`/patients/${user.id || user._id}`, {
          method: 'PUT',
          body: JSON.stringify({
            profileImage: base64Uri
          })
        });

        setUser(prev => ({
          ...prev,
          profileImage: res.profileImage || res.data?.profileImage || base64Uri
        }));
        Alert.alert('Success', 'Profile photo updated successfully!');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to pick image: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveProfileImage = async () => {
    try {
      setShowImagePickerOptions(false);
      setLoading(true);
      const res = await wrapApiFetch(`/patients/${user.id || user._id}`, {
        method: 'PUT',
        body: JSON.stringify({ profileImage: '' })
      });
      setUser(prev => ({ ...prev, profileImage: '' }));
      Alert.alert('Success', 'Profile photo removed successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to remove photo: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSelectFile = () => {
    setShowDocPickerOptions(true);
  };

  const handleSelectDocFile = async (useCamera = false) => {
    try {
      setShowDocPickerOptions(false);
      const permissionResult = useCamera 
        ? await ImagePicker.requestCameraPermissionsAsync() 
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert('Permission Denied', `You need to allow access to your ${useCamera ? 'camera' : 'gallery'} to upload a document.`);
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 0.7,
            base64: true,
          })
        : await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true,
            quality: 0.7,
            base64: true,
          });

      if (!result.canceled && result.assets && result.assets[0].base64) {
        const base64Uri = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setSelectedUploadBase64(base64Uri);
        
        if (!docUploadName.trim()) {
          const filename = result.assets[0].fileName || 'report_image.jpg';
          const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.')) || filename;
          setDocUploadName(nameWithoutExt);
        }
        
        Alert.alert('File Attached', 'Document image selected successfully.');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to select document file: ' + err.message);
    }
  };

  const handleFormSubmitUpload = async () => {
    if (!docUploadName.trim()) {
      Alert.alert('Validation Error', 'Please enter a document name.');
      return;
    }
    if (!selectedUploadBase64) {
      Alert.alert('Validation Error', 'Please upload/select a file.');
      return;
    }
    try {
      setLoading(true);
      const documentUrl = selectedUploadBase64.startsWith('data:') 
        ? selectedUploadBase64 
        : `data:image/jpeg;base64,${selectedUploadBase64}`;
      const newDocItem = { 
        title: `${docUploadType} – ${docUploadName.trim()}`, 
        url: documentUrl,
        date: new Date(docUploadDate || Date.now())
      };
      const updatedDocs = [...(user.medicalDocuments || []), newDocItem];

      const res = await wrapApiFetch(`/patients/${user.id || user._id}`, {
        method: 'PUT',
        body: JSON.stringify({ medicalDocuments: updatedDocs })
      });

      setUser(prev => ({
        ...prev,
        medicalDocuments: res.data.medicalDocuments
      }));

      Alert.alert('Success', 'Document uploaded successfully!');
      setDocUploadName('');
      setSelectedUploadBase64('');
      setDocUploadNotes('');
      setRecordsSubScreen('reports_documents');
    } catch (err) {
      Alert.alert('Error', 'Failed to upload document: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEmergencyContact = async () => {
    if (!editEmergencyName.trim() || !editEmergencyPhone.trim() || !editEmergencyRel.trim()) {
      Alert.alert('Validation Error', 'Please fill out all required fields (Name, Relationship, Phone).');
      return;
    }
    try {
      setLoading(true);
      const contactData = {
        name: editEmergencyName.trim(),
        relationship: editEmergencyRel.trim(),
        phone: editEmergencyPhone.trim(),
        email: editEmergencyEmail.trim(),
        address: editEmergencyAddress.trim(),
        isPrimary: editEmergencyIsPrimary
      };

      let updatedList = [...(user.emergencyContacts || [])];
      
      if (selectedEmergencyContactIndex !== null) {
        updatedList[selectedEmergencyContactIndex] = contactData;
      } else {
        if (updatedList.length === 0) {
          contactData.isPrimary = true;
        }
        updatedList.push(contactData);
      }

      if (contactData.isPrimary) {
        updatedList = updatedList.map((c, idx) => {
          if (selectedEmergencyContactIndex !== null) {
            return idx === selectedEmergencyContactIndex ? { ...c, isPrimary: true } : { ...c, isPrimary: false };
          } else {
            return idx === updatedList.length - 1 ? { ...c, isPrimary: true } : { ...c, isPrimary: false };
          }
        });
      } else {
        const hasPrimary = updatedList.some(c => c.isPrimary);
        if (!hasPrimary && updatedList.length > 0) {
          updatedList[0].isPrimary = true;
        }
      }

      const res = await wrapApiFetch(`/patients/${user.id || user._id}`, {
        method: 'PUT',
        body: JSON.stringify({ emergencyContacts: updatedList })
      });
      
      setUser(prev => ({
        ...prev,
        emergencyContacts: res.data.emergencyContacts || updatedList
      }));
      setShowAddEditContactModal(false);
      Alert.alert('Success', 'Emergency contact saved successfully.');
    } catch (e) {
      Alert.alert('Error', 'Failed to save emergency contact.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEmergencyContact = async (index) => {
    let updatedList = (user.emergencyContacts || []).filter((_, idx) => idx !== index);
    const hasPrimary = updatedList.some(c => c.isPrimary);
    if (!hasPrimary && updatedList.length > 0) {
      updatedList[0].isPrimary = true;
    }

    try {
      setLoading(true);
      const res = await wrapApiFetch(`/patients/${user.id || user._id}`, {
        method: 'PUT',
        body: JSON.stringify({ emergencyContacts: updatedList })
      });
      setUser(prev => ({
        ...prev,
        emergencyContacts: res.data.emergencyContacts || updatedList
      }));
      Alert.alert('Success', 'Emergency contact deleted successfully.');
    } catch (e) {
      Alert.alert('Error', 'Failed to delete emergency contact.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetPrimaryEmergencyContact = async (index) => {
    let updatedList = (user.emergencyContacts || []).map((c, idx) => ({
      ...c,
      isPrimary: idx === index
    }));

    try {
      setLoading(true);
      const res = await wrapApiFetch(`/patients/${user.id || user._id}`, {
        method: 'PUT',
        body: JSON.stringify({ emergencyContacts: updatedList })
      });
      setUser(prev => ({
        ...prev,
        emergencyContacts: res.data.emergencyContacts || updatedList
      }));
      Alert.alert('Success', 'Primary contact updated successfully.');
    } catch (e) {
      Alert.alert('Error', 'Failed to set primary contact.');
    } finally {
      setLoading(false);
    }
  };

  const togglePreference = async (key, currentValue) => {
    const newValue = !currentValue;
    let updatedPrefs = {
      apptReminders: prefApptReminders,
      medicalUpdates: prefMedicalUpdates,
      invoices: prefInvoices,
      reminders: prefReminders,
      promotions: prefPromotions,
      systemUpdates: prefSystemUpdates,
      smsAlerts: prefSMS,
      emailAlerts: prefEmail,
      pushAlerts: prefPush
    };

    if (key === 'apptReminders') { setPrefApptReminders(newValue); updatedPrefs.apptReminders = newValue; }
    else if (key === 'medicalUpdates') { setPrefMedicalUpdates(newValue); updatedPrefs.medicalUpdates = newValue; }
    else if (key === 'invoices') { setPrefInvoices(newValue); updatedPrefs.invoices = newValue; }
    else if (key === 'reminders') { setPrefReminders(newValue); updatedPrefs.reminders = newValue; }
    else if (key === 'promotions') { setPrefPromotions(newValue); updatedPrefs.promotions = newValue; }
    else if (key === 'systemUpdates') { setPrefSystemUpdates(newValue); updatedPrefs.systemUpdates = newValue; }
    else if (key === 'smsAlerts') { setPrefSMS(newValue); updatedPrefs.smsAlerts = newValue; }
    else if (key === 'emailAlerts') { setPrefEmail(newValue); updatedPrefs.emailAlerts = newValue; }
    else if (key === 'pushAlerts') { setPrefPush(newValue); updatedPrefs.pushAlerts = newValue; }

    try {
      await wrapApiFetch(`/patients/${user.id || user._id}`, {
        method: 'PUT',
        body: JSON.stringify({ notificationPreferences: updatedPrefs })
      });
      setUser(prev => ({
        ...prev,
        notificationPreferences: updatedPrefs
      }));
    } catch (e) {
      if (key === 'apptReminders') setPrefApptReminders(currentValue);
      else if (key === 'medicalUpdates') setPrefMedicalUpdates(currentValue);
      else if (key === 'invoices') setPrefInvoices(currentValue);
      else if (key === 'reminders') setPrefReminders(currentValue);
      else if (key === 'promotions') setPrefPromotions(currentValue);
      else if (key === 'systemUpdates') setPrefSystemUpdates(currentValue);
      else if (key === 'smsAlerts') setPrefSMS(currentValue);
      else if (key === 'emailAlerts') setPrefEmail(currentValue);
      else if (key === 'pushAlerts') setPrefPush(currentValue);
      
      Alert.alert('Sync Error', 'Failed to update preferences on server.');
    }
  };

  const handleOpenPreferencesFromNotifications = () => {
    setShowNotificationsModal(false);
    setActiveTab('profile');
    const prefs = user.notificationPreferences || {};
    setPrefApptReminders(prefs.apptReminders !== false);
    setPrefMedicalUpdates(prefs.medicalUpdates !== false);
    setPrefInvoices(prefs.invoices !== false);
    setPrefReminders(prefs.reminders !== false);
    setPrefPromotions(prefs.promotions === true);
    setPrefSystemUpdates(prefs.systemUpdates !== false);
    setPrefSMS(prefs.smsAlerts !== false);
    setPrefEmail(prefs.emailAlerts !== false);
    setPrefPush(prefs.pushAlerts !== false);
    setShowNotificationPreferences(true);
  };

  const handleCopyPatientId = () => {
    const id = user?.patientId || 'PT123456';
    Alert.alert('Copied', 'Patient ID: ' + id);
  };

  const initializeEmergencyContacts = (userData) => {
    if (!userData) return userData;
    const processed = { ...userData, id: userData._id || userData.id };
    if (processed.phone) {
      processed.phoneNumber = processed.phone;
    }
    if (!processed.emergencyContacts || processed.emergencyContacts.length === 0) {
      processed.emergencyContacts = [
        {
          name: 'Rohit Gupta',
          phone: '+91 98765 43211',
          relationship: 'Brother',
          email: 'rohit.gupta@email.com',
          address: 'MG Road, Sector 45, Gurugram, Haryana 122003',
          isPrimary: true
        },
        {
          name: 'Anita Sharma',
          phone: '+91 98123 45678',
          relationship: 'Sister',
          email: 'anita.sharma@email.com',
          address: 'DLF Phase 4, Gurugram, Haryana 122009',
          isPrimary: false
        }
      ];
    }
    return processed;
  };

  const handleLogin = async () => {
    if (!clinicCode || !email || !password) {
      Alert.alert('Error', 'Please fill in all credentials');
      return;
    }
    setLoading(true);
    try {
      const data = await wrapApiFetch('/auth/login-patient', {
        method: 'POST',
        body: JSON.stringify({ clinicCode, email, password }),
      });
      await cacheToken(data.token);
      setTokenState(data.token);
      setUser(initializeEmergencyContacts(data.user));
    } catch (err) {
      Alert.alert('Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoCode = 'APEX01', demoEmail = 'prakhar@apex.com', demoPassword = 'prakhar123') => {
    setClinicCode(demoCode);
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    try {
      const data = await wrapApiFetch('/auth/login-patient', {
        method: 'POST',
        body: JSON.stringify({ clinicCode: demoCode, email: demoEmail, password: demoPassword }),
      });
      await cacheToken(data.token);
      setTokenState(data.token);
      setUser(initializeEmergencyContacts(data.user));
    } catch (err) {
      Alert.alert('Demo Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const performLogout = async () => {
    await clearCachedToken();
    setTokenState('');
    setUser(null);
    setActiveTab('home');
    setExercises([]);
    setAppointments([]);
    setProgressLogs([]);
    setNotifications([]);
  };

  const handleLogout = () => {
    setExitActionType('logout');
    setShowExitModal(true);
  };

  const handleConfirmExit = async () => {
    setShowExitModal(false);
    if (exitActionType === 'exit') {
      BackHandler.exitApp();
    } else {
      await performLogout();
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const freshUser = await wrapApiFetch(`/patients/${user.id || user._id}`);
      if (freshUser && freshUser.data) {
        setUser(initializeEmergencyContacts(freshUser.data));
      }

      const exData = await wrapApiFetch('/exercises/my-exercises');
      setExercises(exData.data);

      const apptData = await wrapApiFetch('/appointments/my-appointments');
      setAppointments(apptData.data);

      const progData = await wrapApiFetch(`/patients/${user.id || user._id}/progress`);
      setProgressLogs(progData.data);

      const notifData = await wrapApiFetch('/notifications');
      setNotifications(notifData.data);

      try {
        const presData = await wrapApiFetch('/prescriptions/my-prescriptions');
        setPrescriptions(presData.data || []);
      } catch (presErr) {
        console.error('Error fetching prescriptions:', presErr.message);
      }

      try {
        const visitData = await wrapApiFetch('/visits/my-visits');
        setVisits(visitData.data || []);
      } catch (visitErr) {
        console.error('Error fetching visits:', visitErr.message);
      }

      const requestsData = await wrapApiFetch('/appointments/requests');
      setAppointmentRequests(requestsData.data);

      const therapistsData = await wrapApiFetch('/users/therapists');
      setTherapists(therapistsData.data);
    } catch (err) {
      console.error('Fetch data error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const handleSelectTherapist = async (therapistId) => {
    setSelectedTherapistId(therapistId);
    setSelectedRequestedDate('');
    setAvailableSlots([]);
    if (!therapistId) {
      setAvailableDates([]);
      return;
    }
    try {
      const res = await wrapApiFetch(`/appointments/therapists/${therapistId}/available-dates`);
      setAvailableDates(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to fetch therapist available dates: ' + err.message);
    }
  };

  const handleSelectRequestedDate = async (dateStr) => {
    setSelectedRequestedDate(dateStr);
    setSelectedTimeSlot('');
    if (!dateStr || !selectedTherapistId) {
      setAvailableSlots([]);
      return;
    }
    try {
      const dateOnly = dateStr.split('T')[0];
      const res = await wrapApiFetch(`/appointments/therapists/${selectedTherapistId}/slots?date=${dateOnly}`);
      setAvailableSlots(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to fetch therapist slots: ' + err.message);
    }
  };

  const handleSubmitRequest = async () => {
    if (!selectedTherapistId || !selectedRequestedDate || !selectedTimeSlot) {
      Alert.alert('Error', 'Please select a therapist, date and slot');
      return;
    }
    setLoading(true);
    try {
      const selectedSlot = availableSlots.find(s => s.time === selectedTimeSlot);
      let finalRequestedDate = selectedRequestedDate;
      if (selectedSlot && selectedSlot.start) {
        finalRequestedDate = new Date(selectedSlot.start).toISOString();
      }

      const notesText = `Reason: ${bookingReason}${bookingNotes ? ` | Notes: ${bookingNotes}` : ''}`;

      if (reRequestingRequestId) {
        await wrapApiFetch(`/appointments/requests/${reRequestingRequestId}/respond`, {
          method: 'POST',
          body: JSON.stringify({ selectedDate: finalRequestedDate })
        });
        Alert.alert('Success', 'Resubmitted appointment request successfully');
      } else {
        await wrapApiFetch('/appointments/requests', {
          method: 'POST',
          body: JSON.stringify({
            therapistId: selectedTherapistId,
            requestedDate: finalRequestedDate,
            notes: notesText
          })
        });
        Alert.alert('Success', 'Appointment request submitted successfully');
      }
      setIsBooking(false);
      setBookingStep(1);
      setSelectedBranchId('');
      setSelectedTimeSlot('');
      setBookingNotes('');
      setReRequestingRequestId(null);
      setSelectedTherapistId('');
      setSelectedRequestedDate('');
      setAvailableSlots([]);
      fetchDashboardData();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogCompletion = async () => {
    if (!logReps || !logPain) {
      Alert.alert('Error', 'Please provide repetitions and pain level');
      return;
    }
    setLoading(true);
    try {
      await wrapApiFetch(`/exercises/${selectedExercise._id}/complete`, {
        method: 'POST',
        body: JSON.stringify({
          repsCompleted: Number(logReps),
          painLevel: Number(logPain),
          notes: logNotes
        })
      });
      Alert.alert('Success', 'Exercise progress logged successfully');
      setSelectedExercise(null);
      setLogNotes('');
      fetchDashboardData();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (invoice) => {
    if (!invoice) return;
    try {
      setLoading(true);
      const formattedDate = new Date(invoice.date).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
      const formattedTime = new Date(invoice.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const therapistName = invoice.therapist ? invoice.therapist.name : 'Physiotherapist';
      const patientName = user ? user.name : 'Patient';
      const fee = invoice.appointmentFee || 500;
      
      const htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: sans-serif; padding: 40px; }
              .header { border-bottom: 2px solid #00a896; padding-bottom: 20px; }
              .logo { font-size: 24px; font-weight: bold; color: #083b66; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo">CareStack Invoice</div>
              <p>Date: ${formattedDate} ${formattedTime}</p>
            </div>
            <h3>Bill To: ${patientName}</h3>
            <h3>Therapist: Dr. ${therapistName}</h3>
            <h2>Total Amount: ₹${fee}.00</h2>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `Download Invoice`,
        UTI: 'com.adobe.pdf'
      });
    } catch (err) {
      Alert.alert('Download Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePayOnlineMobile = async (apptId, amount) => {
    try {
      setLoading(true);
      const res = await wrapApiFetch('/payments/stripe/checkout', {
        method: 'POST',
        body: JSON.stringify({
          appointmentId: apptId,
          successUrl: 'https://success.pay',
          cancelUrl: 'https://cancel.pay'
        })
      });
      setStripeCheckoutData({
        checkoutUrl: res.checkoutUrl,
        sessionId: res.sessionId,
        appointmentId: apptId
      });
    } catch (err) {
      Alert.alert('Payment Initialization Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      const res = await wrapApiFetch(`/patients/${user.id || user._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editName,
          phone: editPhone,
          dob: editDob,
          gender: editGender,
          location: editLocation || `${editCity}, ${editStateVal}`,
          address: editAddress,
          city: editCity,
          stateVal: editStateVal,
          pinCode: editPinCode,
          country: editCountry,
          allergies: editAllergies,
          relevantClinicalInfo: editMedicalConditions,
          medicalConditions: editMedicalConditions,
          bloodGroup: editBloodGroup,
          height: editHeight,
          weight: editWeight,
          pastSurgeries: editPastSurgeries,
          smoking: editSmoking,
          alcohol: editAlcohol
        })
      });
      setUser(prev => ({
        ...prev,
        name: res.data.name,
        phone: res.data.phone || editPhone,
        phoneNumber: res.data.phone || editPhone,
        dob: res.data.dob || editDob,
        gender: res.data.gender || editGender,
        location: res.data.location || `${editCity}, ${editStateVal}`,
        address: res.data.address || editAddress,
        city: res.data.city || editCity,
        stateVal: res.data.stateVal || editStateVal,
        pinCode: res.data.pinCode || editPinCode,
        country: res.data.country || editCountry,
        allergies: res.data.allergies || editAllergies,
        relevantClinicalInfo: res.data.relevantClinicalInfo || editMedicalConditions,
        medicalConditions: res.data.medicalConditions || editMedicalConditions,
        bloodGroup: res.data.bloodGroup || editBloodGroup,
        height: res.data.height || editHeight,
        weight: res.data.weight || editWeight,
        pastSurgeries: res.data.pastSurgeries || editPastSurgeries,
        smoking: res.data.smoking || editSmoking,
        alcohol: res.data.alcohol || editAlcohol
      }));
      setShowEditProfile(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to update profile: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkNotificationRead = async (notifId) => {
    try {
      await wrapApiFetch(`/notifications/${notifId}/read`, { method: 'PUT' });
      setNotifications(prev => prev.map(n => n._id === notifId ? { ...n, status: 'Read' } : n));
    } catch (err) {
      console.log('Failed to mark read:', err.message);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      const unread = notifications.filter(n => n.status !== 'Read');
      if (unread.length === 0) return;
      
      // Instantly clear status locally for responsive Whatsapp-like experience
      setNotifications(prev => prev.map(n => ({ ...n, status: 'Read' })));
      
      // Sync with backend in a single network request
      await wrapApiFetch('/notifications/mark-all-read', { method: 'PUT' });
    } catch (err) {
      console.log('Failed to mark all read:', err.message);
    }
  };

  const unreadCount = notifications.filter(n => n.status !== 'Read').length;
  const waveAnim = useRef(new Animated.Value(0)).current;

  const triggerWaveAnimation = () => {
    Animated.sequence([
      Animated.timing(waveAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.timing(waveAnim, { toValue: -1, duration: 150, useNativeDriver: true }),
      Animated.timing(waveAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
      Animated.timing(waveAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
    ]).start();
  };

  const rotation = waveAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-20deg', '0deg', '20deg']
  });

  const getRecentActivities = () => {
    const activities = [];
    appointments.forEach(appt => {
      if (appt.status === 'Completed') {
        activities.push({
          id: `appt_completed_${appt._id}`,
          title: 'Appointment Completed',
          subtitle: `Dr. ${appt.therapist?.name}`,
          date: new Date(appt.date),
          amount: `₹${appt.appointmentFee || 0}`,
          icon: 'check',
          iconColor: '#137333',
          iconBg: '#E6F4EA'
        });
      } else if (appt.status === 'Scheduled' || appt.status === 'CONFIRMED') {
        activities.push({
          id: `appt_scheduled_${appt._id}`,
          title: 'Appointment Scheduled',
          subtitle: `Dr. ${appt.therapist?.name}`,
          date: new Date(appt.date),
          amount: null,
          icon: 'calendar-clock',
          iconColor: '#0A84FF',
          iconBg: '#E1F0FF'
        });
      }
    });

    exercises.forEach(ex => {
      if (ex.completionHistory && ex.completionHistory.length > 0) {
        ex.completionHistory.forEach((ch, idx) => {
          activities.push({
            id: `ex_completed_${ex._id}_${idx}`,
            title: `Exercise Logged: ${ex.title}`,
            subtitle: `${ch.repsCompleted} reps • Pain ${ch.painLevel}/10`,
            date: new Date(ch.date),
            amount: null,
            icon: 'run-fast',
            iconColor: Colors.primary,
            iconBg: '#F0FDF4'
          });
        });
      }
    });

    appointments.forEach(appt => {
      if (appt.paymentStatus === 'Paid') {
        activities.push({
          id: `payment_${appt._id}`,
          title: 'Payment Completed',
          subtitle: `Online checkout (Stripe)`,
          date: new Date(appt.date),
          amount: `₹${appt.appointmentFee || 0}`,
          icon: 'wallet-outline',
          iconColor: '#C5221F',
          iconBg: '#FCE8E6'
        });
      }
    });

    activities.sort((a, b) => b.date - a.date);
    return activities.slice(0, 5);
  };

  const isSubViewOpen = () => {
    return (
      selectedAppointment !== null ||
      paymentAppointment !== null ||
      selectedExercise !== null ||
      isBooking === true ||
      invoiceAppointment !== null ||
      showPaymentSuccess === true ||
      showEditProfile === true
    );
  };

  const handleHeaderBack = () => {
    if (showPaymentSuccess) {
      setShowPaymentSuccess(false);
    } else if (invoiceAppointment) {
      setInvoiceAppointment(null);
    } else if (paymentAppointment) {
      setPaymentAppointment(null);
    } else if (selectedAppointment) {
      setSelectedAppointment(null);
    } else if (isBooking) {
      if (bookingStep > 1) {
        setBookingStep(bookingStep - 1);
      } else {
        setIsBooking(false);
      }
    } else if (selectedExercise) {
      setSelectedExercise(null);
    } else if (showEditProfile) {
      setShowEditProfile(false);
    }
  };

  // Restore token if cached
  useEffect(() => {
    (async () => {
      const cached = await getCachedToken();
      if (cached) {
        setTokenState(cached);
        // Temporary mock user until fetch succeeds
        setUser({ id: 'temp', name: 'Patient' });
      }
    })();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      StatusBar.setHidden(true);
    } catch (e) {}
    try {
      if (Platform.OS === 'android') {
        NavigationBar.setVisibilityAsync('visible');
        NavigationBar.setBehaviorAsync('inset-touch');
        NavigationBar.setBackgroundColorAsync('#FFFFFF');
        NavigationBar.setButtonStyleAsync('dark');
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    if (token && user && user.id !== 'temp') {
      fetchDashboardData();
      triggerWaveAnimation();
    }
  }, [token, user]);

  useEffect(() => {
    const handleBackPress = () => {
      // If exit modal is already open, close it
      if (showExitModal) {
        setShowExitModal(false);
        return true;
      }

      // Check overlay modal states and close them if open
      if (stripeCheckoutData !== null) {
        setStripeCheckoutData(null);
        return true;
      }
      if (showNotificationsModal) {
        setShowNotificationsModal(false);
        return true;
      }
      if (showRecentActivityModal) {
        setShowRecentActivityModal(false);
        return true;
      }
      if (pickerVisible) {
        setPickerVisible(false);
        return true;
      }
      if (viewingDocUrl !== null) {
        setViewingDocUrl(null);
        return true;
      }
      if (showImagePickerOptions) {
        setShowImagePickerOptions(false);
        return true;
      }

      // 1. If not logged in
      if (!token || !user) {
        if (authScreen !== 'login') {
          setAuthScreen('login');
          return true;
        }
        // Show exit confirmation modal
        setExitActionType('exit');
        setShowExitModal(true);
        return true;
      }

      // 2. If logged in: check profile subscreens and close them
      if (showEditProfile) {
        setShowEditProfile(false);
        return true;
      }
      if (showEmergencyContact) {
        setShowEmergencyContact(false);
        return true;
      }
      if (showNotificationPreferences) {
        setShowNotificationPreferences(false);
        return true;
      }
      if (showInvoicesList) {
        setShowInvoicesList(false);
        return true;
      }
      if (showHelpSupport) {
        setShowHelpSupport(false);
        return true;
      }
      if (recordsSubScreen) {
        setRecordsSubScreen(null);
        return true;
      }

      // Switch back to home tab if on another tab
      if (activeTab !== 'home') {
        setActiveTab('home');
        return true;
      }

      // At home screen root: show exit confirmation modal
      setExitActionType('exit');
      setShowExitModal(true);
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => {
      subscription.remove();
    };
  }, [
    showExitModal,
    stripeCheckoutData,
    showNotificationsModal,
    showRecentActivityModal,
    pickerVisible,
    viewingDocUrl,
    showImagePickerOptions,
    token,
    user,
    authScreen,
    showEditProfile,
    showEmergencyContact,
    showNotificationPreferences,
    showInvoicesList,
    showHelpSupport,
    recordsSubScreen,
    activeTab
  ]);

  useEffect(() => {
    const index = TABS.indexOf(activeTab);
    if (index !== -1 && horizontalScrollRef.current) {
      horizontalScrollRef.current.scrollTo({
        x: index * windowWidth,
        animated: true,
      });
    }
  }, [activeTab]);

  const handleMomentumScrollEnd = (event) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const pageIndex = Math.round(contentOffset / windowWidth);
    const targetTab = TABS[pageIndex];
    if (targetTab && activeTab !== targetTab) {
      setActiveTab(targetTab);
      if (targetTab === 'home' || targetTab === 'progress') {
        setRecordsSubScreen(null);
      }
      if (targetTab === 'profile') {
        setShowEditProfile(false);
        setShowEmergencyContact(false);
        setShowNotificationPreferences(false);
        setShowInvoicesList(false);
        setShowHelpSupport(false);
      }
    }
  };

  if (showSplash) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <StatusBar hidden={true} />
        <Image 
          source={require('../../assets/splash_screen.png')} 
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
        />
      </View>
    );
  }

  if (!token || !user) {
    if (authScreen === 'signup') {
      return (
        <SignUpScreen
          onLoginPress={() => setAuthScreen('login')}
          onSignUpSuccess={async (newToken, newUser) => {
            setTempSignupData({ token: newToken, user: newUser });
            setAuthScreen('signup_success');
          }}
        />
      );
    }
    if (authScreen === 'signup_success') {
      return (
        <SignUpSuccessScreen
          onContinueToLogin={() => {
            setTempSignupData(null);
            setAuthScreen('login');
          }}
          onGoToHome={async () => {
            if (tempSignupData) {
              await cacheToken(tempSignupData.token);
              setTokenState(tempSignupData.token);
              setUser(initializeEmergencyContacts(tempSignupData.user));
              setTempSignupData(null);
            } else {
              setAuthScreen('login');
            }
          }}
        />
      );
    }
    if (authScreen === 'forgot_password') {
      return (
        <ForgotPasswordScreen
          onLoginPress={() => setAuthScreen('login')}
        />
      );
    }
    return (
      <LoginScreen
        clinicCode={clinicCode}
        setClinicCode={setClinicCode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        loading={loading}
        onLogin={handleLogin}
        onDemoLogin={handleDemoLogin}
        onSignUpPress={() => setAuthScreen('signup')}
        onForgotPasswordPress={() => setAuthScreen('forgot_password')}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar hidden={true} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={{ width: 36, height: 36, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          <Image 
            source={require('../../assets/front_logo.png')} 
            style={{ width: 36, height: 36 }} 
            resizeMode="cover"
          />
        </View>
        
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#083b66', textAlign: 'center' }}>
            {activeTab === 'home' ? 'Dashboard' :
             activeTab === 'exercises' ? 'Exercises' :
             activeTab === 'appointments' ? 'Appointments' :
             activeTab === 'progress' ? 'Medical Records' : 'My Profile'}
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.notificationButton}
          onPress={() => {
            setShowNotificationsModal(true);
            handleMarkAllNotificationsRead();
          }}
        >
          <MaterialCommunityIcons name="bell-outline" size={24} color="#083b66" />
          {unreadCount > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Main content viewport */}
      {activeTab === 'exercises' ? (
        <ScrollView 
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />
          }
        >
          <ExercisesScreen
            exercises={exercises}
            selectedExercise={selectedExercise}
            setSelectedExercise={setSelectedExercise}
            logReps={logReps}
            setLogReps={setLogReps}
            logPain={logPain}
            setLogPain={setLogPain}
            logNotes={logNotes}
            setLogNotes={setLogNotes}
            handleLogCompletion={handleLogCompletion}
            setActiveTab={setActiveTab}
          />
        </ScrollView>
      ) : (
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          ref={horizontalScrollRef}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          style={styles.content}
          contentOffset={{ x: TABS.indexOf(activeTab) !== -1 ? TABS.indexOf(activeTab) * windowWidth : 0, y: 0 }}
        >
          {/* Page 1: Home Tab */}
          <ScrollView 
            style={{ width: windowWidth, flex: 1 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />
            }
          >
            <HomeScreen
              user={user}
              appointments={appointments}
              exercises={exercises}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              getGreetingText={getGreetingText}
              rotation={rotation}
              getRecentActivities={getRecentActivities}
              setShowRecentActivityModal={setShowRecentActivityModal}
              setIsBooking={setIsBooking}
              setInvoiceAppointment={setInvoiceAppointment}
              handlePayOnlineMobile={handlePayOnlineMobile}
              setShowInvoicesList={setShowInvoicesList}
              setSelectedInvoice={setSelectedInvoice}
            />
          </ScrollView>

          {/* Page 2: Appointments Tab */}
          <ScrollView 
            style={{ width: windowWidth, flex: 1 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />
            }
          >
            <AppointmentsScreen
              user={user}
              appointments={appointments}
              appointmentRequests={appointmentRequests}
              therapists={therapists}
              apptSubTab={apptSubTab}
              setApptSubTab={setApptSubTab}
              selectedAppointment={selectedAppointment}
              setSelectedAppointment={setSelectedAppointment}
              paymentAppointment={paymentAppointment}
              setPaymentAppointment={setPaymentAppointment}
              invoiceAppointment={invoiceAppointment}
              setInvoiceAppointment={setInvoiceAppointment}
              showPaymentSuccess={showPaymentSuccess}
              setShowPaymentSuccess={setShowPaymentSuccess}
              isBooking={isBooking}
              setIsBooking={setIsBooking}
              bookingStep={bookingStep}
              setBookingStep={setBookingStep}
              selectedBranchId={selectedBranchId}
              setSelectedBranchId={setSelectedBranchId}
              selectedTherapistId={selectedTherapistId}
              setSelectedTherapistId={setSelectedTherapistId}
              selectedRequestedDate={selectedRequestedDate}
              setSelectedRequestedDate={handleSelectRequestedDate}
              selectedTimeSlot={selectedTimeSlot}
              setSelectedTimeSlot={setSelectedTimeSlot}
              bookingReason={bookingReason}
              setBookingReason={setBookingReason}
              bookingNotes={bookingNotes}
              setBookingNotes={setBookingNotes}
              availableDates={availableDates}
              availableSlots={availableSlots}
              handleSelectTherapist={handleSelectTherapist}
              handleSubmitRequest={handleSubmitRequest}
              handlePayOnlineMobile={handlePayOnlineMobile}
              handleDownloadInvoice={handleDownloadInvoice}
            />
          </ScrollView>

          {/* Page 3: Records Tab */}
          <ScrollView 
            style={{ width: windowWidth, flex: 1 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />
            }
          >
            <RecordsScreen
              user={user}
              appointments={appointments}
              exercises={exercises}
              progressLogs={progressLogs}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              recordsSubScreen={recordsSubScreen}
              setRecordsSubScreen={setRecordsSubScreen}
              treatmentTab={treatmentTab}
              setTreatmentTab={setTreatmentTab}
              docTab={docTab}
              setDocTab={setDocTab}
              setViewingTreatmentPlan={setViewingTreatmentPlan}
              showTreatmentCallout={showTreatmentCallout}
              setShowTreatmentCallout={setShowTreatmentCallout}
              setViewingDocUrl={setViewingDocUrl}
              setViewingDocTitle={setViewingDocTitle}
              setSelectedExercise={setSelectedExercise}
              setShowEditProfile={setShowEditProfile}
              apiFetch={wrapApiFetch}
              setUser={setUser}
              docUploadType={docUploadType}
              setDocUploadType={setDocUploadType}
              docUploadName={docUploadName}
              setDocUploadName={setDocUploadName}
              docUploadDate={docUploadDate}
              setDocUploadDate={setDocUploadDate}
              docUploadNotes={docUploadNotes}
              setDocUploadNotes={setDocUploadNotes}
              selectedUploadBase64={selectedUploadBase64}
              handleFormSelectFile={handleFormSelectFile}
              handleFormSubmitUpload={handleFormSubmitUpload}
              openPicker={openPicker}
              prescriptions={prescriptions}
              setPrescriptions={setPrescriptions}
              visits={visits}
              setVisits={setVisits}
            />
          </ScrollView>

          {/* Page 4: Profile Tab */}
          <ScrollView 
            style={{ width: windowWidth, flex: 1 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} colors={[Colors.primary]} />
            }
          >
            <ProfileScreen
              user={user}
              appointments={appointments}
              showEditProfile={showEditProfile}
              setShowEditProfile={setShowEditProfile}
              showEmergencyContact={showEmergencyContact}
              setShowEmergencyContact={setShowEmergencyContact}
              showNotificationPreferences={showNotificationPreferences}
              setShowNotificationPreferences={setShowNotificationPreferences}
              showInvoicesList={showInvoicesList}
              setShowInvoicesList={setShowInvoicesList}
              selectedInvoice={selectedInvoice}
              setSelectedInvoice={setSelectedInvoice}
              showHelpSupport={showHelpSupport}
              setShowHelpSupport={setShowHelpSupport}
              editName={editName}
              setEditName={setEditName}
              editDob={editDob}
              setEditDob={setEditDob}
              editGender={editGender}
              setEditGender={setEditGender}
              editPhone={editPhone}
              setEditPhone={setEditPhone}
              editLocation={editLocation}
              setEditLocation={setEditLocation}
              editAddress={editAddress}
              setEditAddress={setEditAddress}
              editCity={editCity}
              setEditCity={setEditCity}
              editStateVal={editStateVal}
              setEditStateVal={setEditStateVal}
              editPinCode={editPinCode}
              setEditPinCode={setEditPinCode}
              editCountry={editCountry}
              setEditCountry={setEditCountry}
              editBloodGroup={editBloodGroup}
              setEditBloodGroup={setEditBloodGroup}
              editAllergies={editAllergies}
              setEditAllergies={setEditAllergies}
              editMedicalConditions={editMedicalConditions}
              setEditMedicalConditions={setEditMedicalConditions}
              editHeight={editHeight}
              setEditHeight={setEditHeight}
              editWeight={editWeight}
              setEditWeight={setEditWeight}
              editPastSurgeries={editPastSurgeries}
              setEditPastSurgeries={setEditPastSurgeries}
              editSmoking={editSmoking}
              setEditSmoking={setEditSmoking}
              editAlcohol={editAlcohol}
              setEditAlcohol={setEditAlcohol}
              handleStatePress={handleStatePress}
              handleCountryPress={handleCountryPress}
              handleBloodGroupPress={handleBloodGroupPress}
              handleSaveProfile={handleSaveProfile}
              handleLogout={handleLogout}
              handleCopyPatientId={handleCopyPatientId}
              handleDownloadInvoice={handleDownloadInvoice}
              handlePayOnlineMobile={handlePayOnlineMobile}
              setShowImagePickerOptions={setShowImagePickerOptions}
              showAddEditContactModal={showAddEditContactModal}
              setShowAddEditContactModal={setShowAddEditContactModal}
              editEmergencyName={editEmergencyName}
              setEditEmergencyName={setEditEmergencyName}
              editEmergencyPhone={editEmergencyPhone}
              setEditEmergencyPhone={setEditEmergencyPhone}
              editEmergencyRel={editEmergencyRel}
              setEditEmergencyRel={setEditEmergencyRel}
              editEmergencyEmail={editEmergencyEmail}
              setEditEmergencyEmail={setEditEmergencyEmail}
              editEmergencyAddress={editEmergencyAddress}
              setEditEmergencyAddress={setEditEmergencyAddress}
              editEmergencyIsPrimary={editEmergencyIsPrimary}
              setEditEmergencyIsPrimary={setEditEmergencyIsPrimary}
              selectedEmergencyContactIndex={selectedEmergencyContactIndex}
              setSelectedEmergencyContactIndex={setSelectedEmergencyContactIndex}
              handleSaveEmergencyContact={handleSaveEmergencyContact}
              showContactActionSheet={showContactActionSheet}
              setShowContactActionSheet={setShowContactActionSheet}
              actionContactIndex={actionContactIndex}
              setActionContactIndex={setActionContactIndex}
              handleSetPrimaryEmergencyContact={handleSetPrimaryEmergencyContact}
              handleDeleteEmergencyContact={handleDeleteEmergencyContact}
              openPicker={openPicker}
              prefApptReminders={prefApptReminders}
              setPrefApptReminders={setPrefApptReminders}
              prefMedicalUpdates={prefMedicalUpdates}
              setPrefMedicalUpdates={setPrefMedicalUpdates}
              prefInvoices={prefInvoices}
              setPrefInvoices={setPrefInvoices}
              prefReminders={prefReminders}
              setPrefReminders={setPrefReminders}
              prefPromotions={prefPromotions}
              setPrefPromotions={setPrefPromotions}
              prefSystemUpdates={prefSystemUpdates}
              setPrefSystemUpdates={setPrefSystemUpdates}
              prefSMS={prefSMS}
              setPrefSMS={setPrefSMS}
              prefEmail={prefEmail}
              setPrefEmail={setPrefEmail}
              prefPush={prefPush}
              setPrefPush={setPrefPush}
              togglePreference={togglePreference}
            />
          </ScrollView>
        </ScrollView>
      )}

      {/* Persistent Bottom Tab Bar Navigation */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'home' && styles.activeTabItem]}
          onPress={() => { setActiveTab('home'); setRecordsSubScreen(null); }}
        >
          <MaterialCommunityIcons name="home-outline" size={24} color={activeTab === 'home' ? Colors.primary : '#94A3B8'} />
          <Text style={[styles.tabText, activeTab === 'home' && { color: Colors.primary, fontWeight: '700' }]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'appointments' && styles.activeTabItem]}
          onPress={() => { setActiveTab('appointments'); }}
        >
          <MaterialCommunityIcons name="calendar-month-outline" size={24} color={activeTab === 'appointments' ? Colors.primary : '#94A3B8'} />
          <Text style={[styles.tabText, activeTab === 'appointments' && { color: Colors.primary, fontWeight: '700' }]}>Appointments</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'progress' && styles.activeTabItem]}
          onPress={() => { setActiveTab('progress'); setRecordsSubScreen(null); }}
        >
          <MaterialCommunityIcons name="file-document-outline" size={24} color={activeTab === 'progress' ? Colors.primary : '#94A3B8'} />
          <Text style={[styles.tabText, activeTab === 'progress' && { color: Colors.primary, fontWeight: '700' }]}>Records</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'profile' && styles.activeTabItem]}
          onPress={() => { setActiveTab('profile'); setShowEditProfile(false); setShowEmergencyContact(false); setShowNotificationPreferences(false); setShowInvoicesList(false); setShowHelpSupport(false); }}
        >
          <MaterialCommunityIcons name="account-outline" size={24} color={activeTab === 'profile' ? Colors.primary : '#94A3B8'} />
          <Text style={[styles.tabText, activeTab === 'profile' && { color: Colors.primary, fontWeight: '700' }]}>Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Stripe WebView Checkout Modal */}
      <Modal visible={stripeCheckoutData !== null} animationType="slide" onRequestClose={() => setStripeCheckoutData(null)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
          <View style={{ height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.primaryDark }}>Secure Stripe Payment</Text>
            <TouchableOpacity onPress={() => setStripeCheckoutData(null)}>
              <MaterialCommunityIcons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>
          {stripeCheckoutData && (
            <WebView
              source={{ uri: stripeCheckoutData.checkoutUrl }}
              style={{ flex: 1 }}
              onNavigationStateChange={async (navState) => {
                const { url } = navState;
                if (url.startsWith('https://success.pay') || url.includes('checkout-success')) {
                  const sessionId = stripeCheckoutData.sessionId;
                  const apptId = stripeCheckoutData.appointmentId;
                  setStripeCheckoutData(null);
                  setLoading(true);
                  try {
                    await wrapApiFetch('/payments/stripe/verify', {
                      method: 'POST',
                      body: JSON.stringify({ appointmentId: apptId, sessionId: sessionId })
                    });
                    setShowPaymentSuccess(true);
                    setPaymentAppointment(null);
                    setSelectedInvoice(null);
                    fetchDashboardData();
                  } catch (err) {
                    Alert.alert('Payment Verification Failed', err.message);
                  } finally {
                    setLoading(false);
                  }
                } else if (url.startsWith('https://cancel.pay') || url.includes('checkout-cancel')) {
                  setStripeCheckoutData(null);
                  Alert.alert('Payment Cancelled', 'You cancelled the payment transaction.');
                }
              }}
            />
          )}
        </SafeAreaView>
      </Modal>

      {/* Notifications Modal overlay */}
      <NotificationsModal
        visible={showNotificationsModal}
        onClose={() => setShowNotificationsModal(false)}
        notifications={notifications}
        selectedNotificationFilter={selectedNotificationFilter}
        setSelectedNotificationFilter={setSelectedNotificationFilter}
        onMarkRead={handleMarkNotificationRead}
        handleMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        onOpenPreferences={handleOpenPreferencesFromNotifications}
        formatNotificationTime={formatNotificationTime}
        getNotificationGroupHeader={getNotificationGroupHeader}
      />

      {/* Recent Activity Modal overlay */}
      <RecentActivityModal
        visible={showRecentActivityModal}
        onClose={() => setShowRecentActivityModal(false)}
        appointments={appointments}
        exercises={exercises}
      />

      {/* Global Picker Modal overlay */}
      <CustomPicker
        visible={pickerVisible}
        title={pickerTitle}
        options={pickerOptions}
        onSelect={(val) => {
          if (pickerCallback) pickerCallback(val);
          setPickerVisible(false);
        }}
        onClose={() => setPickerVisible(false)}
      />

      {/* Premium Document Viewer Modal */}
      <Modal
        visible={viewingDocUrl !== null}
        animationType="slide"
        onRequestClose={() => setViewingDocUrl(null)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
          {/* Header */}
          <View style={{ position: 'relative', minHeight: 65, paddingHorizontal: 16, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#FFFFFF' }}>
            <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
              <MaterialCommunityIcons name="leaf" size={60} color="#00a896" />
              <MaterialCommunityIcons name="leaf" size={40} color="#00a896" style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity 
                onPress={() => setViewingDocUrl(null)} 
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
              >
                <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
              </TouchableOpacity>
              <View style={{ flex: 1, marginRight: 40 }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: '#083b66' }} numberOfLines={1}>
                  {viewingDocTitle || 'View Document'}
                </Text>
              </View>
            </View>
          </View>

          {/* Document Content Viewport */}
          <View style={{ flex: 1, backgroundColor: '#F8FAFC', padding: 16 }}>
            {viewingDocUrl ? (
              (viewingDocUrl.startsWith('data:image') || 
               viewingDocUrl.toLowerCase().includes('.png') || 
               viewingDocUrl.toLowerCase().includes('.jpg') || 
               viewingDocUrl.toLowerCase().includes('.jpeg')) ? (
                <Image 
                  source={{ uri: viewingDocUrl }} 
                  style={{ width: '100%', height: '100%', borderRadius: 12 }}
                  resizeMode="contain"
                />
              ) : (
                <WebView 
                  source={{ 
                    uri: Platform.OS === 'android' && !viewingDocUrl.startsWith('data:')
                      ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(viewingDocUrl)}`
                      : viewingDocUrl 
                  }} 
                  style={{ flex: 1, borderRadius: 12 }}
                  startInLoadingState={true}
                  renderLoading={() => (
                    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
                      <ActivityIndicator size="large" color="#00a896" />
                    </View>
                  )}
                />
              )
            ) : null}
          </View>
        </SafeAreaView>
      </Modal>

      {/* WhatsApp-like Image Source Picker Bottom Sheet */}
      <Modal
        visible={showImagePickerOptions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowImagePickerOptions(false)}
      >
        <TouchableOpacity 
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}
          activeOpacity={1}
          onPress={() => setShowImagePickerOptions(false)}
        >
          <TouchableWithoutFeedback>
            <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#083b66', marginBottom: 20 }}>Profile photo</Text>
              
              <View style={{ flexDirection: 'row', gap: 24, justifyContent: 'flex-start' }}>
                {/* Camera Option */}
                <TouchableOpacity 
                  style={{ alignItems: 'center' }}
                  onPress={() => handleSelectImage(true)}
                >
                  <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#CEEAD6' }}>
                    <MaterialCommunityIcons name="camera" size={24} color="#137333" />
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Camera</Text>
                </TouchableOpacity>

                {/* Gallery Option */}
                <TouchableOpacity 
                  style={{ alignItems: 'center' }}
                  onPress={() => handleSelectImage(false)}
                >
                  <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#E8F0FE', alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#D2E3FC' }}>
                    <MaterialCommunityIcons name="image" size={24} color="#1A73E8" />
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Gallery</Text>
                </TouchableOpacity>

                {/* Remove Option */}
                {user?.profileImage ? (
                  <TouchableOpacity 
                    style={{ alignItems: 'center' }}
                    onPress={handleRemoveProfileImage}
                  >
                    <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#FCE8E6', alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#FAD2CF' }}>
                      <MaterialCommunityIcons name="delete" size={24} color="#C5221F" />
                    </View>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Remove</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>

      {/* Document Image Source Picker Bottom Sheet */}
      <Modal
        visible={showDocPickerOptions}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDocPickerOptions(false)}
      >
        <TouchableOpacity 
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}
          activeOpacity={1}
          onPress={() => setShowDocPickerOptions(false)}
        >
          <TouchableWithoutFeedback>
            <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#083b66', marginBottom: 20 }}>Select Document Source</Text>
              
              <View style={{ flexDirection: 'row', gap: 24, justifyContent: 'flex-start' }}>
                {/* Camera Option */}
                <TouchableOpacity 
                  style={{ alignItems: 'center' }}
                  onPress={() => handleSelectDocFile(true)}
                >
                  <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#CEEAD6' }}>
                    <MaterialCommunityIcons name="camera" size={24} color="#137333" />
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Camera</Text>
                </TouchableOpacity>

                {/* Gallery Option */}
                <TouchableOpacity 
                  style={{ alignItems: 'center' }}
                  onPress={() => handleSelectDocFile(false)}
                >
                  <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: '#E8F0FE', alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#D2E3FC' }}>
                    <MaterialCommunityIcons name="image" size={24} color="#1A73E8" />
                  </View>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>

      {/* Exit/Quit Confirmation Modal */}
      <Modal
        visible={showExitModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowExitModal(false)}
      >
        <TouchableOpacity 
          style={styles.exitModalOverlay}
          activeOpacity={1}
          onPress={() => setShowExitModal(false)}
        >
          <TouchableWithoutFeedback>
            <View style={styles.exitModalContent}>
              <View style={styles.exitIconCircle}>
                <MaterialCommunityIcons name="logout" size={40} color={Colors.primary} />
              </View>
              
              <Text style={styles.exitModalTitle}>Do you really want to quit?</Text>
              
              <Text style={styles.exitModalSubtitle}>
                {exitActionType === 'logout' 
                  ? "If you log out now, you'll need to sign in again to access your account and data."
                  : "If you quit now, you'll need to sign in again to access your account and data."}
              </Text>
              
              <TouchableOpacity 
                style={styles.exitConfirmButton}
                onPress={handleConfirmExit}
              >
                <Text style={styles.exitConfirmButtonText}>Yes, Quit</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.exitCancelButton}
                onPress={() => setShowExitModal(false)}
              >
                <Text style={styles.exitCancelButtonText}>Cancel, Stay Here</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
