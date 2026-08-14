import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Alert
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

// Static past treatment plans mockup data as requested in Section 3
const PAST_PLANS = [
  {
    _id: 'past-1',
    title: 'Knee Rehabilitation Plan',
    assignedBy: 'Dr. John Fletcher',
    assignedRole: 'Doctor of Physical Therapy',
    startDate: '01 Jan 2026',
    endDate: '15 Mar 2026',
    duration: '10 weeks',
    diagnosis: 'Post-op ACL reconstruction rehabilitation and quadriceps atrophy.',
    frequency: '3 sessions per week',
    status: 'Completed',
    plannedSessions: 30,
    completedSessions: 30,
    progressPercent: 100,
    goals: [
      'Restore full knee range of motion (extension & flexion)',
      'Strengthen quadriceps and hamstring muscle groups',
      'Re-establish neuromuscular control and joint stability',
      'Gradual return to running and high-impact sports training'
    ],
    approaches: [
      'Passive/Active knee mobilization therapy',
      'Vastus Medialis Oblique (VMO) strengthening',
      'Proprioception and balance board training',
      'Cryotherapy and laser healing therapy'
    ]
  },
  {
    _id: 'past-2',
    title: 'Neck Pain Management Plan',
    assignedBy: 'Dr. Charlie Chiro',
    assignedRole: 'Chiropractor',
    startDate: '10 Oct 2025',
    endDate: '20 Nov 2025',
    duration: '4 weeks',
    diagnosis: 'Cervical postural syndrome due to poor workstation ergonomics.',
    frequency: '1 session per week',
    status: 'Completed',
    plannedSessions: 4,
    completedSessions: 4,
    progressPercent: 100,
    goals: [
      'Relieve mechanical neck stiffness and radiating headaches',
      'Improve cervical range of motion and joint alignment',
      'Correct forward head posture and cervical ergonomics',
      'Strengthen deep neck flexors and upper back stabilizers'
    ],
    approaches: [
      'Cervical spinal manipulation & adjustments',
      'Trigger point dry needling & massage',
      'Cervical traction and extension stretches',
      'Ergonomic desk setup counseling'
    ]
  }
];

