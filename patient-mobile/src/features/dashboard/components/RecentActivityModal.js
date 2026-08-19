import React from 'react';
import { 
  Modal, 
  SafeAreaView, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

export default function RecentActivityModal({ 
  visible, 
  onClose, 
  appointments = [], 
  exercises = [] 
}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F4FAF9' }}>
        {/* Header */}
        <View style={{ height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', backgroundColor: '#FFFFFF' }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.primaryDark }}>All Activity History</Text>
          <TouchableOpacity onPress={onClose}>
            <MaterialCommunityIcons name="close" size={24} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* List of Activities */}
        <ScrollView style={{ flex: 1, padding: 16 }}>
          {(() => {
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

            // 3. Add Paid Invoices (from paid appointments)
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

            if (activities.length === 0) {
              return (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 }}>
                  <MaterialCommunityIcons name="history" size={48} color="#94A3B8" />
                  <Text style={{ fontSize: 14, color: '#64748B', marginTop: 8 }}>No activity history found.</Text>
                </View>
              );
            }

            return activities.map(act => (
              <View 
                key={act.id} 
                style={{
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  backgroundColor: '#FFFFFF', 
                  padding: 16, 
                  borderRadius: 12, 
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                }}
              >
                <View style={[styles.activityIconWrapper, { backgroundColor: act.iconBg, marginRight: 12 }]}>
                  <MaterialCommunityIcons name={act.icon} size={20} color={act.iconColor} />
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityTitle}>{act.title}</Text>
                  <Text style={styles.activitySubtitle}>
                    {act.date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })} • {act.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {act.subtitle ? ` • ${act.subtitle}` : ''}
                  </Text>
                </View>
                {act.amount && <Text style={styles.activityAmount}>{act.amount}</Text>}
              </View>
            ));
          })()}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
