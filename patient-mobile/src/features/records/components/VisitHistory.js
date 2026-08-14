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

// Helper to parse dates
const getParsedDate = (dateVal) => {
  const d = dateVal ? new Date(dateVal) : new Date();
  const day = d.getDate();
  const monthYear = d.toLocaleDateString([], { month: 'short', year: 'numeric' }).toUpperCase();
  const dayName = d.toLocaleDateString([], { weekday: 'short' });
  return { day, monthYear, dayName };
};

// Hardcoded mockup data as specified in the UI screenshot
const MOCK_VISITS = [
  {
    _id: 'mock-1',
    visitId: 'VIS-1024',
    date: '2026-08-19T10:30:00.000Z',
    startTime: '10:30 AM',
    endTime: '11:30 AM',
    visitType: 'Physiotherapy Session',
    therapist: { name: 'Dr. Rahul Sharma', role: 'Senior Physiotherapist' },
    branch: { name: 'Apollo Clinics - Branch 1' },
    bodyArea: 'Lower Back',
    description: 'Manual therapy, stretching, core strengthening exercises.',
    duration: 60,
    status: 'Completed',
    treatmentProvided: 'Manual therapy, Lumbar mobilization, Stretching, Core strengthening',
    exercisesAssignedCount: 4,
    treatmentPlanTitle: 'Lower Back Rehabilitation',
    invoiceAmount: 500,
    invoiceStatus: 'Paid',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-2',
    visitId: 'VIS-1023',
    date: '2026-08-12T11:00:00.000Z',
    startTime: '11:00 AM',
    endTime: '11:45 AM',
    visitType: 'Physiotherapy Session',
    therapist: { name: 'Dr. Neha Verma', role: 'Physiotherapist' },
    branch: { name: 'Apollo Clinics - Branch 1' },
    bodyArea: 'Lower Back',
    description: 'Heat therapy, mobilization, hamstring stretches.',
    duration: 45,
    status: 'Completed',
    treatmentProvided: 'Heat therapy, Joint mobilization, Hamstring stretches',
    exercisesAssignedCount: 3,
    treatmentPlanTitle: 'Lumbar Flexion Care',
    invoiceAmount: 500,
    invoiceStatus: 'Paid',
    doctorAvatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-3',
    visitId: 'VIS-1022',
    date: '2026-08-05T10:00:00.000Z',
    startTime: '10:00 AM',
    endTime: '10:45 AM',
    visitType: 'Physiotherapy Session',
    therapist: { name: 'Dr. Rahul Sharma', role: 'Senior Physiotherapist' },
    branch: { name: 'Apollo Clinics - Branch 1' },
    bodyArea: 'Lower Back',
    description: 'Ultrasound therapy, core exercises, posture training.',
    duration: 45,
    status: 'Completed',
    treatmentProvided: 'Ultrasound therapy, Core activation, Postural correction guidance',
    exercisesAssignedCount: 3,
    treatmentPlanTitle: 'Lower Back Rehabilitation',
    invoiceAmount: 500,
    invoiceStatus: 'Paid',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-4',
    visitId: 'VIS-1021',
    date: '2026-07-28T11:30:00.000Z',
    startTime: '11:30 AM',
    endTime: '12:00 PM',
    visitType: 'Chiropractic Adjustment',
    therapist: { name: 'Dr. Neha Verma', role: 'Physiotherapist' },
    branch: { name: 'Apollo Clinics - Branch 1' },
    bodyArea: 'Spine',
    description: 'Spinal adjustment, muscle release, home care advice.',
    duration: 30,
    status: 'Completed',
    treatmentProvided: 'Spinal manipulation, Myofascial release therapy, Ergonomic advice',
    exercisesAssignedCount: 2,
    treatmentPlanTitle: 'Spinal Realignment Care',
    invoiceAmount: 600,
    invoiceStatus: 'Paid',
    doctorAvatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=100&auto=format&fit=crop&q=60'
  },
  {
    _id: 'mock-5',
    visitId: 'VIS-1020',
    date: '2026-07-21T10:00:00.000Z',
    startTime: '10:00 AM',
    endTime: '11:00 AM',
    visitType: 'Initial Assessment',
    therapist: { name: 'Dr. Rahul Sharma', role: 'Senior Physiotherapist' },
    branch: { name: 'Apollo Clinics - Branch 1' },
    bodyArea: 'Lower Back',
    description: 'Physical assessment, mobility tests, pain evaluation.',
    duration: 60,
    status: 'Completed',
    treatmentProvided: 'Clinical physical examination, Range of motion testing, Pain rating index mapping',
    exercisesAssignedCount: 4,
    treatmentPlanTitle: 'Lower Back Rehabilitation',
    invoiceAmount: 500,
    invoiceStatus: 'Paid',
    doctorAvatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60'
  }
];

