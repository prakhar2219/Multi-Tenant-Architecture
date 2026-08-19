import React from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';
const formatTime12Hour = (timeStr) => {
  if (!timeStr) return '';
  const [hoursStr, minutesStr] = timeStr.split(':');
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = String(minutes).padStart(2, '0');
  return `${displayHours}:${displayMinutes} ${ampm}`;
};

export default function AppointmentsScreen({
  user,
  appointments = [],
  appointmentRequests = [],
  therapists = [],
  apptSubTab,
  setApptSubTab,
  selectedAppointment,
  setSelectedAppointment,
  paymentAppointment,
  setPaymentAppointment,
  invoiceAppointment,
  setInvoiceAppointment,
  showPaymentSuccess,
  setShowPaymentSuccess,
  isBooking,
  setIsBooking,
  bookingStep,
  setBookingStep,
  selectedBranchId,
  setSelectedBranchId,
  selectedTherapistId,
  setSelectedTherapistId,
  selectedRequestedDate,
  setSelectedRequestedDate,
  selectedTimeSlot,
  setSelectedTimeSlot,
  bookingReason,
  setBookingReason,
  bookingNotes,
  setBookingNotes,
  availableDates = [],
  availableSlots = [],
  handleSelectTherapist,
  handleSubmitRequest,
  handlePayOnlineMobile,
  handleDownloadInvoice
}) {
  const isSubViewOpen = () => {
    return (
      selectedAppointment !== null ||
      paymentAppointment !== null ||
      invoiceAppointment !== null ||
      isBooking === true ||
      showPaymentSuccess === true
    );
  };

  return (
    <View style={[styles.viewContainer, { marginTop: isSubViewOpen() ? 5 : -5 }]}>
      
      {/* SCREEN 9: PAYMENT SUCCESS */}
      {showPaymentSuccess ? (
        <View style={[styles.apptCard, { alignItems: 'center', paddingVertical: 40 }]}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <MaterialCommunityIcons name="check-circle" size={54} color="#137333" />
          </View>
          <Text style={[styles.sectionHeaderTitle, { fontSize: 22, color: '#137333', marginBottom: 10 }]}>Payment Successful!</Text>
          <Text style={{ fontSize: 14, color: Colors.textSecondary, textAlign: 'center', paddingHorizontal: 20, marginBottom: 8 }}>
            Your payment of ₹500 has been received successfully.
          </Text>
          <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primaryDark, marginBottom: 30 }}>Invoice #INV1024</Text>

          <TouchableOpacity 
            style={[styles.primaryButton, { width: '100%', marginBottom: 12 }]} 
            onPress={() => {
              const paidAppts = appointments.filter(a => a.paymentStatus === 'Paid');
              if (paidAppts.length > 0) {
                setInvoiceAppointment(paidAppts[0]);
              }
              setShowPaymentSuccess(false);
            }}
          >
            <Text style={styles.buttonText}>View Invoice</Text>
          </TouchableOpacity>
        </View>
      ) : invoiceAppointment ? (
        // SCREEN 8: INVOICE DETAILS
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity 
                onPress={() => setInvoiceAppointment(null)} 
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
              >
                <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
              </TouchableOpacity>
              <Text style={[styles.sectionHeaderTitle, { marginBottom: 0 }]}>Invoice</Text>
            </View>
            <TouchableOpacity 
              onPress={() => handleDownloadInvoice(invoiceAppointment)}
              hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}
            >
              <MaterialCommunityIcons name="download" size={22} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.apptCard}>

            {/* Clinic Logo Blended Header */}
            <View style={{ alignItems: 'center', marginBottom: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
              <Image source={require('../../../../assets/logo.png')} style={{ width: 120, height: 40 }} resizeMode="contain" />
              <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 4 }}>
                {new Date(invoiceAppointment.date).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })} • {invoiceAppointment.startTime ? formatTime12Hour(invoiceAppointment.startTime) : ''}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, color: Colors.textSecondary, textTransform: 'uppercase' }}>Bill To</Text>
                <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark, marginTop: 2 }}>{user.name}</Text>
                <Text style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 1 }}>{user.phone || user.phoneNumber || '+91 98765 43210'}</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={{ fontSize: 12, color: Colors.textSecondary, textTransform: 'uppercase', textAlign: 'right' }}>Therapist</Text>
                <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark, marginTop: 2, textAlign: 'right' }}>
                  Dr. {invoiceAppointment.therapist ? invoiceAppointment.therapist.name : 'Therapist'}
                </Text>
                <Text style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 1, textAlign: 'right' }}>Physiotherapist</Text>
              </View>
            </View>

            {/* Items List Table */}
            <View style={{ marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.textSecondary, flex: 2 }}>Item</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.textSecondary, flex: 3 }}>Description</Text>
                <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.textSecondary, textAlign: 'right', flex: 2 }}>Amount</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.primaryDark, flex: 2 }}>Consultation Fee</Text>
                <Text style={{ fontSize: 13, color: Colors.textSecondary, flex: 3 }}>Physiotherapy Session with Dr. {invoiceAppointment.therapist ? invoiceAppointment.therapist.name : 'Therapist'}</Text>
                <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.primaryDark, textAlign: 'right', flex: 2 }}>₹{invoiceAppointment.appointmentFee || 500}.00</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primaryDark, flex: 5 }}>Total</Text>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primary, textAlign: 'right', flex: 2 }}>₹{invoiceAppointment.appointmentFee || 500}.00</Text>
              </View>
            </View>

            <View style={{ padding: 12, borderRadius: 8, backgroundColor: invoiceAppointment.paymentStatus === 'Paid' ? '#E6F4EA' : '#FFFBEB', flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 }}>
              <MaterialCommunityIcons name={invoiceAppointment.paymentStatus === 'Paid' ? "check-circle" : "alert-circle"} size={18} color={invoiceAppointment.paymentStatus === 'Paid' ? "#137333" : "#F59E0B"} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: invoiceAppointment.paymentStatus === 'Paid' ? "#137333" : "#B45309" }}>
                Payment {invoiceAppointment.paymentStatus === 'Paid' ? 'Completed' : 'Pending'}
              </Text>
            </View>

            <Text style={{ fontSize: 12, color: Colors.borderLight, textAlign: 'center', fontStyle: 'italic' }}>Thank you for choosing CareStack!</Text>

            <TouchableOpacity 
              style={{ marginTop: 20, alignSelf: 'center', padding: 8 }}
              onPress={() => setInvoiceAppointment(null)}
            >
              <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 14 }}>Back to List</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : paymentAppointment ? (
        // SCREEN 7: CHECK-IN & PAYMENT
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity 
              onPress={() => setPaymentAppointment(null)} 
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
            >
              <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Check-in & Payment</Text>
          </View>
          <View style={styles.apptCard}>
            
            <View style={styles.doctorInfoRow}>
              <Image source={require('../../../../assets/splash-icon.png')} style={styles.doctorAvatar} />
              <View style={styles.doctorTextContainer}>
                <Text style={styles.doctorName}>Dr. {paymentAppointment.therapist?.name}</Text>
                <Text style={styles.doctorSpecialty}>Physiotherapist</Text>
              </View>
            </View>

            <View style={styles.apptDetailDivider} />

            <View style={{ gap: 8, marginBottom: 20 }}>
              <Text style={{ fontSize: 13, color: Colors.textSecondary }}>
                📅 Date: <Text style={{ fontWeight: '600', color: Colors.primaryDark }}>{new Date(paymentAppointment.date).toLocaleDateString()}</Text>
              </Text>
              <Text style={{ fontSize: 13, color: Colors.textSecondary }}>
                ⏰ Time: <Text style={{ fontWeight: '600', color: Colors.primaryDark }}>{paymentAppointment.startTime ? formatTime12Hour(paymentAppointment.startTime) : ''}</Text>
              </Text>
              <Text style={{ fontSize: 13, color: Colors.textSecondary }}>
                📍 Branch: <Text style={{ fontWeight: '600', color: Colors.primaryDark }}>{paymentAppointment.branch?.name}</Text>
              </Text>
            </View>

            <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark, marginBottom: 10 }}>Payment Details</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ fontSize: 14, color: Colors.textSecondary }}>Appointment Fee</Text>
              <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark }}>₹{paymentAppointment.appointmentFee || 500}</Text>
            </View>

            <View style={{ padding: 12, borderRadius: 8, backgroundColor: paymentAppointment.paymentStatus === 'Paid' ? '#E6F4EA' : '#FFFBEB', flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 24 }}>
              <MaterialCommunityIcons name={paymentAppointment.paymentStatus === 'Paid' ? "check-circle" : "alert-circle"} size={18} color={paymentAppointment.paymentStatus === 'Paid' ? "#137333" : "#F59E0B"} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: paymentAppointment.paymentStatus === 'Paid' ? "#137333" : "#B45309" }}>
                Payment {paymentAppointment.paymentStatus === 'Paid' ? 'Completed' : 'Pending'}
              </Text>
            </View>

            {paymentAppointment.paymentStatus !== 'Paid' ? (
              <View>
                <TouchableOpacity 
                  style={[styles.primaryButton, { marginBottom: 12 }]} 
                  onPress={() => handlePayOnlineMobile(paymentAppointment._id, paymentAppointment.appointmentFee)}
                >
                  <Text style={styles.buttonText}>Pay Online Now</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity 
                style={[styles.primaryButton, { marginBottom: 12 }]}
                onPress={() => setInvoiceAppointment(paymentAppointment)}
              >
                <Text style={styles.buttonText}>Show Invoice</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity 
              style={{ alignSelf: 'center', padding: 8 }}
              onPress={() => setPaymentAppointment(null)}
            >
              <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 14 }}>Cancel Checkout</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : selectedAppointment ? (
        // SCREEN 2: APPOINTMENT DETAILS
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity 
              onPress={() => setSelectedAppointment(null)} 
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
            >
              <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Appointment Details</Text>
          </View>
          <View style={styles.apptCard}>
            <View style={[styles.doctorInfoRow, { marginBottom: 16 }]}>
              <Image source={require('../../../../assets/splash-icon.png')} style={styles.doctorAvatar} />
              <View style={styles.doctorTextContainer}>
                <Text style={styles.doctorName}>Dr. {selectedAppointment.therapist?.name}</Text>
                <Text style={styles.doctorSpecialty}>Physiotherapist</Text>
              </View>
              <TouchableOpacity style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6F4F2', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name="phone" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Info table list */}
            <View style={{ gap: 12, marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 13, color: Colors.textSecondary }}>Date</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primaryDark }}>
                  {new Date(selectedAppointment.date).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 13, color: Colors.textSecondary }}>Time</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primaryDark }}>
                  {selectedAppointment.startTime ? formatTime12Hour(selectedAppointment.startTime) : ''}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 13, color: Colors.textSecondary }}>Branch</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primaryDark, textAlign: 'right', flex: 1, marginLeft: 10 }}>
                  {selectedAppointment.branch?.name}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 13, color: Colors.textSecondary }}>Appointment Type</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primaryDark }}>Physiotherapy Session</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 13, color: Colors.textSecondary }}>Status</Text>
                <View style={styles.upcomingBadge}>
                  <Text style={styles.upcomingBadgeText}>{selectedAppointment.status}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
                <Text style={{ fontSize: 13, color: Colors.textSecondary }}>Notes</Text>
                <Text style={{ fontSize: 13, color: Colors.textSecondary, textAlign: 'right', flex: 1, marginLeft: 10 }}>
                  {selectedAppointment.notes || 'Please arrive 10 mins early'}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity 
                style={[styles.viewInvoiceButton, { flex: 1, paddingVertical: 12 }]}
                onPress={() => {
                  Alert.alert('Reschedule', 'To reschedule, please contact clinic receptionist or submit a new appointment request.');
                }}
              >
                <Text style={[styles.viewInvoiceButtonText, { flex: 1, textAlign: 'center' }]}>Reschedule</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={{ flex: 1, borderColor: '#EF4444', borderWidth: 1, borderRadius: 8, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' }}
                onPress={() => {
                  Alert.alert('Cancel Session', 'Are you sure you want to cancel this appointment?', [
                    { text: 'No', style: 'cancel' },
                    { text: 'Yes', style: 'destructive', onPress: () => {
                      Alert.alert('Request Submitted', 'Cancellation request submitted to receptionist.');
                      setSelectedAppointment(null);
                    }}
                  ]);
                }}
              >
                <Text style={{ color: '#EF4444', fontWeight: '700', fontSize: 13 }}>Cancel</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={{ marginTop: 20, alignSelf: 'center', padding: 8 }}
              onPress={() => setSelectedAppointment(null)}
            >
              <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 14 }}>Back to List</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : isBooking ? (
        // BOOKING FLOW (Step 1, 2, 3, 4)
        <View>
          {/* Local Header */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity 
              onPress={() => {
                if (bookingStep > 1) {
                  setBookingStep(bookingStep - 1);
                } else {
                  setIsBooking(false);
                }
              }} 
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
            >
              <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Book Appointment</Text>
          </View>
          {/* Step indicator */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            {[1, 2, 3, 4].map(s => {
              const isActive = bookingStep === s;
              const isPassed = bookingStep > s;
              return (
                <View key={s} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: isPassed || isActive ? Colors.primary : '#E2E8F0', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>{s}</Text>
                  </View>
                  {s < 4 && <View style={{ width: 40, height: 2, backgroundColor: isPassed ? Colors.primary : '#E2E8F0' }} />}
                </View>
              );
            })}
          </View>

          {/* STEP 1: SELECT BRANCH */}
          {bookingStep === 1 && (
            <View>
              <Text style={[styles.sectionHeaderTitle, { fontSize: 18, marginBottom: 12 }]}>Select Branch</Text>
              {(() => {
                const branches = [];
                const branchIds = new Set();
                therapists.forEach(t => {
                  if (t.branch && !branchIds.has(t.branch._id)) {
                    branchIds.add(t.branch._id);
                    branches.push(t.branch);
                  }
                });

                if (branches.length === 0) {
                  return <Text style={styles.noDataText}>No branch locations available.</Text>;
                }

                return (
                  <View style={{ gap: 12, marginBottom: 20 }}>
                    {branches.map(b => {
                      const isSelected = selectedBranchId === b._id;
                      return (
                        <TouchableOpacity 
                          key={b._id} 
                          style={[styles.activityItem, isSelected && { borderColor: Colors.primary, borderWidth: 2 }]}
                          onPress={() => setSelectedBranchId(b._id)}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={styles.activityTitle}>{b.name}</Text>
                            <Text style={styles.activitySubtitle}>{b.address || 'Clinic Branch Address'}</Text>
                          </View>
                          <MaterialCommunityIcons 
                            name={isSelected ? "check-circle" : "checkbox-blank-circle-outline"} 
                            size={22} 
                            color={isSelected ? Colors.primary : "#CBD5E1"} 
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                );
              })()}
              <TouchableOpacity 
                style={[styles.primaryButton, { width: '100%', marginTop: 0, opacity: selectedBranchId ? 1 : 0.5 }]}
                onPress={() => selectedBranchId && setBookingStep(2)}
                disabled={!selectedBranchId}
              >
                <Text style={styles.buttonText}>Continue</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 2: SELECT THERAPIST */}
          {bookingStep === 2 && (
            <View>
              <Text style={[styles.sectionHeaderTitle, { fontSize: 18, marginBottom: 12 }]}>Select Therapist</Text>
              {(() => {
                const filteredTherapists = therapists.filter(t => t.branch && t.branch._id === selectedBranchId);
                
                if (filteredTherapists.length === 0) {
                  return <Text style={styles.noDataText}>No therapists assigned to this branch.</Text>;
                }

                return (
                  <View style={{ gap: 12, marginBottom: 20 }}>
                    {filteredTherapists.map(t => {
                      const isSelected = selectedTherapistId === t._id;
                      return (
                        <TouchableOpacity 
                          key={t._id} 
                          style={[styles.activityItem, isSelected && { borderColor: Colors.primary, borderWidth: 2 }]}
                          onPress={() => handleSelectTherapist(t._id)}
                        >
                          <Image source={require('../../../../assets/splash-icon.png')} style={{ width: 44, height: 44, borderRadius: 22 }} />
                          <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={styles.activityTitle}>Dr. {t.name}</Text>
                            <Text style={styles.activitySubtitle}>Physiotherapist • 8+ Years Exp</Text>
                          </View>
                          <MaterialCommunityIcons 
                            name={isSelected ? "check-circle" : "checkbox-blank-circle-outline"} 
                            size={22} 
                            color={isSelected ? Colors.primary : "#CBD5E1"} 
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                );
              })()}
              <TouchableOpacity 
                style={[styles.primaryButton, { width: '100%', marginTop: 0, opacity: selectedTherapistId ? 1 : 0.5 }]}
                onPress={() => selectedTherapistId && setBookingStep(3)}
                disabled={!selectedTherapistId}
              >
                <Text style={styles.buttonText}>Continue</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 3: SELECT DATE & TIME */}
          {bookingStep === 3 && (
            <View>
              <Text style={[styles.sectionHeaderTitle, { fontSize: 18, marginBottom: 12 }]}>Select Date & Time</Text>
              
              {/* Calendar Horizontal Selector */}
              <Text style={[styles.label, { fontSize: 13, marginBottom: 8 }]}>August 2025</Text>
              {availableDates.length === 0 ? (
                <Text style={[styles.noDataText, { marginBottom: 16 }]}>No available dates found.</Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={true} nestedScrollEnabled={true} contentContainerStyle={{ paddingVertical: 5 }} style={{ marginBottom: 16 }}>
                  {availableDates.map((dateStr, idx) => {
                    const [year, month, day] = dateStr.split('-').map(Number);
                    const dateObj = new Date(year, month - 1, day);
                    const isSelected = selectedRequestedDate === dateStr;
                    return (
                      <TouchableOpacity
                        key={idx}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          borderWidth: isSelected ? 2 : 1,
                          borderColor: isSelected ? Colors.primary : '#E2E8F0',
                          backgroundColor: isSelected ? '#E6F4F2' : Colors.white,
                          alignItems: 'center',
                          minWidth: 70,
                          marginRight: 10
                        }}
                        onPress={() => setSelectedRequestedDate(dateStr)}
                      >
                        <Text style={{ fontSize: 11, color: isSelected ? Colors.primary : '#64748B' }}>
                          {dateObj.toLocaleDateString([], { weekday: 'short' })}
                        </Text>
                        <Text style={{ fontSize: 16, fontWeight: '700', color: isSelected ? Colors.primary : Colors.primaryDark, marginVertical: 2 }}>
                          {dateObj.getDate()}
                        </Text>
                        <Text style={{ fontSize: 11, color: isSelected ? Colors.primary : '#64748B' }}>
                          {dateObj.toLocaleDateString([], { month: 'short' })}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              <Text style={[styles.label, { fontSize: 13, marginBottom: 8 }]}>Select Preferred Time Slot</Text>
              {availableSlots.length === 0 ? (
                <Text style={[styles.noDataText, { marginBottom: 20 }]}>No slots available for this date.</Text>
              ) : (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                  {availableSlots.map((slot, idx) => {
                    const isSelected = selectedTimeSlot === slot.time;
                    const isBooked = !slot.available;
                    return (
                      <TouchableOpacity
                        key={idx}
                        disabled={isBooked}
                        style={{
                          paddingVertical: 10,
                          paddingHorizontal: 12,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: isSelected ? Colors.primary : isBooked ? '#e2e8f0' : '#E2E8F0',
                          backgroundColor: isSelected ? Colors.primary : isBooked ? '#f1f5f9' : Colors.white,
                          minWidth: '29%',
                          opacity: isBooked ? 0.5 : 1
                        }}
                        onPress={() => setSelectedTimeSlot(slot.time)}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '700', color: isSelected ? Colors.white : isBooked ? '#94a3b8' : Colors.primaryDark, textAlign: 'center' }}>
                          {slot.time}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              <TouchableOpacity 
                style={[styles.primaryButton, { width: '100%', marginTop: 0, opacity: (selectedRequestedDate && selectedTimeSlot) ? 1 : 0.5 }]}
                onPress={() => selectedRequestedDate && selectedTimeSlot && setBookingStep(4)}
                disabled={!(selectedRequestedDate && selectedTimeSlot)}
              >
                <Text style={styles.buttonText}>Continue</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 4: REASON & CONFIRM */}
          {bookingStep === 4 && (
            <View>
              <Text style={[styles.sectionHeaderTitle, { fontSize: 18, marginBottom: 12 }]}>Appointment Summary</Text>
              
              <View style={styles.apptCard}>
                {(() => {
                  const therapist = therapists.find(t => t._id === selectedTherapistId);
                  const branch = therapists.find(t => t._id === selectedTherapistId)?.branch;
                  return (
                    <View>
                      <View style={styles.doctorInfoRow}>
                        <Image source={require('../../../../assets/splash-icon.png')} style={styles.doctorAvatar} />
                        <View style={styles.doctorTextContainer}>
                          <Text style={styles.doctorName}>Dr. {therapist?.name}</Text>
                          <Text style={styles.doctorSpecialty}>Physiotherapist</Text>
                        </View>
                      </View>
                      <View style={styles.apptDetailDivider} />
                      <Text style={{ fontSize: 13, color: Colors.textSecondary, marginBottom: 6 }}>
                        📅 Date: <Text style={{ fontWeight: '600', color: Colors.primaryDark }}>{new Date(selectedRequestedDate).toLocaleDateString()}</Text>
                      </Text>
                      <Text style={{ fontSize: 13, color: Colors.textSecondary, marginBottom: 6 }}>
                        ⏰ Preferred Time: <Text style={{ fontWeight: '600', color: Colors.primaryDark }}>{selectedTimeSlot}</Text>
                      </Text>
                      <Text style={{ fontSize: 13, color: Colors.textSecondary }}>
                        📍 Location: <Text style={{ fontWeight: '600', color: Colors.primaryDark }}>{branch?.name}</Text>
                      </Text>
                    </View>
                  );
                })()}
              </View>
              <Text style={{ fontSize: 12, color: Colors.textSecondary, fontStyle: 'italic', marginTop: 4, marginBottom: 16, textAlign: 'center' }}>
                * Note: The selected time is a preference. The clinic receptionist will confirm the final assigned slot.
              </Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Reason for Visit</Text>
                <View style={styles.inputWrapper}>
                  <TextInput 
                    style={styles.input} 
                    value={bookingReason}
                    onChangeText={setBookingReason}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Additional Notes (Optional)</Text>
                <View style={styles.inputWrapper}>
                  <TextInput 
                    style={styles.input} 
                    value={bookingNotes}
                    onChangeText={setBookingNotes}
                    placeholder="e.g. chronic lower back ache"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.primaryButton, { width: '100%', marginTop: 0 }]}
                onPress={handleSubmitRequest}
              >
                <Text style={styles.buttonText}>Confirm Appointment</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity 
            style={{ marginTop: 20, alignSelf: 'center', padding: 8 }}
            onPress={() => setIsBooking(false)}
          >
            <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 14 }}>Back to Appointments</Text>
          </TouchableOpacity>
        </View>
      ) : (
        // DEFAULT APPOINTMENTS LISTING
        <View>
          {/* Sub-tab segmented bar */}
          <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E2E8F0', marginBottom: 16 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 12,
                alignItems: 'center',
                borderBottomWidth: apptSubTab === 'scheduled' ? 2 : 0,
                borderBottomColor: apptSubTab === 'scheduled' ? Colors.primary : 'transparent'
              }}
              onPress={() => setApptSubTab('scheduled')}
            >
              <Text style={{ fontWeight: '700', fontSize: 14, color: apptSubTab === 'scheduled' ? Colors.primary : Colors.textSecondary }}>
                Upcoming
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 12,
                alignItems: 'center',
                borderBottomWidth: apptSubTab === 'completed' ? 2 : 0,
                borderBottomColor: apptSubTab === 'completed' ? Colors.primary : 'transparent'
              }}
              onPress={() => setApptSubTab('completed')}
            >
              <Text style={{ fontWeight: '700', fontSize: 14, color: apptSubTab === 'completed' ? Colors.primary : Colors.textSecondary }}>
                Past
              </Text>
            </TouchableOpacity>
          </View>

          {/* Scheduled tab */}
          {apptSubTab === 'scheduled' && (
            <View style={{ gap: 12 }}>
              {(() => {
                const upcomingItems = [
                  ...appointments.filter(a => a.status === 'Scheduled' || a.status === 'CONFIRMED').map(appt => ({ ...appt, isApproved: true })),
                  ...appointmentRequests.filter(r => r.status === 'Pending' || r.status === 'REJECTED').map(req => ({ ...req, isApproved: false }))
                ];
                upcomingItems.sort((a, b) => new Date(a.date || a.requestedDate) - new Date(b.date || b.requestedDate));

                if (upcomingItems.length === 0) {
                  return <Text style={styles.noDataText}>No upcoming appointments or requests.</Text>;
                }

                return upcomingItems.map(item => {
                  const therapist = item.therapist;
                  const branch = item.branch;
                  const dateVal = new Date(item.date || item.requestedDate);
                  
                  return (
                    <TouchableOpacity 
                      key={item._id} 
                      style={styles.apptCard}
                      onPress={() => item.isApproved && setSelectedAppointment(item)}
                      disabled={!item.isApproved}
                    >
                      {/* Doctor Header Row */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <Image source={require('../../../../assets/splash-icon.png')} style={{ width: 48, height: 48, borderRadius: 24 }} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.primaryDark }}>Dr. {therapist?.name}</Text>
                          <Text style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 2 }}>Physiotherapist</Text>
                        </View>
                        <View style={{
                          backgroundColor: item.isApproved ? '#E6F7F4' : (item.status === 'REJECTED' ? '#FEF2F2' : '#FFFBEB'),
                          borderRadius: 20,
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                        }}>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: item.isApproved ? Colors.primary : (item.status === 'REJECTED' ? '#EF4444' : Colors.warning) }}>
                            {item.isApproved ? 'Upcoming' : (item.status === 'REJECTED' ? 'Declined' : 'Pending')}
                          </Text>
                        </View>
                      </View>

                      {/* Divider Line */}
                      <View style={{ height: 1, backgroundColor: '#F1F5F9', marginBottom: 12 }} />

                      {/* Info Rows Aligned */}
                      <View style={{ gap: 8, marginBottom: item.isApproved ? 16 : 8 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <MaterialCommunityIcons name="calendar-outline" size={18} color={Colors.primary} />
                          <Text style={{ fontSize: 14, color: '#475569', fontWeight: '500' }}>
                            {item.isApproved ? '' : 'Preferred: '}
                            {dateVal.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} • {item.startTime ? formatTime12Hour(item.startTime) : ''}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <MaterialCommunityIcons name="map-marker-outline" size={18} color={Colors.primary} />
                          <Text style={{ fontSize: 14, color: '#475569', fontWeight: '500' }}>
                            Apollo Clinics • {branch?.name || 'Main Center'}
                          </Text>
                        </View>
                      </View>

                      {/* Action Button Span Full Width - ONLY FOR APPROVED */}
                      {item.isApproved ? (
                        <View>
                          {item.paymentStatus !== 'Paid' ? (
                            <TouchableOpacity 
                              style={[styles.primaryButton, { marginTop: 0, paddingVertical: 12, paddingHorizontal: 16, width: '100%', justifyContent: 'center', alignItems: 'center', borderRadius: 12 }]}
                              onPress={(e) => {
                                e.stopPropagation();
                                setPaymentAppointment(item);
                              }}
                            >
                              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>Pay Now ₹{item.appointmentFee !== undefined && item.appointmentFee !== null ? item.appointmentFee : (item.therapist?.appointmentFee || 0)}</Text>
                            </TouchableOpacity>
                          ) : (
                            <TouchableOpacity 
                              style={[styles.viewInvoiceButton, { paddingVertical: 12, paddingHorizontal: 16, width: '100%', justifyContent: 'center', alignItems: 'center', borderRadius: 12 }]}
                              onPress={(e) => {
                                e.stopPropagation();
                                setInvoiceAppointment(item);
                              }}
                            >
                              <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 14 }}>View Invoice</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      ) : item.status === 'REJECTED' ? (
                        <View style={{ backgroundColor: '#FEF2F2', borderRadius: 12, padding: 12, marginTop: 4, borderLeftWidth: 4, borderLeftColor: '#EF4444' }}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: '#B91C1C', marginBottom: 4 }}>
                            Request Declined
                          </Text>
                          {item.rejectionReason && (
                            <Text style={{ fontSize: 12, color: '#7F1D1D', marginBottom: 6 }}>
                              Reason: {item.rejectionReason}
                            </Text>
                          )}
                          {item.suggestedDates && item.suggestedDates.length > 0 && (
                            <Text style={{ fontSize: 12, color: '#7F1D1D', fontWeight: '600' }}>
                              Suggested alternatives: {item.suggestedDates.join(', ')}
                            </Text>
                          )}
                        </View>
                      ) : (
                        <View style={{ backgroundColor: '#F8FAFC', borderRadius: 8, padding: 8, marginTop: 4 }}>
                          <Text style={{ fontSize: 12, color: Colors.textSecondary, textAlign: 'center', fontStyle: 'italic' }}>
                            Waiting for branch admin/receptionist to assign time slot and approve request.
                          </Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                });
              })()}
            </View>
          )}

          {/* Completed/History tab */}
          {apptSubTab === 'completed' && (
            <View style={{ gap: 12 }}>
              {appointments.filter(a => a.status === 'Completed' || a.status === 'Cancelled').length === 0 ? (
                <Text style={styles.noDataText}>No past sessions in history.</Text>
              ) : (
                appointments.filter(a => a.status === 'Completed' || a.status === 'Cancelled').map(appt => (
                  <View key={appt._id} style={styles.apptCard}>
                    {/* Doctor Header Row */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                      <Image source={require('../../../../assets/splash-icon.png')} style={{ width: 48, height: 48, borderRadius: 24 }} />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.primaryDark }}>Dr. {appt.therapist?.name}</Text>
                        <Text style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 2 }}>Physiotherapist</Text>
                      </View>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: appt.status === 'Completed' ? Colors.success : Colors.danger }}>
                        {appt.status}
                      </Text>
                    </View>
                    
                    {/* Divider Line */}
                    <View style={{ height: 1, backgroundColor: '#F1F5F9', marginBottom: 12 }} />

                    {/* Info Rows Aligned */}
                    <View style={{ gap: 8 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <MaterialCommunityIcons name="calendar-outline" size={18} color={Colors.primary} />
                        <Text style={{ fontSize: 14, color: '#475569', fontWeight: '500' }}>
                          {new Date(appt.date).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} • {new Date(appt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <MaterialCommunityIcons name="map-marker-outline" size={18} color={Colors.primary} />
                        <Text style={{ fontSize: 14, color: '#475569', fontWeight: '500' }}>
                          Apollo Clinics • {appt.branch?.name}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}

          {/* Floating Action Button for New Booking */}
          <TouchableOpacity 
            style={[styles.primaryButton, { marginTop: 24, backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }]}
            onPress={() => {
              setIsBooking(true);
              setBookingStep(1);
              setSelectedBranchId('');
              setSelectedTherapistId('');
              setSelectedRequestedDate('');
              setSelectedTimeSlot('');
            }}
          >
            <MaterialCommunityIcons name="calendar-plus" size={20} color={Colors.white} style={{ marginRight: 8 }} />
            <Text style={styles.buttonText}>Book New Appointment</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