export default function TreatmentPlans({
  user,
  visits = [],
  treatmentTab,
  setTreatmentTab,
  showTreatmentCallout,
  setShowTreatmentCallout
}) {
  const [selectedPlan, setSelectedPlan] = useState(null);

  // Parse active plan from user state
  const activePlanTitle = user?.treatmentPlan?.condition || 'Lower Back Pain Rehabilitation';
  const therapistName = user?.assignedTherapist?.name || 'Dr. Rahul Sharma';
  const therapistRole = user?.assignedTherapist?.role || 'Senior Physiotherapist';
  const startDateStr = '19 Aug 2026';
  const durationStr = user?.treatmentPlan?.duration || '6 weeks';
  const frequencyStr = user?.treatmentPlan?.frequency || '2 sessions per week';
  const diagnosisStr = user?.injuryNotes || 'Chronic lumbar disc bulge with L4-S1 radiculopathy and moderate muscle spasm.';

  const goalsList = user?.treatmentPlan?.goals 
    ? user.treatmentPlan.goals.split(',').map(g => g.trim()).filter(Boolean)
    : [
        'Reduce lower back pain',
        'Improve lumbar mobility',
        'Increase core strength',
        'Return to daily activities'
      ];

  const approachesList = user?.treatmentPlan?.approach
    ? user.treatmentPlan.approach.split(',').map(a => a.trim()).filter(Boolean)
    : [
        'Manual therapy',
        'Therapeutic exercises',
        'Posture correction',
        'Core strengthening',
        'Education program'
      ];

  // Dynamic progress calculation as specified in Section 6
  const plannedSessions = user?.treatmentPlan?.plannedSessions || 12;
  const completedSessions = visits.filter(v => v.status === 'Completed').length || 8;
  const progressPercent = Math.min(100, Math.round((completedSessions / plannedSessions) * 100));
  const remainingSessions = Math.max(0, plannedSessions - completedSessions);

  const activePlanData = {
    title: activePlanTitle,
    assignedBy: therapistName,
    assignedRole: therapistRole,
    startDate: startDateStr,
    duration: durationStr,
    frequency: frequencyStr,
    diagnosis: diagnosisStr,
    status: 'Active',
    plannedSessions,
    completedSessions,
    progressPercent,
    goals: goalsList,
    approaches: approachesList
  };

  if (selectedPlan) {
    // DRILL DOWN: FULL TREATMENT PLAN DETAILS VIEW
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Custom Detail Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <TouchableOpacity 
            onPress={() => setSelectedPlan(null)}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#083b66' }}>Treatment Plan Details</Text>
        </View>

        {/* Top summary card */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, marginBottom: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>{selectedPlan.title}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <View style={{ 
              backgroundColor: selectedPlan.status === 'Active' ? '#E6F4EA' : '#F1F5F9', 
              borderRadius: 6, 
              paddingHorizontal: 8, 
              paddingVertical: 3 
            }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: selectedPlan.status === 'Active' ? '#137333' : '#64748B' }}>
                {selectedPlan.status.toUpperCase()}
              </Text>
            </View>
            <View style={{ backgroundColor: '#E0F2FE', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: '#0284C7' }}>{selectedPlan.duration}</Text>
            </View>
          </View>
        </View>

        {/* Clinical Grid stats */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, gap: 16, marginBottom: 16 }}>
          {/* Created By */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="doctor" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>CREATED BY</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                {selectedPlan.assignedBy}
              </Text>
              <Text style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>
                {selectedPlan.assignedRole}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Dates */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="calendar-range" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>PLAN TIMELINE</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                {selectedPlan.startDate} {selectedPlan.endDate ? `– ${selectedPlan.endDate}` : '(Ongoing)'}
              </Text>
              <Text style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>
                Frequency: {selectedPlan.frequency}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Diagnosis / Condition */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>DIAGNOSIS / CONDITION</Text>
              <Text style={{ fontSize: 13, color: '#475569', marginTop: 4, lineHeight: 18 }}>
                {selectedPlan.diagnosis}
              </Text>
            </View>
          </View>
        </View>

        {/* Goals & Approaches boxes */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, gap: 16, marginBottom: 16 }}>
          {/* Goals */}
          <View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Goals</Text>
            {selectedPlan.goals.map((goal, idx) => (
              <Text key={idx} style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                • {goal}
              </Text>
            ))}
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Approaches */}
          <View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#0F172A', marginBottom: 8 }}>Treatment Approach</Text>
            {selectedPlan.approaches.map((appr, idx) => (
              <Text key={idx} style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>
                • {appr}
              </Text>
            ))}
          </View>
        </View>

        {/* Sessions Progress Details */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 12 }}>Sessions Progress</Text>
          
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontSize: 10, color: '#94A3B8', fontWeight: '600' }}>PLANNED</Text>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A', marginTop: 4 }}>{selectedPlan.plannedSessions}</Text>
            </View>
            <View style={{ width: 1, backgroundColor: '#F1F5F9' }} />
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontSize: 10, color: '#94A3B8', fontWeight: '600' }}>COMPLETED</Text>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#137333', marginTop: 4 }}>{selectedPlan.completedSessions}</Text>
            </View>
            <View style={{ width: 1, backgroundColor: '#F1F5F9' }} />
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontSize: 10, color: '#94A3B8', fontWeight: '600' }}>REMAINING</Text>
              <Text style={{ fontSize: 16, fontWeight: '800', color: '#C5221F', marginTop: 4 }}>
                {selectedPlan.status === 'Completed' ? 0 : Math.max(0, selectedPlan.plannedSessions - selectedPlan.completedSessions)}
              </Text>
            </View>
          </View>

          {/* Progress bar */}
          <View style={{ height: 8, backgroundColor: '#F1F5F9', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
            <View style={{ width: `${selectedPlan.progressPercent}%`, height: '100%', backgroundColor: Colors.primary }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: 11, color: '#64748B' }}>Overall Plan Progress</Text>
            <Text style={{ fontSize: 12, fontWeight: '800', color: Colors.primary }}>{selectedPlan.progressPercent}%</Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
      
      {/* Tab Segmented Control */}
      <View style={{ flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 12, padding: 4, marginBottom: 16 }}>
        <TouchableOpacity 
          style={{ 
            flex: 1, 
            flexDirection: 'row', 
            alignItems: 'center', 
            justifyContent: 'center', 
            paddingVertical: 10, 
            backgroundColor: treatmentTab === 'current' ? '#FFFFFF' : 'transparent', 
            borderRadius: 8
          }}
          onPress={() => setTreatmentTab('current')}
        >
          <MaterialCommunityIcons 
            name="calendar-check-outline" 
            size={18} 
            color={treatmentTab === 'current' ? Colors.primary : '#64748B'} 
            style={{ marginRight: 6 }} 
          />
          <Text style={{ fontSize: 13, fontWeight: '600', color: treatmentTab === 'current' ? Colors.primary : '#64748B' }}>Current Plan</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={{ 
            flex: 1, 
            flexDirection: 'row', 
            alignItems: 'center', 
            justifyContent: 'center', 
            paddingVertical: 10, 
            backgroundColor: treatmentTab === 'past' ? '#FFFFFF' : 'transparent', 
            borderRadius: 8
          }}
          onPress={() => setTreatmentTab('past')}
        >
          <MaterialCommunityIcons 
            name="history" 
            size={18} 
            color={treatmentTab === 'past' ? Colors.primary : '#64748B'} 
            style={{ marginRight: 6 }} 
          />
          <Text style={{ fontSize: 13, fontWeight: '600', color: treatmentTab === 'past' ? Colors.primary : '#64748B' }}>Past Plans</Text>
        </TouchableOpacity>
      </View>

      {/* TAB 1: CURRENT PLAN VIEW */}
      {treatmentTab === 'current' && (
        <View>
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#64748B', marginBottom: 12 }}>Current Treatment Plan</Text>

          {user?.treatmentPlan?.status === 'None' ? (
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' }}>
              <MaterialCommunityIcons name="clipboard-blank-outline" size={40} color="#94A3B8" />
              <Text style={{ fontSize: 14, color: '#64748B', marginTop: 10 }}>No active treatment plan assigned by therapist.</Text>
            </View>
          ) : (
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#0F172A', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <View style={{ backgroundColor: '#E6F4EA', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 8 }}>
                    <Text style={{ fontSize: 10, color: '#137333', fontWeight: '700' }}>ACTIVE</Text>
                  </View>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A' }}>{activePlanTitle}</Text>
                  <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4, lineHeight: 17 }} numberOfLines={2}>
                    {diagnosisStr}
                  </Text>
                </View>
                <View style={{ width: 68, height: 84, backgroundColor: '#EFF6FF', borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#DBEAFE', overflow: 'hidden', position: 'relative' }}>
                  <MaterialCommunityIcons name="human" size={36} color="#3B82F6" />
                  <View style={{ position: 'absolute', bottom: 22, width: 12, height: 12, borderRadius: 6, backgroundColor: 'rgba(239, 68, 68, 0.35)', alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#EF4444' }} />
                  </View>
                </View>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 12, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#F1F5F9' }}>
                <View style={{ flex: 1.2, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <MaterialCommunityIcons name="doctor" size={16} color="#0284C7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 8, color: '#94A3B8', fontWeight: '600' }}>ASSIGNED BY</Text>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A' }} numberOfLines={1}>
                      {therapistName}
                    </Text>
                    <Text style={{ fontSize: 9, color: '#64748B' }} numberOfLines={1}>
                      {therapistRole}
                    </Text>
                  </View>
                </View>

                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 2 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <MaterialCommunityIcons name="calendar-month-outline" size={16} color="#137333" />
                  </View>
                  <View>
                    <Text style={{ fontSize: 8, color: '#94A3B8', fontWeight: '600' }}>START DATE</Text>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A' }}>19 Aug 2026</Text>
                  </View>
                </View>

                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#FCE8E6', alignItems: 'center', justifyContent: 'center', marginRight: 6 }}>
                    <MaterialCommunityIcons name="clock-outline" size={16} color="#C5221F" />
                  </View>
                  <View>
                    <Text style={{ fontSize: 8, color: '#94A3B8', fontWeight: '600' }}>EXPECTED DURATION</Text>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A' }}>{durationStr}</Text>
                  </View>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 12, marginVertical: 4 }}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                    <MaterialCommunityIcons name="target" size={16} color={Colors.primary} style={{ marginRight: 4 }} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A' }}>Goals</Text>
                  </View>
                  <View style={{ gap: 4 }}>
                    {goalsList.slice(0, 4).map((goal, i) => (
                      <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                        <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: Colors.primary, marginRight: 6, marginTop: 6 }} />
                        <Text style={{ flex: 1, fontSize: 11, color: '#475569', lineHeight: 15 }}>{goal}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                    <MaterialCommunityIcons name="stethoscope" size={16} color={Colors.primary} style={{ marginRight: 4 }} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#0F172A' }}>Treatment Approach</Text>
                  </View>
                  <View style={{ gap: 4 }}>
                    {approachesList.slice(0, 5).map((appr, i) => (
                      <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                        <MaterialCommunityIcons name="check-circle-outline" size={12} color={Colors.primary} style={{ marginRight: 4, marginTop: 2 }} />
                        <Text style={{ flex: 1, fontSize: 11, color: '#475569', lineHeight: 15 }}>{appr}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              {/* Progress Overview Section (Calculated dynamically) */}
              <View style={{ marginVertical: 8, borderTopWidth: 1, borderColor: '#F1F5F9', paddingTop: 12 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>Progress Overview</Text>
                
                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 10, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9' }}>
                  <View style={{
                    width: 54,
                    height: 54,
                    borderRadius: 27,
                    borderWidth: 4,
                    borderColor: '#E2E8F0',
                    borderTopColor: Colors.primary,
                    borderRightColor: Colors.primary,
                    borderLeftColor: Colors.primary,
                    transform: [{ rotate: '45deg' }],
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 10
                  }}>
                    <View style={{ transform: [{ rotate: '-45deg' }], alignItems: 'center' }}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A' }}>{progressPercent}%</Text>
                      <Text style={{ fontSize: 7, color: '#64748B', fontWeight: '500' }}>Done</Text>
                    </View>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.primary }}>
                      {progressPercent >= 100 ? 'Plan completed!' : progressPercent >= 50 ? 'Making great progress!' : 'Keep pushing forward!'}
                    </Text>
                    <Text style={{ fontSize: 10, color: '#64748B', lineHeight: 13 }}>Keep following your plan and attending sessions.</Text>
                  </View>

                  <View style={{ alignItems: 'flex-end', marginLeft: 6, borderLeftWidth: 1, borderLeftColor: '#E2E8F0', paddingLeft: 8 }}>
                    <Text style={{ fontSize: 8, color: '#94A3B8', fontWeight: '600' }}>SESSIONS</Text>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A', marginVertical: 1 }}>
                      {completedSessions} / {plannedSessions}
                    </Text>
                    <Text style={{ fontSize: 8, color: '#64748B' }}>Completed</Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {user?.treatmentPlan?.status !== 'None' && (
            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9', marginTop: 12, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 2, elevation: 1 }}
              onPress={() => setSelectedPlan(activePlanData)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="file-document-edit-outline" size={18} color={Colors.primary} style={{ marginRight: 8 }} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#0F172A' }}>View Full Treatment Plan Details</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}

          {showTreatmentCallout && (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#F0FDFA', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#CCFBF1', marginTop: 16 }}>
              <MaterialCommunityIcons name="information-outline" size={18} color="#0D9488" style={{ marginRight: 8, marginTop: 1 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, color: '#0F766E', fontWeight: '500', lineHeight: 16 }}>
                  This plan is customized for your condition and may change based on your progress and therapist's recommendations.
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowTreatmentCallout(false)}>
                <MaterialCommunityIcons name="close" size={16} color="#0D9488" style={{ marginLeft: 6 }} />
              </TouchableOpacity>
            </View>
          )}

          {/* PAST PLANS IN CURRENT TAB */}
          <View style={{ marginTop: 24 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 12 }}>Past Treatment Plans</Text>
            
            {PAST_PLANS.map((plan) => (
              <TouchableOpacity 
                key={plan._id}
                style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 10 }}
                onPress={() => setSelectedPlan(plan)}
              >
                <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: plan.title.includes('Knee') ? '#E6F4EA' : '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                  <MaterialCommunityIcons name={plan.title.includes('Knee') ? 'human-wheelchair' : 'human'} size={20} color={plan.title.includes('Knee') ? '#137333' : '#7C3AED'} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{plan.title}</Text>
                  <Text style={{ fontSize: 10, color: '#64748B', marginTop: 1 }}>{plan.startDate} - {plan.endDate}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 2 }}>
                    <MaterialCommunityIcons name="check-circle" size={10} color="#137333" style={{ marginRight: 3 }} />
                    <Text style={{ fontSize: 9, color: '#137333', fontWeight: '600' }}>Completed</Text>
                  </View>
                </View>
                <Text style={{ fontSize: 11, color: Colors.primary, fontWeight: '600', marginRight: 2 }}>View Plan</Text>
                <MaterialCommunityIcons name="chevron-right" size={16} color={Colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* TAB 2: PAST PLANS ONLY VIEW */}
      {treatmentTab === 'past' && (
        <View>
          <Text style={{ fontSize: 14, fontWeight: '700', color: '#64748B', marginBottom: 12 }}>Your Past Treatment Plans</Text>
          
          {PAST_PLANS.map((plan) => (
            <TouchableOpacity 
              key={plan._id}
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 10 }}
              onPress={() => setSelectedPlan(plan)}
            >
              <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: plan.title.includes('Knee') ? '#E6F4EA' : '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <MaterialCommunityIcons name={plan.title.includes('Knee') ? 'human-wheelchair' : 'human'} size={22} color={plan.title.includes('Knee') ? '#137333' : '#7C3AED'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A' }}>{plan.title}</Text>
                <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{plan.startDate} - {plan.endDate}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                  <MaterialCommunityIcons name="check-circle" size={12} color="#137333" style={{ marginRight: 4 }} />
                  <Text style={{ fontSize: 10, color: '#137333', fontWeight: '600' }}>Completed</Text>
                </View>
              </View>
              <Text style={{ fontSize: 12, color: Colors.primary, fontWeight: '600', marginRight: 2 }}>View Plan</Text>
              <MaterialCommunityIcons name="chevron-right" size={16} color={Colors.primary} />
            </TouchableOpacity>
          ))}
        </View>
      )}

    </ScrollView>
  );
}