export default function VisitHistory({
  user,
  visits = [],
  setActiveTab,
  setRecordsSubScreen,
  setViewingDocUrl,
  setViewingDocTitle
}) {
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterTherapist, setSelectedFilterTherapist] = useState(null);

  // Combine database visits (pre-populated at top) and mock history entries (below)
  const allVisitsList = [...visits, ...MOCK_VISITS];

  // Filtering Logic
  let filteredList = allVisitsList;
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filteredList = filteredList.filter(v => 
      v.visitType.toLowerCase().includes(q) || 
      (v.therapist?.name || '').toLowerCase().includes(q) || 
      (v.bodyArea || '').toLowerCase().includes(q)
    );
  }
  if (selectedFilterTherapist) {
    filteredList = filteredList.filter(v => v.therapist?.name === selectedFilterTherapist);
  }

  // Stats Grid Computations
  const totalVisitsCount = allVisitsList.length;
  const uniqueTherapistsCount = new Set(allVisitsList.map(v => v.therapist?.name).filter(Boolean)).size;
  const visitsThisYearCount = allVisitsList.filter(v => {
    const yr = new Date(v.date).getFullYear();
    return yr === 2026;
  }).length;
  
  let lastVisitDateStr = '19 Aug 2026';
  if (allVisitsList.length > 0) {
    const sorted = [...allVisitsList].sort((a, b) => new Date(b.date) - new Date(a.date));
    lastVisitDateStr = new Date(sorted[0].date).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
  }

  const handleFilterPress = () => {
    const docs = [...new Set(allVisitsList.map(v => v.therapist?.name).filter(Boolean))];
    if (docs.length === 0) return;

    const options = ['All Therapists', ...docs];
    Alert.alert(
      'Filter by Therapist',
      'Choose therapist to view visits:',
      options.map(docName => ({
        text: docName,
        onPress: () => setSelectedFilterTherapist(docName === 'All Therapists' ? null : docName)
      })),
      { cancelable: true }
    );
  };

  if (selectedVisit) {
    // DRILL DOWN: VISIT DETAILS VIEW
    const formattedDate = new Date(selectedVisit.date).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
    const treatmentBullets = (selectedVisit.treatmentProvided || '')
      .split(',')
      .map(item => item.trim())
      .filter(Boolean);

    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Custom Detail Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
          <TouchableOpacity 
            onPress={() => setSelectedVisit(null)}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
          </TouchableOpacity>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#083b66' }}>Visit Details</Text>
        </View>

        {/* Top Info Banner Card */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, marginBottom: 16 }}>
          <Text style={{ fontSize: 13, color: '#64748B', fontWeight: '600' }}>{formattedDate}</Text>
          <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A', marginTop: 4 }}>
            {selectedVisit.visitType}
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

        {/* Details Grid list */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, gap: 16, marginBottom: 16 }}>
          {/* Row 1: Therapist */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="doctor" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>THERAPIST</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                {selectedVisit.therapist?.name}
              </Text>
              <Text style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>
                {selectedVisit.therapist?.role || 'Physiotherapist'}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Row 2: Appointment Time & Branch */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="clock-outline" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>APPOINTMENT</Text>
              <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                {selectedVisit.startTime} – {selectedVisit.endTime}
              </Text>
              <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
                {selectedVisit.branch?.name || 'Apollo Clinics'}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Row 3: Treatment Area */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="human-handsdown" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600' }}>TREATMENT AREA</Text>
              <View style={{ backgroundColor: '#E0F2FE', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginTop: 4 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#0284C7' }}>
                  {selectedVisit.bodyArea}
                </Text>
              </View>
            </View>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Row 4: Treatment Provided */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <MaterialCommunityIcons name="clipboard-check-outline" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600', marginBottom: 6 }}>TREATMENT PROVIDED</Text>
              {treatmentBullets.length > 0 ? (
                treatmentBullets.map((bullet, bIdx) => (
                  <Text key={bIdx} style={{ fontSize: 13, color: '#334155', lineHeight: 18, marginTop: 2 }}>
                    • {bullet}
                  </Text>
                ))
              ) : (
                <Text style={{ fontSize: 13, color: '#334155' }}>{selectedVisit.treatmentProvided}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Section Links (Visits Inter-connections) */}
        <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16, gap: 12, marginBottom: 16 }}>
          {/* Link 1: Exercises Assigned */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="run" size={20} color="#9333EA" />
              <View>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>EXERCISES ASSIGNED</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 1 }}>
                  {selectedVisit.exercisesAssignedCount} exercises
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
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#9333EA' }}>View Exercise Plan →</Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Link 2: Treatment Plan */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="clipboard-pulse-outline" size={20} color="#137333" />
              <View>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>TREATMENT PLAN</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 1 }}>
                  {selectedVisit.treatmentPlanTitle || 'Lower Back Rehabilitation'}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => setRecordsSubScreen('treatment_plans')}
              style={{ backgroundColor: '#E6F4EA', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#137333' }}>View Treatment Plan →</Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Link 3: Documents */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="file-document-outline" size={20} color="#D97706" />
              <View>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>DOCUMENTS</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 1 }}>
                  {selectedVisit.documentUrl ? '1 document' : '0 documents'}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => {
                if (selectedVisit.documentUrl) {
                  setViewingDocUrl(selectedVisit.documentUrl);
                  setViewingDocTitle(`${selectedVisit.visitType} Report`);
                } else {
                  setRecordsSubScreen('reports_documents');
                }
              }}
              style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#D97706' }}>
                {selectedVisit.documentUrl ? 'View Document →' : 'View Documents →'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={{ height: 1, backgroundColor: '#F1F5F9' }} />

          {/* Link 4: Invoice */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <MaterialCommunityIcons name="credit-card-outline" size={20} color="#2563EB" />
              <View>
                <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>INVOICE</Text>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 1 }}>
                  ₹{selectedVisit.invoiceAmount || 500} • {selectedVisit.invoiceStatus}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => {
                setActiveTab('profile');
                setRecordsSubScreen(null);
                // Trigger invoices modal path if profile screen could load it, otherwise shows alert
                Alert.alert('Invoice Details', `Invoice amount: ₹${selectedVisit.invoiceAmount}\nStatus: ${selectedVisit.invoiceStatus}\nCheck your Profile -> Invoices tab to download PDF.`);
              }}
              style={{ backgroundColor: '#E0F2FE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: '#2563EB' }}>View Invoices →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Therapist Notes Card */}
        {selectedVisit.finalNotes ? (
          <View style={{ backgroundColor: '#F8FAFC', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', padding: 16 }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6 }}>THERAPIST NOTES SUMMARY</Text>
            <Text style={{ fontSize: 13, color: '#475569', lineHeight: 20, fontStyle: 'italic' }}>
              "{selectedVisit.finalNotes}"
            </Text>
          </View>
        ) : null}
      </ScrollView>
    );
  }

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* Search and Filter Row */}
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 16 }}>
        <View style={{ 
          flex: 1, 
          flexDirection: 'row', 
          alignItems: 'center', 
          borderWidth: 1, 
          borderColor: '#E2E8F0', 
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          paddingHorizontal: 12,
          height: 44
        }}>
          <MaterialCommunityIcons name="magnify" size={20} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput 
            style={{ flex: 1, fontSize: 13, color: '#0F172A' }}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search visits, doctors or type..."
            placeholderTextColor="#94A3B8"
          />
        </View>

        <TouchableOpacity 
          style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            borderWidth: 1, 
            borderColor: '#E2E8F0', 
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            height: 44,
            paddingHorizontal: 16,
            gap: 6
          }}
          onPress={handleFilterPress}
        >
          <MaterialCommunityIcons name="filter-outline" size={16} color="#64748B" />
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Grid panel */}
      <View style={{ 
        flexDirection: 'row', 
        backgroundColor: '#FFFFFF', 
        borderRadius: 16, 
        borderWidth: 1, 
        borderColor: '#E2E8F0',
        paddingVertical: 16,
        paddingHorizontal: 8,
        marginBottom: 20,
        justifyContent: 'space-between'
      }}>
        {/* Stat 1: Total Visits */}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <MaterialCommunityIcons name="calendar-check" size={18} color="#137333" />
          </View>
          <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>Total Visits</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 4 }}>
            {totalVisitsCount}
          </Text>
        </View>

        <View style={{ width: 1, backgroundColor: '#F1F5F9', height: 40, alignSelf: 'center' }} />

        {/* Stat 2: Therapists */}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <MaterialCommunityIcons name="stethoscope" size={18} color="#0284C7" />
          </View>
          <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>Therapists</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 4 }}>
            {uniqueTherapistsCount}
          </Text>
        </View>

        <View style={{ width: 1, backgroundColor: '#F1F5F9', height: 40, alignSelf: 'center' }} />

        {/* Stat 3: This Year */}
        <View style={{ flex: 1, alignItems: 'center' }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <MaterialCommunityIcons name="calendar-range" size={18} color="#9333EA" />
          </View>
          <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>This Year</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 4 }}>
            {visitsThisYearCount}
          </Text>
        </View>

        <View style={{ width: 1, backgroundColor: '#F1F5F9', height: 40, alignSelf: 'center' }} />

        {/* Stat 4: Last Visit */}
        <View style={{ flex: 1.2, alignItems: 'center' }}>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFE4E6', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <MaterialCommunityIcons name="clock-outline" size={18} color="#E11D48" />
          </View>
          <Text style={{ fontSize: 9, color: '#94A3B8', fontWeight: '600' }}>Last Visit</Text>
          <Text style={{ fontSize: 11, fontWeight: '800', color: '#0F172A', marginTop: 6 }}>
            {lastVisitDateStr}
          </Text>
        </View>
      </View>

      {/* TIMELINE LIST */}
      <View>
        <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 12 }}>All Visits</Text>
        
        {filteredList.length === 0 ? (
          <View style={{ padding: 30, alignItems: 'center' }}>
            <MaterialCommunityIcons name="calendar-blank" size={48} color="#94A3B8" />
            <Text style={{ fontSize: 14, color: '#64748B', marginTop: 10, textAlign: 'center' }}>
              No clinic visits found matching query.
            </Text>
          </View>
        ) : (
          <View style={{ position: 'relative', paddingLeft: 24 }}>
            {/* Timeline connector line */}
            <View style={{ 
              position: 'absolute', 
              left: 6, 
              top: 15, 
              bottom: 15, 
              width: 2, 
              backgroundColor: '#E2E8F0' 
            }} />

            {filteredList.map((visit, idx) => {
              const { day, monthYear, dayName } = getParsedDate(visit.date);
              
              // Formatting time: "10:30 AM" or extracting from date
              let timeStr = visit.startTime || '10:30 AM';
              if (visit.date && !visit.startTime) {
                timeStr = new Date(visit.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              }

              // Color-coded styling variables
              const colors = [
                { dot: '#137333', bg: '#E6F4EA' }, // Green
                { dot: '#1A73E8', bg: '#E8F0FE' }, // Blue
                { dot: '#9333EA', bg: '#F3E8FF' }, // Purple
                { dot: '#C5221F', bg: '#FCE8E6' }, // Red
                { dot: '#CA8A04', bg: '#FEF9C3' }  // Orange/Yellow
              ];
              const activeColor = colors[idx % colors.length];

              return (
                <View key={visit._id || idx} style={{ marginBottom: 16, position: 'relative' }}>
                  {/* Timeline dot */}
                  <View style={{ 
                    position: 'absolute', 
                    left: -23, 
                    top: 24, 
                    width: 10, 
                    height: 10, 
                    borderRadius: 5, 
                    backgroundColor: activeColor.dot,
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                    zIndex: 2
                  }} />

                  {/* Visit Card Item */}
                  <TouchableOpacity 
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
                    onPress={() => setSelectedVisit(visit)}
                  >
                    {/* Left Date / Time block */}
                    <View style={{ 
                      width: 60, 
                      paddingVertical: 10, 
                      backgroundColor: activeColor.bg, 
                      borderRadius: 12,
                      alignItems: 'center',
                      marginRight: 12
                    }}>
                      <Text style={{ fontSize: 20, fontWeight: '800', color: activeColor.dot }}>{day}</Text>
                      <Text style={{ fontSize: 9, fontWeight: '800', color: activeColor.dot, marginTop: 1 }}>{monthYear}</Text>
                      <Text style={{ fontSize: 9, color: '#94A3B8', marginTop: 1 }}>{dayName}</Text>
                      <Text style={{ fontSize: 9, fontWeight: '700', color: activeColor.dot, marginTop: 4 }}>{timeStr}</Text>
                    </View>

                    {/* Middle details block */}
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <Image 
                          source={{ uri: visit.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=60' }}
                          style={{ width: 24, height: 24, borderRadius: 12 }}
                        />
                        <View>
                          <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F172A' }}>{visit.visitType}</Text>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>
                            {visit.therapist?.name || 'Dr. Rahul Sharma'}
                          </Text>
                        </View>
                      </View>

                      {/* Body area badge */}
                      <View style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        gap: 4, 
                        backgroundColor: '#F1F5F9',
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        borderRadius: 6,
                        alignSelf: 'flex-start',
                        marginVertical: 4
                      }}>
                        <MaterialCommunityIcons name="human-handsdown" size={12} color="#64748B" />
                        <Text style={{ fontSize: 10, fontWeight: '700', color: '#64748B' }}>
                          {visit.bodyArea || 'Lower Back'}
                        </Text>
                      </View>

                      {/* Short Description */}
                      <Text style={{ fontSize: 12, color: '#475569', marginTop: 2 }} numberOfLines={2}>
                        {visit.description || 'Treatment therapy and progress evaluation session.'}
                      </Text>

                      {/* Badge Metadata indicators */}
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F8FAFC', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: '#E2E8F0' }}>
                          <MaterialCommunityIcons name="clock-outline" size={12} color="#64748B" />
                          <Text style={{ fontSize: 9, fontWeight: '600', color: '#64748B' }}>
                            {visit.duration || 60} min
                          </Text>
                        </View>
                        
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F8FAFC', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: '#E2E8F0' }}>
                          <MaterialCommunityIcons name="file-document-outline" size={12} color="#64748B" />
                          <Text style={{ fontSize: 9, fontWeight: '600', color: '#64748B' }}>
                            {visit.visitType.includes('Assessment') ? 'Assessment Report' : 'Session Notes Available'}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Right side completed tag & Chevron */}
                    <View style={{ alignItems: 'flex-end', marginLeft: 6, gap: 10 }}>
                      <View style={{ backgroundColor: '#E6F4EA', paddingVertical: 2, paddingHorizontal: 6, borderRadius: 6 }}>
                        <Text style={{ fontSize: 9, color: '#137333', fontWeight: '800' }}>Completed</Text>
                      </View>
                      <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* FOOTER CALLOUT CONTACT CARD */}
      <View style={{ 
        backgroundColor: '#FFFFFF', 
        borderRadius: 16, 
        borderWidth: 1, 
        borderColor: '#E2E8F0', 
        padding: 16, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginTop: 24,
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 3,
        elevation: 1
      }}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, marginRight: 12 }}>
          <View style={{ 
            width: 36, 
            height: 36, 
            borderRadius: 18, 
            backgroundColor: '#F0FDF4', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <MaterialCommunityIcons name="file-document-outline" size={18} color="#16A34A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>Can't find a visit?</Text>
            <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
              Please contact your clinic if you need help with missing visit records.
            </Text>
          </View>
        </View>

        <TouchableOpacity 
          style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            backgroundColor: '#E6F4EA', 
            borderWidth: 1, 
            borderColor: '#137333', 
            borderRadius: 8, 
            paddingVertical: 6, 
            paddingHorizontal: 12,
            gap: 6
          }}
          onPress={() => Alert.alert('Contact Clinic', 'Contacting clinic at +91 99999-99999', [{ text: 'Cancel', style: 'cancel' }, { text: 'Call', onPress: () => Linking.openURL('tel:9199999999') }])}
        >
          <MaterialCommunityIcons name="phone" size={14} color="#137333" />
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#137333' }}>Contact Clinic</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
