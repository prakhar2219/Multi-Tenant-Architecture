import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Animated, 
  Image 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';
import { getGreetingText } from '../../../utils/helpers';

export default function HomeScreen({
  user,
  appointments = [],
  exercises = [],
  rotation,
  setActiveTab,
  setIsBooking,
  setShowInvoicesList,
  setSelectedInvoice,
  handlePayOnlineMobile,
  setInvoiceAppointment,
  setShowRecentActivityModal
}) {
  const getRecentActivities = () => {
    const activities = [];

    // 1. Add Completed or Scheduled Appointments
    appointments.forEach(appt => {
      if (appt.status === 'Completed') {
        activities.push({
          id: `appt_completed_${appt._id}`,
          type: 'appointment_completed',
          title: 'Appointment Completed',
          subtitle: `Dr. ${appt.therapist ? appt.therapist.name : 'Therapist'}`,
          date: new Date(appt.date),
          amount: `₹${appt.appointmentFee || 0}`,
          icon: 'check',
          iconColor: '#137333',
          iconBg: '#E6F4EA'
        });
      } else if (appt.status === 'Scheduled' || appt.status === 'CONFIRMED') {
        activities.push({
          id: `appt_scheduled_${appt._id}`,
          type: 'appointment_scheduled',
          title: 'Appointment Scheduled',
          subtitle: `Dr. ${appt.therapist ? appt.therapist.name : 'Therapist'}`,
          date: new Date(appt.date),
          amount: null,
          icon: 'calendar-clock',
          iconColor: '#0A84FF',
          iconBg: '#E1F0FF'
        });
      }
    });

    // 2. Add Completed Exercises
    exercises.forEach(ex => {
      if (ex.completionHistory && ex.completionHistory.length > 0) {
        ex.completionHistory.forEach((ch, idx) => {
          activities.push({
            id: `ex_completed_${ex._id}_${idx}`,
            type: 'exercise_completed',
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

    // 3. Add Paid Invoices
    appointments.forEach(appt => {
      if (appt.paymentStatus === 'Paid') {
        activities.push({
          id: `payment_${appt._id}`,
          type: 'payment_received',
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

    // Sort by date descending
    activities.sort((a, b) => b.date - a.date);
    return activities.slice(0, 5);
  };

  const scheduledAppts = appointments.filter(a => a.status === 'Scheduled' || a.status === 'CONFIRMED');
  const nextAppt = scheduledAppts.length > 0 ? scheduledAppts[0] : null;
  const nextApptFee = nextAppt ? (nextAppt.appointmentFee !== undefined && nextAppt.appointmentFee !== null ? nextAppt.appointmentFee : (nextAppt.therapist?.appointmentFee || 0)) : 0;

  return (
    <View style={styles.viewContainer}>
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingSub}>{getGreetingText()}</Text>
        <Text style={styles.greetingMain}>
          {user.name.split(' ')[0]} <Animated.Text style={{ transform: [{ rotate: rotation }] }}>👋</Animated.Text>
        </Text>
      </View>

      {/* Upcoming Appointments Card */}
      {!nextAppt ? (
        <View style={styles.apptCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionHeaderTitle}>Next Appointment</Text>
          </View>
          <Text style={styles.noDataText}>No upcoming appointments scheduled.</Text>
        </View>
      ) : (
        <View style={styles.apptCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionHeaderTitle}>Next Appointment</Text>
            <TouchableOpacity onPress={() => setActiveTab('appointments')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.doctorInfoRow}>
            <Image 
              source={require('../../../../assets/splash-icon.png')} 
              style={styles.doctorAvatar} 
            />
            <View style={styles.doctorTextContainer}>
              <Text style={styles.doctorName}>Dr. {nextAppt.therapist ? nextAppt.therapist.name : 'Therapist'}</Text>
              <Text style={styles.doctorSpecialty}>Physiotherapist</Text>
            </View>
            <View style={styles.upcomingBadge}>
              <Text style={styles.upcomingBadgeText}>Upcoming</Text>
            </View>
          </View>

          <View style={styles.apptDetailDivider} />

          <View style={styles.apptDetailsGrid}>
            <View style={styles.apptDetailItem}>
              <MaterialCommunityIcons name="calendar-month-outline" size={18} color={Colors.primary} />
              <Text style={styles.apptDetailText}>
                {new Date(nextAppt.date).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}
              </Text>
            </View>
            <View style={styles.apptDetailItem}>
              <MaterialCommunityIcons name="clock-outline" size={18} color={Colors.primary} />
              <Text style={styles.apptDetailText}>
                {new Date(nextAppt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>

          <View style={[styles.apptDetailItem, { marginTop: 10 }]}>
            <MaterialCommunityIcons name="map-marker-outline" size={18} color={Colors.primary} />
            <Text style={styles.apptDetailText}>
              {nextAppt.branch ? nextAppt.branch.name : 'Clinic Main Center'}
            </Text>
          </View>

          {/* Payment/Invoice section */}
          {nextAppt.paymentStatus === 'Paid' ? (
            <View style={styles.invoiceBar}>
              <View style={styles.invoiceIconWrapper}>
                <MaterialCommunityIcons name="file-document-outline" size={24} color={Colors.primary} />
              </View>
              <View style={styles.invoiceInfo}>
                <Text style={styles.invoiceTitle}>Invoice</Text>
                <Text style={styles.invoiceSubtitle}>Show this to receptionist</Text>
              </View>
              <TouchableOpacity 
                style={styles.viewInvoiceButton}
                onPress={() => {
                  setInvoiceAppointment(nextAppt);
                  setActiveTab('appointments');
                }}
              >
                <Text style={styles.viewInvoiceButtonText}>View Invoice</Text>
                <MaterialCommunityIcons name="chevron-right" size={16} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.pendingBar}>
              <View style={styles.pendingIconWrapper}>
                <MaterialCommunityIcons name="alert-circle-outline" size={24} color={Colors.warning} />
              </View>
              <View style={styles.pendingInfo}>
                <Text style={styles.pendingTitle}>Payment Pending ₹{nextApptFee}</Text>
                <Text style={styles.pendingSubtitle}>Complete payment to confirm</Text>
              </View>
              <TouchableOpacity 
                style={styles.payButton}
                onPress={() => handlePayOnlineMobile(nextAppt._id, nextApptFee)}
              >
                <Text style={styles.payButtonText}>Pay Online</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Quick Actions Grid */}
      <View style={styles.quickActionsContainer}>
        <Text style={styles.sectionHeaderTitle}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity style={styles.quickActionItem} onPress={() => { setActiveTab('appointments'); setIsBooking(true); }}>
            <View style={[styles.quickActionIconWrapper, { backgroundColor: '#F3E8FF' }]}>
              <MaterialCommunityIcons name="calendar-plus" size={24} color="#A855F7" />
            </View>
            <Text style={styles.quickActionText}>Book{"\n"}Appointment</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickActionItem} onPress={() => setActiveTab('appointments')}>
            <View style={[styles.quickActionIconWrapper, { backgroundColor: '#CCFBF1' }]}>
              <MaterialCommunityIcons name="calendar-check" size={24} color="#0D9488" />
            </View>
            <Text style={styles.quickActionText}>My{"\n"}Appointments</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.quickActionItem} onPress={() => setActiveTab('progress')}>
            <View style={[styles.quickActionIconWrapper, { backgroundColor: '#DBEAFE' }]}>
              <MaterialCommunityIcons name="file-document-edit-outline" size={24} color="#2563EB" />
            </View>
            <Text style={styles.quickActionText}>Medical{"\n"}Records</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.quickActionItem} 
            onPress={() => {
              setActiveTab('profile');
              setShowInvoicesList(true);
              setSelectedInvoice(null);
            }}
          >
            <View style={[styles.quickActionIconWrapper, { backgroundColor: '#FEE2E2' }]}>
              <MaterialCommunityIcons name="credit-card-outline" size={24} color="#EF4444" />
            </View>
            <Text style={styles.quickActionText}>Invoices &{"\n"}Payments</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Today's Exercises Card */}
      <View style={styles.exercisesCard}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Today's Exercises</Text>
          <TouchableOpacity onPress={() => setActiveTab('exercises')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.exercisePlanContainer}>
          <View style={styles.exerciseIconOuter}>
            <MaterialCommunityIcons name="run" size={24} color={Colors.primary} />
          </View>
          <View style={styles.exercisePlanTextContainer}>
            <Text style={styles.exercisePlanTitle}>Your Exercise Plan</Text>
            <Text style={styles.exercisePlanSubtitle}>{exercises.length} exercises assigned</Text>
            <Text style={styles.exercisePlanSubtitle}>
              {exercises.filter(ex => {
                const today = new Date().toDateString();
                return ex.completionHistory && ex.completionHistory.some(ch => new Date(ch.date).toDateString() === today);
              }).length} completed today
            </Text>
          </View>
          <MaterialCommunityIcons name="yoga" size={60} color="rgba(0,168,150,0.12)" style={styles.exerciseIllustration} />
        </View>

        {/* Progress Bar Row */}
        <View style={styles.exerciseProgressRow}>
          <View style={styles.exerciseProgressBarContainer}>
            <View 
              style={[
                styles.exerciseProgressBar, 
                { 
                  width: `${exercises.length > 0 
                    ? (exercises.filter(ex => {
                        const today = new Date().toDateString();
                        return ex.completionHistory && ex.completionHistory.some(ch => new Date(ch.date).toDateString() === today);
                      }).length / exercises.length) * 100 
                    : 0}%` 
                }
              ]} 
            />
          </View>
          <Text style={styles.exerciseProgressPercent}>
            {exercises.length > 0 
              ? Math.round((exercises.filter(ex => {
                  const today = new Date().toDateString();
                  return ex.completionHistory && ex.completionHistory.some(ch => new Date(ch.date).toDateString() === today);
                }).length / exercises.length) * 100) 
              : 0}%
          </Text>
        </View>

        {/* Start Exercises Button */}
        <TouchableOpacity style={styles.startExercisesButton} onPress={() => setActiveTab('exercises')}>
          <Text style={styles.startExercisesButtonText}>Start Exercises</Text>
          <MaterialCommunityIcons name="arrow-right" size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Recent Activity List */}
      <View style={styles.recentActivityContainer}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.sectionHeaderTitle}>Recent Activity</Text>
          <TouchableOpacity onPress={() => setShowRecentActivityModal(true)}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {(() => {
          const activities = getRecentActivities();
          if (activities.length === 0) {
            return (
              <Text style={{ fontSize: 13, color: '#94A3B8', textAlign: 'center', marginVertical: 16 }}>
                No recent activities reported.
              </Text>
            );
          }
          return activities.map(act => (
            <View key={act.id} style={styles.activityItem}>
              <View style={[styles.activityIconWrapper, { backgroundColor: act.iconBg }]}>
                <MaterialCommunityIcons name={act.icon} size={20} color={act.iconColor} />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>{act.title}</Text>
                <Text style={styles.activitySubtitle}>
                  {act.date.toLocaleDateString([], { day: 'numeric', month: 'short' })} • {act.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {act.subtitle ? ` • ${act.subtitle}` : ''}
                </Text>
              </View>
              {act.amount && <Text style={styles.activityAmount}>{act.amount}</Text>}
            </View>
          ));
        })()}
      </View>
    </View>
  );
}
