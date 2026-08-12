import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert,
  StatusBar,
  SafeAreaView,
  RefreshControl
} from 'react-native';

const API_URL = 'http://10.45.84.128:5000/api/v1';

export default function App() {
  // Auth state
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Login form state
  const [clinicCode, setClinicCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // App Navigation View ('home', 'exercises', 'appointments', 'progress')
  const [activeTab, setActiveTab] = useState('home');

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
  const [selectedTherapistId, setSelectedTherapistId] = useState('');
  const [selectedRequestedDate, setSelectedRequestedDate] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [reRequestingRequestId, setReRequestingRequestId] = useState(null);
  const [apptSubTab, setApptSubTab] = useState('scheduled');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (token && user) {
      fetchDashboardData();
    }
  }, [token, user]);

  const apiFetch = async (endpoint, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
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

  const handleLogin = async () => {
    if (!clinicCode || !email || !password) {
      Alert.alert('Error', 'Please fill in all credentials');
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch('/auth/login-patient', {
        method: 'POST',
        body: JSON.stringify({ clinicCode, email, password }),
      });
      setToken(data.token);
      setUser(data.user);
    } catch (err) {
      Alert.alert('Login Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    setActiveTab('home');
    setExercises([]);
    setAppointments([]);
    setProgressLogs([]);
    setNotifications([]);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const freshUser = await apiFetch(`/patients/${user.id || user._id}`);
      if (freshUser && freshUser.data) {
        setUser({ ...freshUser.data, id: freshUser.data._id });
      }

      const exData = await apiFetch('/exercises/my-exercises');
      setExercises(exData.data);

      const apptData = await apiFetch('/appointments/my-appointments');
      setAppointments(apptData.data);

      const progData = await apiFetch(`/patients/${user.id}/progress`);
      setProgressLogs(progData.data);

      const notifData = await apiFetch('/notifications');
      setNotifications(notifData.data);

      // Fetch appointment requests
      const requestsData = await apiFetch('/appointments/requests');
      setAppointmentRequests(requestsData.data);

      // Fetch therapists for selection
      const therapistsData = await apiFetch('/users/therapists');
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
    if (!therapistId) {
      setAvailableDates([]);
      return;
    }
    try {
      const res = await apiFetch(`/appointments/therapists/${therapistId}/available-dates`);
      setAvailableDates(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to fetch therapist available dates: ' + err.message);
    }
  };

  const handleSubmitRequest = async () => {
    if (!selectedTherapistId || !selectedRequestedDate) {
      Alert.alert('Error', 'Please select a therapist and date');
      return;
    }
    setLoading(true);
    try {
      if (reRequestingRequestId) {
        await apiFetch(`/appointments/requests/${reRequestingRequestId}/respond`, {
          method: 'POST',
          body: JSON.stringify({ selectedDate: selectedRequestedDate })
        });
        Alert.alert('Success', 'Resubmitted appointment request successfully');
      } else {
        await apiFetch('/appointments/requests', {
          method: 'POST',
          body: JSON.stringify({
            therapistId: selectedTherapistId,
            requestedDate: selectedRequestedDate
          })
        });
        Alert.alert('Success', 'Appointment request submitted successfully');
      }
      setIsBooking(false);
      setReRequestingRequestId(null);
      setSelectedTherapistId('');
      setSelectedRequestedDate('');
      fetchDashboardData();
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartResubmit = async (reqObj) => {
    setReRequestingRequestId(reqObj._id);
    setSelectedTherapistId(reqObj.therapist._id || reqObj.therapist);
    setAvailableDates(reqObj.suggestedDates);
    setSelectedRequestedDate('');
    setIsBooking(true);
  };

  const handleLogCompletion = async () => {
    if (!logReps || !logPain) {
      Alert.alert('Error', 'Please provide repetitions and pain level');
      return;
    }
    setLoading(true);
    try {
      await apiFetch(`/exercises/${selectedExercise._id}/complete`, {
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

  const handlePayOnlineMobile = async (apptId, amount) => {
    try {
      setLoading(true);
      const res = await apiFetch('/payments/razorpay/order', {
        method: 'POST',
        body: JSON.stringify({ appointmentId: apptId })
      });

      Alert.alert(
        'Online Payment',
        `Collect payment of ₹${res.amount / 100} for this appointment?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => setLoading(false)
          },
          {
            text: 'Pay Now',
            onPress: async () => {
              try {
                await apiFetch('/payments/razorpay/verify', {
                  method: 'POST',
                  body: JSON.stringify({
                    appointmentId: apptId,
                    razorpay_payment_id: `pay_mobile_mock_${Date.now().toString().slice(-6)}`,
                    razorpay_order_id: res.orderId,
                    razorpay_signature: 'mock_signature'
                  })
                });
                Alert.alert('Success', 'Payment completed successfully!');
                fetchDashboardData();
              } catch (err) {
                Alert.alert('Payment Failed', err.message);
              } finally {
                setLoading(false);
              }
            }
          }
        ]
      );
    } catch (err) {
      Alert.alert('Error', err.message);
      setLoading(false);
    }
  };

  // Auth screen renderer
  if (!token || !user) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <StatusBar barStyle="light-content" />
        <View style={styles.authCard}>
          <Text style={styles.logoText}>Aura Patient</Text>
          <Text style={styles.subtitleText}>Connect to your rehabilitation portal</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Clinic Code</Text>
            <TextInput 
              style={styles.input}
              placeholder="e.g. APEX01"
              placeholderTextColor="#64748B"
              value={clinicCode}
              onChangeText={setClinicCode}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput 
              style={styles.input}
              placeholder="patient@gmail.com"
              placeholderTextColor="#64748B"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput 
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#64748B"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#6366F1" style={{ marginTop: 20 }} />
          ) : (
            <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
              <Text style={styles.buttonText}>Login to Portal</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    );
  }

  // Main client tabs renderer
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Welcome, {user.name.split(' ')[0]}</Text>
          <Text style={styles.headerSubtitle}>{user.clinic.name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Exit</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content Area */}
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintedColor="#6366F1" 
            colors={["#6366F1"]} 
          />
        }
      >
        
        {/* VIEW: HOME */}
        {activeTab === 'home' && (
          <View style={styles.viewContainer}>
            {/* Therapist Info */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Assigned Practitioner</Text>
              <Text style={styles.practitionerName}>
                {user.assignedTherapist ? user.assignedTherapist.name : 'Unassigned'}
              </Text>
              <Text style={styles.practitionerDetail}>Physiotherapy Specialist</Text>
            </View>

            {/* Recovery Milestones */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Overall Recovery Progress</Text>
              <View style={styles.progressBarContainer}>
                <View style={[styles.progressBar, { width: `${progressLogs.length > 0 ? progressLogs[progressLogs.length - 1].recoveryPercentage : 0}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {progressLogs.length > 0 ? progressLogs[progressLogs.length - 1].recoveryPercentage : 0}% Rebuilding Mobility
              </Text>
            </View>

            {/* Upcoming Appointments */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Next Scheduled Session</Text>
              {appointments.filter(a => a.status === 'Scheduled').length === 0 ? (
                <Text style={styles.noDataText}>No upcoming appointments scheduled.</Text>
              ) : (
                <View>
                  <Text style={styles.appointmentTime}>
                    {new Date(appointments.filter(a => a.status === 'Scheduled')[0].date).toLocaleDateString()} at{' '}
                    {new Date(appointments.filter(a => a.status === 'Scheduled')[0].date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <Text style={styles.appointmentDetails}>
                    Branch: {appointments.filter(a => a.status === 'Scheduled')[0].branch.name}
                  </Text>
                </View>
              )}
            </View>

            {/* Notification Simulation Logs */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Notifications Inbox</Text>
              {notifications.length === 0 ? (
                <Text style={styles.noDataText}>Inbox is empty.</Text>
              ) : (
                notifications.slice(0, 3).map((n, idx) => (
                  <View key={idx} style={styles.notificationItem}>
                    <Text style={[styles.notificationType, { color: n.type === 'Exercise' ? '#10B981' : n.type === 'FollowUp' ? '#F43F5E' : '#6366F1' }]}>
                      {n.type} Alert
                    </Text>
                    <Text style={styles.notificationMessage}>{n.message}</Text>
                  </View>
                ))
              )}
            </View>

            {/* Treatment Plan Card */}
            {user.treatmentPlan && user.treatmentPlan.status !== 'None' && (
              <View style={styles.card}>
                <Text style={styles.cardHeader}>Active Treatment Plan</Text>
                <Text style={styles.practitionerName}>{user.treatmentPlan.condition}</Text>
                <Text style={[styles.practitionerDetail, { marginTop: 6 }]}>
                  🎯 Goals: {user.treatmentPlan.goals}
                </Text>
                <Text style={[styles.practitionerDetail, { marginTop: 4 }]}>
                  📅 Frequency: {user.treatmentPlan.frequency} ({user.treatmentPlan.duration})
                </Text>
                <View style={{ marginTop: 8, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: 4, alignSelf: 'flex-start' }}>
                  <Text style={{ fontSize: 11, color: '#6366F1', fontWeight: '700' }}>
                    Status: {user.treatmentPlan.status}
                  </Text>
                </View>
              </View>
            )}

            {/* Clinical Profile Card */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>My Clinical Profile</Text>
              <Text style={[styles.practitionerDetail, { marginTop: 4 }]}>
                ⚠️ Allergies: <Text style={{ color: '#F43F5E', fontWeight: '700' }}>{user.allergies || 'None reported'}</Text>
              </Text>
              <Text style={[styles.practitionerDetail, { marginTop: 4 }]}>
                💊 Medications: <Text style={{ color: '#F8FAFC', fontWeight: '600' }}>{user.currentMedications || 'None'}</Text>
              </Text>
              <Text style={[styles.practitionerDetail, { marginTop: 4 }]}>
                🩹 Previous Injuries: <Text style={{ color: '#F8FAFC', fontWeight: '600' }}>{user.previousInjuries || 'None'}</Text>
              </Text>
              {user.relevantClinicalInfo ? (
                <Text style={[styles.practitionerDetail, { marginTop: 4 }]}>
                  🩺 Clinical Notes: <Text style={{ color: '#F8FAFC' }}>{user.relevantClinicalInfo}</Text>
                </Text>
              ) : null}
            </View>

            {/* Medical Documents Card */}
            {user.medicalDocuments && user.medicalDocuments.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardHeader}>My Clinical Documents</Text>
                {user.medicalDocuments.map((doc, idx) => (
                  <View key={idx} style={{ marginTop: 8, padding: 10, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 6, borderColor: 'rgba(255,255,255,0.05)', borderWidth: 1 }}>
                    <Text style={{ color: '#F8FAFC', fontSize: 13, fontWeight: '700' }}>{doc.title}</Text>
                    <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>Shared: {new Date(doc.uploadedAt).toLocaleDateString()}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* VIEW: EXERCISES */}
        {activeTab === 'exercises' && (
          <View style={styles.viewContainer}>
            <Text style={styles.viewTitle}>Assigned Exercises</Text>
            {exercises.length === 0 ? (
              <Text style={styles.noDataText}>No exercises assigned by your therapist.</Text>
            ) : (
              exercises.map(ex => (
                <View key={ex._id} style={styles.card}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text style={styles.exerciseTitle}>{ex.title}</Text>
                    <Text style={styles.difficultyBadge}>{ex.difficulty}</Text>
                  </View>
                  <Text style={styles.exerciseDesc}>{ex.description}</Text>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Reps:</Text>
                    <Text style={styles.detailValue}>{ex.repetitions}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Frequency:</Text>
                    <Text style={styles.detailValue}>{ex.frequency}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Est. Duration:</Text>
                    <Text style={styles.detailValue}>{ex.duration} mins</Text>
                  </View>

                  <TouchableOpacity 
                    style={styles.completeButton}
                    onPress={() => setSelectedExercise(ex)}
                  >
                    <Text style={styles.completeButtonText}>Log Today's Completion</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}

            {/* Completion Form Modal-like view */}
            {selectedExercise && (
              <View style={[styles.card, { borderColor: '#10B981', borderWidth: 1, marginTop: 20 }]}>
                <Text style={styles.cardHeader}>Log: {selectedExercise.title}</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Repetitions Completed</Text>
                  <TextInput 
                    style={styles.input} 
                    value={logReps}
                    onChangeText={setLogReps}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Pain Score (1 = Low Pain, 10 = Severe Pain)</Text>
                  <TextInput 
                    style={styles.input} 
                    value={logPain}
                    onChangeText={setLogPain}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Notes / Comments</Text>
                  <TextInput 
                    style={styles.input} 
                    value={logNotes}
                    onChangeText={setLogNotes}
                    placeholder="E.g. felt minor pop, ROM was good"
                    placeholderTextColor="#64748B"
                  />
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                  <TouchableOpacity 
                    style={[styles.primaryButton, { flex: 1, backgroundColor: '#10B981', marginTop: 0 }]}
                    onPress={handleLogCompletion}
                  >
                    <Text style={styles.buttonText}>Submit Logs</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.logoutButton, { flex: 1, backgroundColor: '#F43F5E', justifyContent: 'center', alignItems: 'center' }]}
                    onPress={() => setSelectedExercise(null)}
                  >
                    <Text style={styles.logoutText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* VIEW: APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <View style={styles.viewContainer}>
            {isBooking ? (
              <View style={{ marginBottom: 40 }}>
                <Text style={styles.viewTitle}>
                  {reRequestingRequestId ? 'Select Alternative Date' : 'Request Appointment'}
                </Text>
                
                <Text style={[styles.label, { marginBottom: 10, fontSize: 14 }]}>
                  Choose Practitioner
                </Text>
                {therapists.length === 0 ? (
                  <Text style={styles.noDataText}>No therapists available.</Text>
                ) : (
                  <View style={{ gap: 10, marginBottom: 20 }}>
                    {therapists.map(t => {
                      const isSelected = selectedTherapistId === t._id;
                      return (
                        <TouchableOpacity
                          key={t._id}
                          style={{
                            padding: 16,
                            borderRadius: 10,
                            borderWidth: isSelected ? 2 : 1,
                            borderColor: isSelected ? '#6366F1' : 'rgba(255,255,255,0.08)',
                            backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.1)' : '#141B2D'
                          }}
                          onPress={() => {
                            if (!reRequestingRequestId) {
                              handleSelectTherapist(t._id);
                            }
                          }}
                          disabled={!!reRequestingRequestId}
                        >
                          <Text style={{ fontWeight: '700', fontSize: 16, color: isSelected ? '#6366F1' : '#F8FAFC' }}>
                            {t.name}
                          </Text>
                          <Text style={{ fontSize: 12, color: isSelected ? '#A5B4FC' : '#94A3B8', marginTop: 4 }}>
                            Branch: {t.branch ? t.branch.name : 'Main clinic'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {selectedTherapistId ? (
                  <View style={{ marginBottom: 20 }}>
                    <Text style={[styles.label, { marginBottom: 10, fontSize: 14 }]}>
                      Choose Available Date
                    </Text>
                    {availableDates.length === 0 ? (
                      <Text style={styles.noDataText}>No availability found for next 14 days.</Text>
                    ) : (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row', paddingVertical: 5 }}>
                        {availableDates.map((dateStr, idx) => {
                          const dateObj = new Date(dateStr);
                          const isSelected = selectedRequestedDate === dateStr;
                          return (
                            <TouchableOpacity
                              key={idx}
                              style={{
                                padding: 12,
                                borderRadius: 10,
                                borderWidth: isSelected ? 2 : 1,
                                borderColor: isSelected ? '#6366F1' : 'rgba(255,255,255,0.08)',
                                backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.1)' : '#141B2D',
                                alignItems: 'center',
                                minWidth: 80,
                                marginRight: 10
                              }}
                              onPress={() => setSelectedRequestedDate(dateStr)}
                            >
                              <Text style={{ fontSize: 12, color: isSelected ? '#6366F1' : '#94A3B8' }}>
                                {dateObj.toLocaleDateString([], { weekday: 'short' })}
                              </Text>
                              <Text style={{ fontSize: 18, fontWeight: '700', color: isSelected ? '#6366F1' : '#F8FAFC', marginVertical: 2 }}>
                                {dateObj.getDate()}
                              </Text>
                              <Text style={{ fontSize: 12, color: isSelected ? '#6366F1' : '#94A3B8' }}>
                                {dateObj.toLocaleDateString([], { month: 'short' })}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    )}
                  </View>
                ) : null}

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                  <TouchableOpacity
                    style={[styles.primaryButton, { flex: 1, backgroundColor: '#3B82F6', marginTop: 0 }]}
                    onPress={handleSubmitRequest}
                  >
                    <Text style={styles.buttonText}>Submit Request</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.logoutButton, { flex: 1, backgroundColor: '#F43F5E', justifyContent: 'center', alignItems: 'center' }]}
                    onPress={() => {
                      setIsBooking(false);
                      setReRequestingRequestId(null);
                      setSelectedTherapistId('');
                      setSelectedRequestedDate('');
                    }}
                  >
                    <Text style={styles.logoutText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={{ marginBottom: 40 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <Text style={styles.viewTitle}>My Sessions</Text>
                  <TouchableOpacity
                    style={{
                      backgroundColor: '#3B82F6',
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: 6
                    }}
                    onPress={() => {
                      setIsBooking(true);
                      setSelectedTherapistId('');
                      setSelectedRequestedDate('');
                      setAvailableDates([]);
                    }}
                  >
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>+ Request Session</Text>
                  </TouchableOpacity>
                </View>

                {/* Sub-tab segmented bar */}
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      alignItems: 'center',
                      borderBottomWidth: 2,
                      borderBottomColor: apptSubTab === 'scheduled' ? '#3B82F6' : 'transparent'
                    }}
                    onPress={() => setApptSubTab('scheduled')}
                  >
                    <Text style={{ fontWeight: apptSubTab === 'scheduled' ? '700' : '400', color: apptSubTab === 'scheduled' ? '#3B82F6' : '#64748B' }}>
                      Scheduled
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      alignItems: 'center',
                      borderBottomWidth: 2,
                      borderBottomColor: apptSubTab === 'requests' ? '#3B82F6' : 'transparent'
                    }}
                    onPress={() => setApptSubTab('requests')}
                  >
                    <Text style={{ fontWeight: apptSubTab === 'requests' ? '700' : '400', color: apptSubTab === 'requests' ? '#3B82F6' : '#64748B' }}>
                      Requests
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      alignItems: 'center',
                      borderBottomWidth: 2,
                      borderBottomColor: apptSubTab === 'completed' ? '#3B82F6' : 'transparent'
                    }}
                    onPress={() => setApptSubTab('completed')}
                  >
                    <Text style={{ fontWeight: apptSubTab === 'completed' ? '700' : '400', color: apptSubTab === 'completed' ? '#3B82F6' : '#64748B' }}>
                      History
                    </Text>
                  </TouchableOpacity>
                </View>

                {apptSubTab === 'scheduled' && (
                  <View>
                    {appointments.filter(a => a.status === 'Scheduled').length === 0 ? (
                      <Text style={styles.noDataText}>No scheduled sessions.</Text>
                    ) : (
                      appointments.filter(a => a.status === 'Scheduled').map(appt => (
                        <View key={appt._id} style={styles.card}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={styles.appointmentTime}>
                              {new Date(appt.date).toLocaleDateString()} at{' '}
                              {new Date(appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Text style={[styles.statusBadge, { color: '#3B82F6' }]}>
                              Scheduled
                            </Text>
                          </View>
                          <Text style={styles.appointmentDetails}>Practitioner: {appt.therapist.name}</Text>
                          <Text style={styles.appointmentDetails}>Branch: {appt.branch.name}</Text>
                          {appt.notes && <Text style={styles.appointmentNotes}>Notes: {appt.notes}</Text>}

                          {/* Payment Section */}
                          <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Text style={{ fontSize: 13, color: '#94A3B8' }}>
                                Appointment Fee: <Text style={{ fontWeight: '700', color: '#F8FAFC' }}>${appt.appointmentFee || 0}</Text>
                              </Text>
                              <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, backgroundColor: appt.paymentStatus === 'Paid' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)' }}>
                                <Text style={{ fontSize: 11, fontWeight: '700', color: appt.paymentStatus === 'Paid' ? '#10B981' : '#F43F5E', textTransform: 'uppercase' }}>
                                  {appt.paymentStatus || 'Unpaid'}
                                </Text>
                              </View>
                            </View>

                            {appt.paymentStatus !== 'Paid' && (
                              <TouchableOpacity 
                                style={{
                                  backgroundColor: 'rgba(99, 102, 241, 0.1)',
                                  borderColor: 'rgba(99, 102, 241, 0.2)',
                                  borderWidth: 1,
                                  borderRadius: 8,
                                  padding: 10,
                                  alignItems: 'center',
                                  marginTop: 10,
                                }}
                                onPress={() => handlePayOnlineMobile(appt._id, appt.appointmentFee)}
                              >
                                <Text style={{ color: '#6366F1', fontWeight: '600', fontSize: 13 }}>
                                  💳 Pay Online (${appt.appointmentFee || 0})
                                </Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        </View>
                      ))
                    )}
                  </View>
                )}

                {apptSubTab === 'requests' && (
                  <View>
                    {appointmentRequests.length === 0 ? (
                      <Text style={styles.noDataText}>No requests submitted.</Text>
                    ) : (
                      appointmentRequests.map(req => (
                        <View key={req._id} style={[styles.card, req.status === 'Rejected' && { borderColor: '#F43F5E', borderWidth: 1 }]}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={styles.appointmentTime}>
                              Preferred: {new Date(req.requestedDate).toLocaleDateString()}
                            </Text>
                            <Text style={[styles.statusBadge, { color: req.status === 'Rejected' ? '#F43F5E' : '#F59E0B' }]}>
                              {req.status}
                            </Text>
                          </View>
                          <Text style={styles.appointmentDetails}>Practitioner: {req.therapist?.name || 'N/A'}</Text>
                          {req.status === 'Rejected' && (
                            <View style={{ marginTop: 8, padding: 8, backgroundColor: 'rgba(244, 63, 94, 0.05)', borderRadius: 4 }}>
                              <Text style={{ color: '#F43F5E', fontSize: 12, fontWeight: '600', marginBottom: 6 }}>
                                Reason: {req.rejectionReason || 'No reason provided.'}
                              </Text>
                              {req.suggestedDates && req.suggestedDates.length > 0 && (
                                <View>
                                  <Text style={{ fontSize: 12, color: '#1E293B', fontWeight: '700', marginBottom: 4 }}>
                                    Suggested Alternative Dates:
                                  </Text>
                                  <TouchableOpacity
                                    style={{
                                      backgroundColor: '#F43F5E',
                                      paddingVertical: 6,
                                      paddingHorizontal: 10,
                                      borderRadius: 4,
                                      alignSelf: 'flex-start',
                                      marginTop: 4
                                    }}
                                    onPress={() => handleStartResubmit(req)}
                                  >
                                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>
                                      Review & Resubmit
                                    </Text>
                                  </TouchableOpacity>
                                </View>
                              )}
                            </View>
                          )}
                        </View>
                      ))
                    )}
                  </View>
                )}

                {apptSubTab === 'completed' && (
                  <View>
                    {appointments.filter(a => a.status === 'Completed' || a.status === 'Cancelled').length === 0 ? (
                      <Text style={styles.noDataText}>No past sessions in history.</Text>
                    ) : (
                      appointments.filter(a => a.status === 'Completed' || a.status === 'Cancelled').map(appt => (
                        <View key={appt._id} style={styles.card}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={styles.appointmentTime}>
                              {new Date(appt.date).toLocaleDateString()} at{' '}
                              {new Date(appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Text style={[styles.statusBadge, { color: appt.status === 'Completed' ? '#10B981' : '#F43F5E' }]}>
                              {appt.status}
                            </Text>
                          </View>
                          <Text style={styles.appointmentDetails}>Practitioner: {appt.therapist.name}</Text>
                          <Text style={styles.appointmentDetails}>Branch: {appt.branch.name}</Text>
                          {appt.notes && <Text style={styles.appointmentNotes}>Treatment Notes: {appt.notes}</Text>}
                        </View>
                      ))
                    )}
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        {/* VIEW: PROGRESS TRACKER */}
        {activeTab === 'progress' && (
          <View style={styles.viewContainer}>
            <Text style={styles.viewTitle}>Recovery Milestones</Text>
            {progressLogs.length === 0 ? (
              <Text style={styles.noDataText}>No therapist evaluations recorded yet.</Text>
            ) : (
              progressLogs.map(log => (
                <View key={log._id} style={styles.card}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text style={styles.progressDate}>{new Date(log.date).toLocaleDateString()}</Text>
                    <Text style={styles.progressPercent}>{log.recoveryPercentage}% Recovery</Text>
                  </View>
                  <View style={styles.metricRow}>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>Pain Score</Text>
                      <Text style={[styles.metricValue, { color: '#F43F5E' }]}>{log.painLevel}/10</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Text style={styles.metricLabel}>Mobility</Text>
                      <Text style={[styles.metricValue, { color: '#10B981' }]}>{log.mobilityScore}/10</Text>
                    </View>
                  </View>
                  {log.therapistNotes && (
                    <View style={styles.notesContainer}>
                      <Text style={styles.notesHeader}>Therapist Evaluation Notes:</Text>
                      <Text style={styles.notesBody}>{log.therapistNotes}</Text>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}

      </ScrollView>

      {/* Tab Navigation Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'home' && styles.activeTabItem]}
          onPress={() => setActiveTab('home')}
        >
          <Text style={styles.tabIcon}>🏠</Text>
          <Text style={styles.tabText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'exercises' && styles.activeTabItem]}
          onPress={() => setActiveTab('exercises')}
        >
          <Text style={styles.tabIcon}>🏋️</Text>
          <Text style={styles.tabText}>Exercises</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'appointments' && styles.activeTabItem]}
          onPress={() => setActiveTab('appointments')}
        >
          <Text style={styles.tabIcon}>📅</Text>
          <Text style={styles.tabText}>Sessions</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tabItem, activeTab === 'progress' && styles.activeTabItem]}
          onPress={() => setActiveTab('progress')}
        >
          <Text style={styles.tabIcon}>📈</Text>
          <Text style={styles.tabText}>Progress</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F19',
  },
  authContainer: {
    flex: 1,
    backgroundColor: '#0B0F19',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  authCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#141B2D',
    borderRadius: 14,
    padding: 30,
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#6366F1',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitleText: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: 'rgba(15, 22, 36, 0.6)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    color: '#F8FAFC',
    fontSize: 15,
  },
  primaryButton: {
    backgroundColor: '#6366F1',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(244,63,94,0.1)',
    borderRadius: 6,
    borderColor: 'rgba(244,63,94,0.2)',
    borderWidth: 1,
  },
  logoutText: {
    color: '#F43F5E',
    fontWeight: '600',
    fontSize: 13,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  viewContainer: {
    marginBottom: 80,
  },
  viewTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#1C253D',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  cardHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  practitionerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  practitionerDetail: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#10B981',
  },
  progressText: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  appointmentTime: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  appointmentDetails: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 4,
  },
  appointmentNotes: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 8,
    lineHeight: 16,
  },
  noDataText: {
    fontSize: 14,
    color: '#64748B',
    fontStyle: 'italic',
  },
  notificationItem: {
    borderBottomColor: 'rgba(255,255,255,0.05)',
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  notificationType: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#F8FAFC',
  },
  exerciseTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#6366F1',
  },
  difficultyBadge: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  exerciseDesc: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  detailLabel: {
    width: 100,
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13,
    color: '#F8FAFC',
  },
  completeButton: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    marginTop: 14,
  },
  completeButtonText: {
    color: '#10B981',
    fontWeight: '600',
    fontSize: 14,
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#141B2D',
    borderTopColor: 'rgba(255,255,255,0.08)',
    borderTopWidth: 1,
    flexDirection: 'row',
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabItem: {
    borderTopColor: '#6366F1',
    borderTopWidth: 2,
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  tabText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  statusBadge: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  progressDate: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  progressPercent: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
  },
  metricRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 10,
  },
  metricItem: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
    textTransform: 'uppercase',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
  },
  notesContainer: {
    marginTop: 12,
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 6,
  },
  notesHeader: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  notesBody: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 4,
  }
});
