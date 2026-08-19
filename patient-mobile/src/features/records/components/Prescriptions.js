import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Linking,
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

export default function Prescriptions({
  user,
  prescriptions = [],
  setViewingDocUrl,
  setViewingDocTitle
}) {
  const [activeSubTab, setActiveSubTab] = useState('all'); // 'all' or 'past'
  const [selectedFilterDoctor, setSelectedFilterDoctor] = useState(null); // Filter by therapist name

  // Filter logic
  let filteredList = prescriptions;
  
  if (activeSubTab === 'past') {
    filteredList = prescriptions.filter(p => p.status === 'Completed');
  }

  if (selectedFilterDoctor) {
    filteredList = filteredList.filter(p => p.therapist?.name === selectedFilterDoctor);
  }

  // Get the active/latest prescription (usually the first active one, or the first one overall)
  const latestPrescription = prescriptions.find(p => p.status === 'Active') || prescriptions[0];

  const handleFilterPress = () => {
    // Collect unique doctor names
    const docs = [...new Set(prescriptions.map(p => p.therapist?.name).filter(Boolean))];
    if (docs.length === 0) {
      Alert.alert('Filter', 'No therapist listings found to filter by.');
      return;
    }

    const options = ['All Therapists', ...docs];
    Alert.alert(
      'Filter by Therapist',
      'Select a therapist to filter recommendations:',
      options.map(docName => ({
        text: docName,
        onPress: () => setSelectedFilterDoctor(docName === 'All Therapists' ? null : docName)
      })),
      { cancelable: true }
    );
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
      {/* Subtitle description */}
      <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>
        View your active medications and physiotherapy care recommendations.
      </Text>

      {/* Segmented Controls / Tab Buttons */}
      <View style={{ flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 10, padding: 4, marginBottom: 16 }}>
        <TouchableOpacity 
          style={{ 
            flex: 1, 
            paddingVertical: 10, 
            flexDirection: 'row',
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: activeSubTab === 'all' ? '#FFFFFF' : 'transparent',
            borderRadius: 8,
            shadowColor: activeSubTab === 'all' ? '#0F172A' : 'transparent',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: activeSubTab === 'all' ? 0.08 : 0,
            shadowRadius: 1.5,
            elevation: activeSubTab === 'all' ? 2 : 0,
            gap: 6
          }}
          onPress={() => setActiveSubTab('all')}
        >
          <MaterialCommunityIcons 
            name="file-document-outline" 
            size={18} 
            color={activeSubTab === 'all' ? Colors.primary : '#64748B'} 
          />
          <Text style={{ 
            fontSize: 13, 
            fontWeight: '700', 
            color: activeSubTab === 'all' ? Colors.primary : '#64748B' 
          }}>All Prescriptions</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={{ 
            flex: 1, 
            paddingVertical: 10, 
            flexDirection: 'row',
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: activeSubTab === 'past' ? '#FFFFFF' : 'transparent',
            borderRadius: 8,
            shadowColor: activeSubTab === 'past' ? '#0F172A' : 'transparent',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: activeSubTab === 'past' ? 0.08 : 0,
            shadowRadius: 1.5,
            elevation: activeSubTab === 'past' ? 2 : 0,
            gap: 6
          }}
          onPress={() => setActiveSubTab('past')}
        >
          <MaterialCommunityIcons 
            name="history" 
            size={18} 
            color={activeSubTab === 'past' ? Colors.primary : '#64748B'} 
          />
          <Text style={{ 
            fontSize: 13, 
            fontWeight: '700', 
            color: activeSubTab === 'past' ? Colors.primary : '#64748B' 
          }}>Past Prescriptions</Text>
        </TouchableOpacity>
      </View>

      {/* Safety Instructions Banner and Filter Action */}
      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 20 }}>
        <View style={{ 
          flex: 1, 
          backgroundColor: '#E6F4EA', 
          borderColor: '#CEEAD6', 
          borderWidth: 1, 
          borderRadius: 12, 
          padding: 12,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8
        }}>
          <MaterialCommunityIcons name="shield-check" size={20} color="#137333" />
          <Text style={{ flex: 1, fontSize: 11, color: '#137333', fontWeight: '500', lineHeight: 15 }}>
            Always follow your therapist/doctor's instructions. Contact clinic if you have questions.
          </Text>
        </View>

        <TouchableOpacity 
          style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            borderWidth: 1, 
            borderColor: '#E2E8F0', 
            backgroundColor: '#FFFFFF',
            borderRadius: 12,
            paddingVertical: 12,
            paddingHorizontal: 16,
            gap: 6
          }}
          onPress={handleFilterPress}
        >
          <MaterialCommunityIcons name="filter-outline" size={16} color="#64748B" />
          <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* RENDER LATEST PRESCRIPTION (Only on All tab, if an active latest prescription exists) */}
      {activeSubTab === 'all' && latestPrescription && (
        <View style={{ marginBottom: 24 }}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 12 }}>
            Latest Prescription & Recommendation
          </Text>

          <View style={{ 
            backgroundColor: '#FFFFFF', 
            borderRadius: 16, 
            borderWidth: 1, 
            borderColor: '#E2E8F0', 
            padding: 16,
            shadowColor: '#0F172A',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.03,
            shadowRadius: 4,
            elevation: 1
          }}>
            {/* Header block with date, doctor, and status badge */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 }}>
              {/* Left Date Block */}
              <View style={{ 
                width: 50, 
                paddingVertical: 8, 
                backgroundColor: latestPrescription.status === 'Active' ? '#E6F4EA' : '#F1F5F9',
                borderRadius: 10,
                alignItems: 'center',
                marginRight: 12
              }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: latestPrescription.status === 'Active' ? '#137333' : '#64748B' }}>
                  {getParsedDate(latestPrescription.date).day}
                </Text>
                <Text style={{ fontSize: 9, fontWeight: '700', color: latestPrescription.status === 'Active' ? '#137333' : '#64748B', marginTop: 1 }}>
                  {getParsedDate(latestPrescription.date).monthYear}
                </Text>
                <Text style={{ fontSize: 9, color: '#94A3B8', marginTop: 1 }}>
                  {getParsedDate(latestPrescription.date).dayName}
                </Text>
              </View>

              {/* Title & Doctor Info */}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#0F172A' }}>{latestPrescription.title}</Text>
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>
                  {latestPrescription.therapist?.name || 'Therapist'}
                </Text>
                <View style={{ 
                  backgroundColor: '#F1F5F9', 
                  borderRadius: 6, 
                  paddingHorizontal: 8, 
                  paddingVertical: 3, 
                  alignSelf: 'flex-start',
                  marginTop: 6
                }}>
                  <Text style={{ fontSize: 10, fontWeight: '600', color: '#64748B' }}>
                    {latestPrescription.therapist?.role || 'Physiotherapist'}
                  </Text>
                </View>
              </View>

              {/* Status Badge */}
              <View style={{ 
                backgroundColor: latestPrescription.status === 'Active' ? '#E6F4EA' : '#F1F5F9', 
                borderRadius: 8, 
                paddingHorizontal: 8, 
                paddingVertical: 4 
              }}>
                <Text style={{ 
                  fontSize: 11, 
                  fontWeight: '700', 
                  color: latestPrescription.status === 'Active' ? '#137333' : '#64748B' 
                }}>{latestPrescription.status}</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginBottom: 14 }} />

            {/* Meta Info Row */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
              <View style={{ flex: 1, alignItems: 'center' }}>
                <MaterialCommunityIcons name="card-bulleted-outline" size={16} color="#64748B" />
                <Text style={{ fontSize: 9, color: '#94A3B8', marginTop: 4 }}>Prescription ID</Text>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                  {latestPrescription.prescriptionId}
                </Text>
              </View>
              <View style={{ width: 1, backgroundColor: '#E2E8F0' }} />
              <View style={{ flex: 1, alignItems: 'center' }}>
                <MaterialCommunityIcons name="calendar-range" size={16} color="#64748B" />
                <Text style={{ fontSize: 9, color: '#94A3B8', marginTop: 4 }}>Date</Text>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                  {new Date(latestPrescription.date).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })}
                </Text>
              </View>
              <View style={{ width: 1, backgroundColor: '#E2E8F0' }} />
              <View style={{ flex: 1, alignItems: 'center' }}>
                <MaterialCommunityIcons name="clock-outline" size={16} color="#64748B" />
                <Text style={{ fontSize: 9, color: '#94A3B8', marginTop: 4 }}>Duration</Text>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A', marginTop: 2 }}>
                  {latestPrescription.duration || 'N/A'}
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginBottom: 14 }} />

            {/* Medications / Recommendations List */}
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#64748B', marginBottom: 12 }}>
              Medications & Treatments
            </Text>

            <View style={{ gap: 12, marginBottom: 16 }}>
              {latestPrescription.medications && latestPrescription.medications.map((med, idx) => (
                <View key={med._id || idx} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  {/* Circle count */}
                  <View style={{ 
                    width: 20, 
                    height: 20, 
                    borderRadius: 10, 
                    backgroundColor: '#E6F4EA', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    marginRight: 10,
                    marginTop: 2
                  }}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#137333' }}>{idx + 1}</Text>
                  </View>

                  {/* Medication details */}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{med.name}</Text>
                    {med.instructions ? (
                      <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{med.instructions}</Text>
                    ) : null}
                  </View>

                  {/* Dosage & Frequency details */}
                  <View style={{ alignItems: 'flex-end', width: 140 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#137333' }}>
                      {med.dosage || '1 unit'}
                    </Text>
                    <Text style={{ fontSize: 10, color: '#64748B', marginTop: 2, textAlign: 'right' }}>
                      {med.frequency}
                    </Text>
                  </View>
                  
                  {med.duration ? (
                    <Text style={{ fontSize: 11, color: '#94A3B8', width: 45, textAlign: 'right', marginLeft: 6 }}>
                      {med.duration}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>

            {/* Notes Box */}
            {latestPrescription.notes ? (
              <View style={{ 
                backgroundColor: '#EFF6FF', 
                borderColor: '#DBEAFE', 
                borderWidth: 1, 
                borderRadius: 12, 
                padding: 12, 
                flexDirection: 'row', 
                gap: 8,
                marginBottom: 16
              }}>
                <MaterialCommunityIcons name="information-outline" size={18} color="#1E40AF" style={{ marginTop: 1 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E40AF' }}>Notes</Text>
                  <Text style={{ fontSize: 11, color: '#1E40AF', marginTop: 2, lineHeight: 16 }}>
                    {latestPrescription.notes}
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Recommendations Box */}
            {((latestPrescription.recommendations && latestPrescription.recommendations.length > 0) || latestPrescription.homeCare || latestPrescription.lifestyle || latestPrescription.restrictions) ? (
              <View style={{ 
                backgroundColor: '#F8FAFC', 
                borderColor: '#E2E8F0', 
                borderWidth: 1, 
                borderRadius: 14, 
                padding: 14,
                marginBottom: 16,
                gap: 12
              }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#334155', marginBottom: 4 }}>
                  Rehabilitation Recommendations
                </Text>

                {latestPrescription.recommendations && latestPrescription.recommendations.length > 0 ? (
                  latestPrescription.recommendations.map((rec, idx) => {
                    let iconName = 'check-circle-outline';
                    let iconColor = '#0d9488';
                    if (rec.type === 'Restrictions') {
                      iconName = 'alert-octagon';
                      iconColor = '#ea580c';
                    } else if (rec.type === 'Lifestyle') {
                      iconName = 'office-chair';
                      iconColor = '#0284c7';
                    } else if (rec.type === 'Diet') {
                      iconName = 'food-apple';
                      iconColor = '#10b981';
                    } else if (rec.type === 'Activity') {
                      iconName = 'run';
                      iconColor = '#6366f1';
                    } else if (rec.type === 'Home-care') {
                      iconName = 'home-analytics';
                      iconColor = '#14b8a6';
                    }
                    
                    return (
                      <View key={idx} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                        <MaterialCommunityIcons name={iconName} size={18} color={iconColor} style={{ marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: iconColor }}>{rec.type}</Text>
                          <Text style={{ fontSize: 11, color: '#475569', marginTop: 2, lineHeight: 15 }}>
                            {rec.details}
                          </Text>
                        </View>
                      </View>
                    );
                  })
                ) : (
                  <>
                    {latestPrescription.homeCare ? (
                      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                        <MaterialCommunityIcons name="home-analytics" size={18} color="#0d9488" style={{ marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: '#0d9488' }}>Home Care & Exercises</Text>
                          <Text style={{ fontSize: 11, color: '#475569', marginTop: 2, lineHeight: 15 }}>
                            {latestPrescription.homeCare}
                          </Text>
                        </View>
                      </View>
                    ) : null}

                    {latestPrescription.lifestyle ? (
                      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                        <MaterialCommunityIcons name="office-chair" size={18} color="#0284c7" style={{ marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: '#0284c7' }}>Lifestyle & Ergonomics</Text>
                          <Text style={{ fontSize: 11, color: '#475569', marginTop: 2, lineHeight: 15 }}>
                            {latestPrescription.lifestyle}
                          </Text>
                        </View>
                      </View>
                    ) : null}

                    {latestPrescription.restrictions ? (
                      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                        <MaterialCommunityIcons name="alert-octagon" size={18} color="#ea580c" style={{ marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: '#ea580c' }}>Physical Restrictions</Text>
                          <Text style={{ fontSize: 11, color: '#475569', marginTop: 2, lineHeight: 15 }}>
                            {latestPrescription.restrictions}
                          </Text>
                        </View>
                      </View>
                    ) : null}
                  </>
                )}
              </View>
            ) : null}

            {/* View Document Action */}
            {latestPrescription.documentUrl ? (
              <TouchableOpacity 
                style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  borderWidth: 1, 
                  borderColor: '#E2E8F0', 
                  borderRadius: 12, 
                  padding: 12, 
                  backgroundColor: '#F8FAFC'
                }}
                onPress={() => {
                  setViewingDocUrl(latestPrescription.documentUrl);
                  setViewingDocTitle(latestPrescription.title);
                }}
              >
                <MaterialCommunityIcons name="file-pdf-box" size={22} color="#EF4444" />
                <Text style={{ flex: 1, fontSize: 12, fontWeight: '700', color: '#0F172A', marginLeft: 8 }}>
                  View Prescription Document
                </Text>
                <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      )}

      {/* RENDER LIST OF ALL/PAST PRESCRIPTIONS */}
      <View>
        <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 12 }}>
          {activeSubTab === 'all' ? 'All Prescriptions' : 'Past Prescriptions'}
        </Text>

        {filteredList.length === 0 ? (
          <View style={{ padding: 30, alignItems: 'center' }}>
            <MaterialCommunityIcons name="pill" size={48} color="#94A3B8" />
            <Text style={{ fontSize: 14, color: '#64748B', marginTop: 10, textAlign: 'center' }}>
              No prescriptions matching criteria found.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {filteredList.map((p, pIdx) => {
              const { day, monthYear, dayName } = getParsedDate(p.date);
              
              // Define background color based on index
              const colors = ['#E0F2FE', '#F3E8FF', '#FFE4E6', '#FEF3C7', '#E6F4EA'];
              const dateBg = colors[pIdx % colors.length];
              const dateColor = '#0F172A';

              return (
                <TouchableOpacity 
                  key={p._id || pIdx} 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    backgroundColor: '#FFFFFF',
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: '#E2E8F0',
                    padding: 12,
                    shadowColor: '#0F172A',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.02,
                    shadowRadius: 3,
                    elevation: 1
                  }}
                  onPress={() => {
                    // Show a clean Alert with full description/medications
                    const medsDesc = p.medications.map((m, idx) => 
                      `${idx + 1}. ${m.name} (${m.dosage || '1 unit'}) - ${m.frequency}`
                    ).join('\n');
                    
                    let recsDesc = '';
                    if (p.recommendations && p.recommendations.length > 0) {
                      recsDesc = p.recommendations.map(r => `${r.type}: ${r.details}`).join('\n\n');
                    } else {
                      recsDesc = [
                        p.homeCare ? `Home Care:\n${p.homeCare}` : '',
                        p.lifestyle ? `Lifestyle:\n${p.lifestyle}` : '',
                        p.restrictions ? `Restrictions:\n${p.restrictions}` : ''
                      ].filter(Boolean).join('\n\n');
                    }

                    Alert.alert(
                      p.title,
                      `Therapist: ${p.therapist?.name || 'Therapist'}\n` +
                      `Date: ${new Date(p.date).toLocaleDateString()}\n` +
                      `Duration: ${p.duration || 'N/A'}\n\n` +
                      `Medications / Treatments:\n${medsDesc}\n\n` +
                      (p.notes ? `Notes:\n${p.notes}\n\n` : '') +
                      (recsDesc ? `Recommendations:\n${recsDesc}` : ''),
                      [
                        p.documentUrl ? { 
                          text: 'View Document', 
                          onPress: () => {
                            setViewingDocUrl(p.documentUrl);
                            setViewingDocTitle(p.title);
                          } 
                        } : null,
                        { text: 'Close', style: 'cancel' }
                      ].filter(Boolean)
                    );
                  }}
                >
                  {/* Left Date Block */}
                  <View style={{ 
                    width: 50, 
                    paddingVertical: 8, 
                    backgroundColor: dateBg, 
                    borderRadius: 10,
                    alignItems: 'center',
                    marginRight: 12
                  }}>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: dateColor }}>{day}</Text>
                    <Text style={{ fontSize: 9, fontWeight: '700', color: dateColor, marginTop: 1 }}>{monthYear}</Text>
                    <Text style={{ fontSize: 9, color: '#64748B', marginTop: 1 }}>{dayName}</Text>
                  </View>

                  {/* Middle Info Block */}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: '#0F172A' }}>{p.title}</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                      {p.therapist?.name || 'Therapist'} • {p.therapist?.role || 'Physiotherapist'}
                    </Text>
                    <Text style={{ fontSize: 11, color: '#94A3B8', marginTop: 4 }}>
                      {p.medications ? p.medications.length : 0} medications • Duration: {p.duration || 'N/A'}
                    </Text>
                  </View>

                  {/* Right Status Badge / Chevron */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={{ 
                      backgroundColor: p.status === 'Active' ? '#E6F4EA' : '#F1F5F9', 
                      borderRadius: 8, 
                      paddingHorizontal: 8, 
                      paddingVertical: 3 
                    }}>
                      <Text style={{ 
                        fontSize: 10, 
                        fontWeight: '700', 
                        color: p.status === 'Active' ? '#137333' : '#64748B' 
                      }}>{p.status}</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
                  </View>
                </TouchableOpacity>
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
            backgroundColor: '#E6F7F5', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <MaterialCommunityIcons name="phone" size={18} color={Colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>Need help with your medication?</Text>
            <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
              Contact the clinic for any prescription related queries.
            </Text>
          </View>
        </View>

        <TouchableOpacity 
          style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            backgroundColor: '#E6F7F5', 
            borderWidth: 1, 
            borderColor: Colors.primary, 
            borderRadius: 8, 
            paddingVertical: 6, 
            paddingHorizontal: 12,
            gap: 6
          }}
          onPress={() => Linking.openURL('tel:9199999999')}
        >
          <MaterialCommunityIcons name="phone" size={14} color={Colors.primary} />
          <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>Contact Clinic</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
