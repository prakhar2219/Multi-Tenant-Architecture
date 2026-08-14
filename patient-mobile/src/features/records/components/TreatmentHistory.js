import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  TextInput,
  Image,
  Alert
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

const getParsedDate = (dateVal) => {
  const d = dateVal ? new Date(dateVal) : new Date();
  const day = d.getDate();
  const monthYear = d.toLocaleDateString([], { month: 'short', year: 'numeric' });
  const dayName = d.toLocaleDateString([], { weekday: 'short' });
  return { day, monthYear, dayName };
};

// Hardcoded mockup data to match treatment_history.png
const MOCK_TREATMENTS = [
  {
    _id: 'mock-1',
    date: '2026-08-19T10:30:00.000Z',
    startTime: '10:30 AM',
    endTime: '11:15 AM',
    visitType: 'Physiotherapy Session',
    therapist: { name: 'Dr. Rahul Sharma', role: 'Senior Physiotherapist' },
    bodyArea: 'Lower Back',
    description: 'Manual therapy, stretching, core strengthening exercises.',
    duration: 60,
    treatmentProvided: 'Manual therapy, Lumbar mobilization, Stretching, Core strengthening',
    exercisesAssignedCount: 4,
    treatmentPlanTitle: 'Lower Back Rehabilitation',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-2',
    date: '2026-08-12T11:00:00.000Z',
    startTime: '11:00 AM',
    endTime: '11:45 AM',
    visitType: 'Physiotherapy Session',
    therapist: { name: 'Dr. Neha Verma', role: 'Physiotherapist' },
    bodyArea: 'Lower Back',
    description: 'Heat therapy, mobilization, hamstring stretches.',
    duration: 45,
    treatmentProvided: 'Heat therapy, Joint mobilization, Hamstring stretches',
    exercisesAssignedCount: 3,
    treatmentPlanTitle: 'Lumbar Flexion Care',
    doctorAvatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-3',
    date: '2026-08-05T10:00:00.000Z',
    startTime: '10:00 AM',
    endTime: '10:45 AM',
    visitType: 'Physiotherapy Session',
    therapist: { name: 'Dr. Rahul Sharma', role: 'Senior Physiotherapist' },
    bodyArea: 'Lower Back',
    description: 'Ultrasound therapy, core exercises, posture training.',
    duration: 45,
    treatmentProvided: 'Ultrasound therapy, Core activation, Postural correction guidance',
    exercisesAssignedCount: 3,
    treatmentPlanTitle: 'Lower Back Rehabilitation',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-4',
    date: '2026-07-28T11:30:00.000Z',
    startTime: '11:30 AM',
    endTime: '12:00 PM',
    visitType: 'Chiropractic Adjustment',
    therapist: { name: 'Dr. Neha Verma', role: 'Physiotherapist' },
    bodyArea: 'Spine',
    description: 'Spinal adjustment, muscle release, home care advice.',
    duration: 30,
    treatmentProvided: 'Spinal manipulation, Myofascial release therapy, Ergonomic advice',
    exercisesAssignedCount: 2,
    treatmentPlanTitle: 'Spinal Realignment Care',
    doctorAvatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-5',
    date: '2026-07-21T10:00:00.000Z',
    startTime: '10:00 AM',
    endTime: '11:00 AM',
    visitType: 'Initial Assessment',
    therapist: { name: 'Dr. Rahul Sharma', role: 'Senior Physiotherapist' },
    bodyArea: 'Lower Back',
    description: 'Physical assessment, mobility tests, pain evaluation.',
    duration: 60,
    treatmentProvided: 'Clinical physical examination, Range of motion testing, Pain rating index mapping',
    exercisesAssignedCount: 4,
    treatmentPlanTitle: 'Lower Back Rehabilitation',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60'
  }
];

