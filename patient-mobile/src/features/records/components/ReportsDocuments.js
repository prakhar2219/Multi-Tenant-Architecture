import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Alert, 
  Linking 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';
import { API_URL } from '../../../services/api';

const getAbsoluteDocUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('data:')) return url;
  
  let cleanUrl = url;
  try {
    const apiHost = API_URL.replace('/api/v1', ''); // e.g. 'http://10.45.84.128:5000'
    if (cleanUrl.includes('localhost:5000')) {
      cleanUrl = cleanUrl.replace('http://localhost:5000', apiHost).replace('https://localhost:5000', apiHost);
    } else if (cleanUrl.includes('127.0.0.1:5000')) {
      cleanUrl = cleanUrl.replace('http://127.0.0.1:5000', apiHost).replace('https://127.0.0.1:5000', apiHost);
    } else if (cleanUrl.startsWith('/uploads') || cleanUrl.startsWith('uploads/')) {
      const slash = cleanUrl.startsWith('/') ? '' : '/';
      cleanUrl = `${apiHost}${slash}${cleanUrl}`;
    }
  } catch (e) {
    console.error('Error resolving document URL:', e);
  }
  return cleanUrl;
};

export default function ReportsDocuments({
  user,
  docTab,
  setDocTab,
  setRecordsSubScreen,
  setViewingDocUrl,
  setViewingDocTitle,
  apiFetch,
  setUser
}) {
  const clinicDocs = (user.medicalDocuments || []).filter(d => !d.url.startsWith('data:'));
  const youDocs = (user.medicalDocuments || []).filter(d => d.url.startsWith('data:'));
  const activeDocs = docTab === 'clinic' ? clinicDocs : youDocs;

  return (
    <View style={{ flex: 1 }}>
      {/* Top Tabs & Upload Document Button */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        {/* Tab buttons */}
        <View style={{ flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 8, padding: 4, flex: 1, marginRight: 12 }}>
          <TouchableOpacity 
            style={{ 
              flex: 1, 
              paddingVertical: 8, 
              alignItems: 'center', 
              backgroundColor: docTab === 'clinic' ? '#FFFFFF' : 'transparent',
              borderRadius: 6,
              shadowColor: docTab === 'clinic' ? '#000' : 'transparent',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: docTab === 'clinic' ? 0.1 : 0,
              shadowRadius: 1,
              elevation: docTab === 'clinic' ? 2 : 0,
            }}
            onPress={() => setDocTab('clinic')}
          >
            <Text style={{ 
              fontSize: 11, 
              fontWeight: '700', 
              color: docTab === 'clinic' ? Colors.primary : '#64748B' 
            }}>Uploaded by Clinic</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={{ 
              flex: 1, 
              paddingVertical: 8, 
              alignItems: 'center', 
              backgroundColor: docTab === 'you' ? '#FFFFFF' : 'transparent',
              borderRadius: 6,
              shadowColor: docTab === 'you' ? '#000' : 'transparent',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: docTab === 'you' ? 0.1 : 0,
              shadowRadius: 1,
              elevation: docTab === 'you' ? 2 : 0,
            }}
            onPress={() => setDocTab('you')}
          >
            <Text style={{ 
              fontSize: 11, 
              fontWeight: '700', 
              color: docTab === 'you' ? Colors.primary : '#64748B' 
            }}>Uploaded by You</Text>
          </TouchableOpacity>
        </View>

        {/* Upload Document Button */}
        <TouchableOpacity 
          style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            borderColor: Colors.primary, 
            borderWidth: 1, 
            borderRadius: 8, 
            paddingVertical: 8, 
            paddingHorizontal: 12,
            backgroundColor: '#FFFFFF',
          }}
          onPress={() => setRecordsSubScreen('upload_document_form')}
        >
          <MaterialCommunityIcons name="upload" size={16} color={Colors.primary} />
          <Text style={{ color: Colors.primary, fontSize: 12, fontWeight: '700', marginLeft: 6 }}>Upload Document</Text>
        </TouchableOpacity>
      </View>

      {/* Section Title */}
      <Text style={{ fontSize: 14, fontWeight: '700', color: '#64748B', marginBottom: 12 }}>
        {docTab === 'clinic' ? `Uploaded by Clinic (${clinicDocs.length})` : `Uploaded by You (${youDocs.length})`}
      </Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {activeDocs.length === 0 ? (
          <View style={{ padding: 30, alignItems: 'center' }}>
            <MaterialCommunityIcons name="file-document-outline" size={48} color="#94A3B8" />
            <Text style={{ fontSize: 14, color: '#64748B', marginTop: 10, textAlign: 'center' }}>
              {docTab === 'clinic' ? 'No reports uploaded by the clinic yet.' : 'No reports uploaded by you yet.'}
            </Text>
          </View>
        ) : (
          <View style={{ marginBottom: 16 }}>
            {activeDocs.map((doc, idx) => {
              let iconName = 'file-document-outline';
              let iconBg = '#E6F7F5';
              let iconColor = Colors.primary;
              
              const titleLower = doc.title.toLowerCase();
              if (titleLower.includes('x-ray') || titleLower.includes('xray') || titleLower.includes('spine')) {
                iconName = 'bone';
                iconBg = '#E6F4EA';
                iconColor = '#137333';
              } else if (titleLower.includes('blood') || titleLower.includes('cbc')) {
                iconName = 'test-tube';
                iconBg = '#F3E8FF';
                iconColor = '#9333EA';
              } else if (titleLower.includes('mri') || titleLower.includes('scan') || titleLower.includes('brain')) {
                iconName = 'head-flash-outline';
                iconBg = '#E0F2FE';
                iconColor = '#2563EB';
              } else if (titleLower.includes('vitamin') || titleLower.includes('test')) {
                iconName = 'flask-outline';
                iconBg = '#FEF3C7';
                iconColor = '#D97706';
              } else if (titleLower.includes('insurance')) {
                iconName = 'shield-check-outline';
                iconBg = '#D1FAE5';
                iconColor = '#059669';
              } else if (titleLower.includes('assessment') || titleLower.includes('physio')) {
                iconName = 'file-document-outline';
                iconBg = '#FFE4E6';
                iconColor = '#E11D48';
              }

              let dateStr = '12 Aug 2025';
              if (doc.date) {
                dateStr = new Date(doc.date).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
              }

              return (
                <View key={idx} style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  backgroundColor: '#FFFFFF',
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: '#E2E8F0',
                  padding: 16,
                  marginBottom: 12,
                  shadowColor: '#0F172A',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.02,
                  shadowRadius: 3,
                  elevation: 1
                }}>
                  {/* Left icon wrapper */}
                  <View style={{ 
                    width: 40, 
                    height: 40, 
                    borderRadius: 8, 
                    backgroundColor: iconBg, 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    marginRight: 12
                  }}>
                    <MaterialCommunityIcons name={iconName} size={20} color={iconColor} />
                  </View>

                  {/* Title & subtitle details */}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A' }}>{doc.title}</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                      {dateStr} • {docTab === 'clinic' ? 'Uploaded by Clinic' : 'Uploaded by You'}
                    </Text>
                  </View>

                  {/* Right side action icons */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    {/* View Document Button */}
                    <TouchableOpacity 
                      style={{ padding: 6 }}
                      onPress={() => {
                        const resolvedUrl = getAbsoluteDocUrl(doc.url);
                        setViewingDocUrl(resolvedUrl);
                        setViewingDocTitle(doc.title);
                      }}
                    >
                      <MaterialCommunityIcons name="eye-outline" size={22} color={Colors.primary} />
                    </TouchableOpacity>

                    {/* Delete Document Button */}
                    <TouchableOpacity 
                      style={{ padding: 6 }}
                      onPress={() => {
                        Alert.alert(
                          'Delete Document',
                          `Are you sure you want to delete "${doc.title}"?`,
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Delete',
                              style: 'destructive',
                              onPress: async () => {
                                try {
                                  const updatedDocs = user.medicalDocuments.filter((_, dIdx) => dIdx !== idx);
                                  const res = await apiFetch(`/patients/${user.id}`, {
                                    method: 'PUT',
                                    body: JSON.stringify({ medicalDocuments: updatedDocs })
                                  });
                                  setUser(prev => ({ ...prev, medicalDocuments: res.data.medicalDocuments }));
                                  Alert.alert('Success', 'Document deleted successfully.');
                                } catch (err) {
                                  Alert.alert('Error', err.message);
                                }
                              }
                            }
                          ]
                        );
                      }}
                    >
                      <MaterialCommunityIcons name="trash-can-outline" size={22} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Security Card Footer */}
        <View style={styles.secureCard}>
          <View style={styles.secureIconWrapper}>
            <MaterialCommunityIcons name="shield-check" size={20} color={Colors.primary} />
          </View>
          <View style={styles.secureInfo}>
            <Text style={styles.secureTitle}>Your health information is secure</Text>
            <Text style={styles.secureText}>All your documents are encrypted and stored securely.</Text>
          </View>
          <MaterialCommunityIcons name="lock" size={20} color={Colors.primary} />
        </View>
      </ScrollView>
    </View>
  );
}