export default function TreatmentHistory({
  progressLogs = [],
  visits = [],
  setActiveTab,
  setRecordsSubScreen
}) {
  const [activeSubTab, setActiveSubTab] = useState('all'); // 'all' or 'timeline'
  const [selectedTreatment, setSelectedTreatment] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterTherapist, setSelectedFilterTherapist] = useState(null);
  const [selectedFilterBodyArea, setSelectedFilterBodyArea] = useState(null);

  // Combine database visits and mock treatment history entries
  const allTreatmentsList = [...visits, ...MOCK_VISITS];

  // Filtering Logic
  let filteredList = allTreatmentsList;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredList = filteredList.filter(t => 
      t.visitType.toLowerCase().includes(q) || 
      (t.therapist?.name || '').toLowerCase().includes(q) || 
      (t.bodyArea || '').toLowerCase().includes(q) ||
      (t.treatmentProvided || '').toLowerCase().includes(q)
    );
  }
  if (selectedFilterTherapist) {
    filteredList = filteredList.filter(t => t.therapist?.name === selectedFilterTherapist);
  }
  if (selectedFilterBodyArea) {
    filteredList = filteredList.filter(t => t.bodyArea === selectedFilterBodyArea);
  }

  const handleFilterPress = () => {
    // Unique list of body areas and therapists
    const bodyAreas = [...new Set(allTreatmentsList.map(t => t.bodyArea).filter(Boolean))];
    const docs = [...new Set(allTreatmentsList.map(t => t.therapist?.name).filter(Boolean))];

    Alert.alert(
      'Filter Treatments',
      'Choose a filter category:',
      [
        {
          text: 'Filter by Therapist',
          onPress: () => {
            Alert.alert(
              'Select Therapist',
              '',
              ['All Therapists', ...docs].map(docName => ({
                text: docName,
                onPress: () => setSelectedFilterTherapist(docName === 'All Therapists' ? null : docName)
              })),
              { cancelable: true }
            );
          }
        },
        {
          text: 'Filter by Body Area',
          onPress: () => {
            Alert.alert(
              'Select Body Area',
              '',
              ['All Areas', ...bodyAreas].map(area => ({
                text: area,
                onPress: () => setSelectedFilterBodyArea(area === 'All Areas' ? null : area)
              })),
              { cancelable: true }
            );
          }
        },
        {
          text: 'Reset Filters',
          style: 'destructive',
          onPress: () => {
            setSelectedFilterTherapist(null);
            setSelectedFilterBodyArea(null);
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  if (selectedTreatment) {
    // DRILL DOWN: TREATMENT DETAILS VIEW
    const formattedDate = new Date(selectedTreatment.date).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
    const treatmentBullets = (selectedTreatment.treatmentProvided || '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean);

    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Custom Detail Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <TouchableOpacity 
            onPress={() => setSelectedTreatment(null)}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color={Colors.primary} />
          </TouchableOpacity>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#083b66' }}>Treatment Details</Text>
        </View>

        {/* Info Card */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, marginBottom: 16 }}>
          <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '600' }}>{formattedDate}</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A', marginTop: 4 }}>
            {selectedTreatment.visitType}
          </Text>
          <View style={{ 
            backgroundColor: '#E6F4EA', 
            borderRadius: 8, 
            paddingHorizontal: 8, 
            paddingVertical: 4,
            alignSelf: 'flex-start',
            marginTop: 8
          }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#137333' }}>✓ Completed</Text>
          </View>
        </View>

        {/* Structured Info Rows */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, gap: 16, marginBottom: 16 }}>
          {/* Therapist */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="doctor" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>THERAPIST</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                {selectedTreatment.therapist?.name}
              </Text>
              <Text style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>
                {selectedTreatment.therapist?.role || 'Physiotherapist'}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Body Area */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="human-handsdown" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>TREATMENT AREA</Text>
              <View style={{ backgroundColor: '#E0F2FE', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginTop: 4 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#0284C7' }}>
                  {selectedTreatment.bodyArea}
                </Text>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Treatment Provided */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="clipboard-text-outline" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600', marginBottom: 6 }}>TREATMENT PROVIDED</Text>
              {treatmentBullets.map((bullet, bIdx) => (
                <Text key={bIdx} style={{ fontSize: 13, color: '#334155', lineHeight: 18, marginTop: 2 }}>
                  • {bullet}
                </Text>
              ))}
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Duration */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="clock-outline" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>DURATION</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                {selectedTreatment.duration} minutes
              </Text>
            </View>
          </View>
        </View>

        {/* Plan & Exercises Connections */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, gap: 14 }}>
          {/* Exercises */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="run" size={20} color="#9333EA" />
              <View>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>EXERCISES ASSIGNED</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 1 }}>
                  {selectedTreatment.exercisesAssignedCount || 0} exercises
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => {
                setActiveTab('exercises');
                setRecordsSubScreen(null);
              }}
              style={{ backgroundColor: '#F3E8FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#9333EA' }}>View Exercise Plan</Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Treatment Plan */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="clipboard-pulse-outline" size={20} color="#137333" />
              <View>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>TREATMENT PLAN</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 1 }}>
                  {selectedTreatment.treatmentPlanTitle || 'Lower Back Rehabilitation'}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => setRecordsSubScreen('treatment_plans')}
              style={{ backgroundColor: '#E6F4EA', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#137333' }}>View Treatment Plan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* Top Segmented Controls & Filter Row */}
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 16 }}>
        <View style={{ flex: 1, flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 10, padding: 3 }}>
          <TouchableOpacity 
            style={{ 
              flex: 1, 
              paddingVertical: 8, 
              flexDirection: 'row',
              alignItems: 'center', 
              justifyContent: 'center',
              backgroundColor: activeSubTab === 'all' ? '#FFFFFF' : 'transparent',
              borderRadius: 8,
              gap: 4
            }}
            onPress={() => setActiveSubTab('all')}
          >
            <MaterialCommunityIcons name="format-list-bulleted" size={16} color={activeSubTab === 'all' ? Colors.primary : '#64748B'} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: activeSubTab === 'all' ? Colors.primary : '#64748B' }}>All Treatments</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={{ 
              flex: 1, 
              paddingVertical: 8, 
              flexDirection: 'row',
              alignItems: 'center', 
              justifyContent: 'center',
              backgroundColor: activeSubTab === 'timeline' ? '#FFFFFF' : 'transparent',
              borderRadius: 8,
              gap: 4
            }}
            onPress={() => setActiveSubTab('timeline')}
          >
            <MaterialCommunityIcons name="chart-timeline-variant" size={16} color={activeSubTab === 'timeline' ? Colors.primary : '#64748B'} />
            <Text style={{ fontSize: 12, fontWeight: '700', color: activeSubTab === 'timeline' ? Colors.primary : '#64748B' }}>Treatment Timeline</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            borderWidth: 1, 
            borderColor: '#E2E8F0', 
            backgroundColor: '#FFFFFF',
            borderRadius: 10,
            height: 38,
            paddingHorizontal: 12,
            gap: 6
          }}
          onPress={handleFilterPress}
        >
          <MaterialCommunityIcons name="filter-outline" size={15} color="#64748B" />
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Subheader summary stats */}
      <Text style={{ fontSize: 13, fontWeight: '800', color: '#64748B', marginBottom: 12 }}>
        Your Treatment Sessions ({filteredList.length})
      </Text>

      {filteredList.length === 0 ? (
        <View style={{ padding: 40, alignItems: 'center' }}>
          <MaterialCommunityIcons name="clipboard-text-play-outline" size={48} color="#94A3B8" />
          <Text style={{ fontSize: 14, color: '#64748B', marginTop: 10, textAlign: 'center' }}>No treatments match your criteria.</Text>
        </View>
      ) : activeSubTab === 'all' ? (
        // TAB 1: CHRONOLOGICAL LIST
        <View style={{ gap: 14 }}>
          {filteredList.map((t, idx) => {
            const { day, monthYear, dayName } = getParsedDate(t.date);
            const activeColors = [
              { dot: '#137333', bg: '#E6F4EA' },
              { dot: '#1A73E8', bg: '#E8F0FE' },
              { dot: '#9333EA', bg: '#F3E8FF' },
              { dot: '#C5221F', bg: '#FCE8E6' }
            ];
            const activeColor = activeColors[idx % activeColors.length];

            return (
              <View 
                key={t._id || idx}
                style={{ 
                  flexDirection: 'row', 
                  backgroundColor: '#FFFFFF',
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                  padding: 12,
                  alignItems: 'center',
                  shadowColor: '#0F172A',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.02,
                  shadowRadius: 3,
                  elevation: 1
                }}
              >
                {/* Date Block */}
                <View style={{ 
                  width: 55, 
                  paddingVertical: 8, 
                  backgroundColor: activeColor.bg, 
                  borderRadius: 12,
                  alignItems: 'center',
                  marginRight: 12
                }}>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: activeColor.dot }}>{day}</Text>
                  <Text style={{ fontSize: 9, fontWeight: '700', color: activeColor.dot, marginTop: 1 }}>{monthYear}</Text>
                  <Text style={{ fontSize: 9, color: '#94A3B8', marginTop: 1 }}>{dayName}</Text>
                </View>

                {/* Content */}
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Image 
                      source={{ uri: t.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60' }}
                      style={{ width: 24, height: 24, borderRadius: 12 }}
                    />
                    <View>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>{t.visitType}</Text>
                      <Text style={{ fontSize: 11, color: '#64748B' }}>{t.therapist?.name}</Text>
                    </View>
                  </View>

                  <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                    {t.startTime} – {t.endTime}
                  </Text>

                  <View style={{ flexDirection: 'row', gap: 6, marginVertical: 4 }}>
                    <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MaterialCommunityIcons name="human-handsdown" size={10} color="#64748B" />
                      <Text style={{ fontSize: 9, fontWeight: '700', color: '#64748B' }}>{t.bodyArea}</Text>
                    </View>
                    <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MaterialCommunityIcons name="clock-outline" size={10} color="#64748B" />
                      <Text style={{ fontSize: 9, fontWeight: '700', color: '#64748B' }}>{t.duration} min</Text>
                    </View>
                  </View>

                  {/* Summary Text */}
                  <Text style={{ fontSize: 12, color: '#475569', marginTop: 2 }} numberOfLines={1}>
                    {t.description}
                  </Text>

                  <TouchableOpacity 
                    onPress={() => setSelectedTreatment(t)}
                    style={{ marginTop: 6 }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.primary }}>View Details</Text>
                  </TouchableOpacity>
                </View>

                {/* Right side Completed Status */}
                <View style={{ alignItems: 'center', gap: 10, marginLeft: 6 }}>
                  <View style={{ backgroundColor: '#E6F4EA', paddingVertical: 2, paddingHorizontal: 6, borderRadius: 6 }}>
                    <Text style={{ fontSize: 9, color: '#137333', fontWeight: '800' }}>Completed</Text>
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={18} color="#94A3B8" />
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        // TAB 2: VISUAL TIMELINE VIEW
        <View style={{ position: 'relative', paddingLeft: 20 }}>
          {/* Vertical timeline connector */}
          <View style={{ position: 'absolute', left: 4, top: 10, bottom: 10, width: 2, backgroundColor: '#E2E8F0' }} />

          {filteredList.map((t, idx) => {
            const dateObj = new Date(t.date);
            const shortDateStr = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
            
            return (
              <View key={t._id || idx} style={{ marginBottom: 20, position: 'relative' }}>
                {/* Node Dot */}
                <View style={{ 
                  position: 'absolute', 
                  left: -20, 
                  top: 4, 
                  width: 10, 
                  height: 10, 
                  borderRadius: 5, 
                  backgroundColor: Colors.primary,
                  borderWidth: 2,
                  borderColor: '#FFFFFF',
                  zIndex: 2
                }} />

                {/* Date Label on top */}
                <Text style={{ fontSize: 11, fontWeight: '800', color: Colors.primary }}>
                  {shortDateStr}
                </Text>

                <View style={{ 
                  backgroundColor: '#FFFFFF', 
                  borderRadius: 12, 
                  borderWidth: 1, 
                  borderColor: '#E2E8F0', 
                  padding: 12, 
                  marginTop: 6
                }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>{t.visitType}</Text>
                    <Text style={{ fontSize: 11, color: '#94A3B8' }}>{t.duration} min</Text>
                  </View>
                  <Text style={{ fontSize: 11, color: '#64748B', marginBottom: 6 }}>
                    Performed by {t.therapist?.name} ({t.bodyArea})
                  </Text>
                  
                  {/* Treatment bullet tokens list */}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                    {t.treatmentProvided.split(',').map((item, bIdx) => (
                      <View key={bIdx} style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                        <Text style={{ fontSize: 10, color: '#475569' }}>{item.trim()}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* FOOTER BAR GRAPH CALLOUT PANEL */}
      <View style={{ 
        backgroundColor: '#FFFFFF', 
        borderRadius: 16, 
        borderWidth: 1, 
        borderColor: '#E2E8F0', 
        padding: 16, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginTop: 24
      }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, marginRight: 12 }}>
          <View style={{ 
            width: 36, 
            height: 36, 
            borderRadius: 18, 
            backgroundColor: '#E6F4EA', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <MaterialCommunityIcons name="clipboard-check-outline" size={18} color="#137333" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>Track Your Progress</Text>
            <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2, lineHeight: 15 }}>
              Keep attending sessions and follow your treatment plan for the best results.
            </Text>
          </View>
        </View>

        {/* Small mock bar graph illustration */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 26, width: 35 }}>
          <View style={{ width: 5, height: 8, backgroundColor: '#A3D9C9', borderRadius: 1 }} />
          <View style={{ width: 5, height: 14, backgroundColor: '#78C4B0', borderRadius: 1 }} />
          <View style={{ width: 5, height: 18, backgroundColor: '#47A892', borderRadius: 1 }} />
          <View style={{ width: 5, height: 26, backgroundColor: '#137333', borderRadius: 1 }} />
        </View>
      </View>
    </ScrollView>
  );
}

// Map MOCK_VISITS to MOCK_TREATMENTS for fallback matching
const MOCK_VISITS = MOCK_TREATMENTS;
