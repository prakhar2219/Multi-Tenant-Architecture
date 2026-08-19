import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  TextInput, 
  Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

// Import subcomponents
import HealthSummary from '../components/HealthSummary';
import TreatmentHistory from '../components/TreatmentHistory';
import TreatmentPlans from '../components/TreatmentPlans';
import ReportsDocuments from '../components/ReportsDocuments';
import Prescriptions from '../components/Prescriptions';
import VisitHistory from '../components/VisitHistory';

export default function RecordsScreen({
  user,
  appointments = [],
  exercises = [],
  progressLogs = [],
  activeTab,
  setActiveTab,
  recordsSubScreen,
  setRecordsSubScreen,
  treatmentTab,
  setTreatmentTab,
  docTab,
  setDocTab,
  setViewingTreatmentPlan,
  showTreatmentCallout,
  setShowTreatmentCallout,
  setViewingDocUrl,
  setViewingDocTitle,
  setSelectedExercise,
  setShowEditProfile,
  apiFetch,
  setUser,
  // Form states for upload document
  docUploadType,
  setDocUploadType,
  docUploadName,
  setDocUploadName,
  docUploadDate,
  setDocUploadDate,
  docUploadNotes,
  setDocUploadNotes,
  selectedUploadBase64,
  handleFormSelectFile,
  handleFormSubmitUpload,
  openPicker,
  prescriptions,
  setPrescriptions,
  visits,
  setVisits
}) {
  return (
    <View style={[styles.viewContainer, { marginTop: 0 }]}>
      {recordsSubScreen ? (
        <View style={{ flex: 1 }}>
          {/* Custom Header with Back Button */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity 
              onPress={() => {
                if (recordsSubScreen === 'upload_document_form') {
                  setRecordsSubScreen('reports_documents');
                } else {
                  setRecordsSubScreen(null);
                }
              }} 
              style={{ marginRight: 12, padding: 4 }}
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color="#0F172A" />
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '700', color: '#0F172A' }}>
              {recordsSubScreen === 'health_summary' && 'Health Summary'}
              {recordsSubScreen === 'treatment_history' && 'Treatment History'}
              {recordsSubScreen === 'treatment_plans' && 'Treatment Plans'}
              {recordsSubScreen === 'exercise_plans' && 'Exercise Plans'}
              {recordsSubScreen === 'reports_documents' && 'Reports & Documents'}
              {recordsSubScreen === 'upload_document_form' && 'Upload Document'}
              {recordsSubScreen === 'prescriptions' && 'Prescriptions & Recommendations'}
              {recordsSubScreen === 'visit_history' && 'Visit History'}
            </Text>
          </View>

          {/* Render Active Subscreen */}
          {recordsSubScreen === 'health_summary' && (
            <HealthSummary 
              user={user} 
              prescriptions={prescriptions}
              onEditDetails={() => {
                setRecordsSubScreen(null);
                setActiveTab('profile');
                setShowEditProfile(true);
              }}
            />
          )}

          {recordsSubScreen === 'treatment_history' && (
            <TreatmentHistory 
              progressLogs={progressLogs} 
              visits={visits}
              setActiveTab={setActiveTab}
              setRecordsSubScreen={setRecordsSubScreen}
            />
          )}

          {recordsSubScreen === 'treatment_plans' && (
            <TreatmentPlans
              user={user}
              visits={visits}
              treatmentTab={treatmentTab}
              setTreatmentTab={setTreatmentTab}
              setViewingTreatmentPlan={setViewingTreatmentPlan}
              showTreatmentCallout={showTreatmentCallout}
              setShowTreatmentCallout={setShowTreatmentCallout}
            />
          )}

          {recordsSubScreen === 'exercise_plans' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              {exercises.length === 0 ? (
                <View style={{ padding: 30, alignItems: 'center' }}>
                  <MaterialCommunityIcons name="run" size={48} color="#94A3B8" />
                  <Text style={{ fontSize: 14, color: '#64748B', marginTop: 10, textAlign: 'center' }}>No assigned exercises or plans found.</Text>
                </View>
              ) : (
                exercises.map((ex, idx) => (
                  <View key={ex._id || idx} style={[styles.apptCard, { padding: 16, marginBottom: 12 }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A' }}>{ex.title}</Text>
                      {ex.difficulty ? (
                        <View style={{ backgroundColor: ex.difficulty === 'Hard' ? '#FEE2E2' : (ex.difficulty === 'Medium' ? '#FEF3C7' : '#D1FAE5'), paddingVertical: 2, paddingHorizontal: 8, borderRadius: 12 }}>
                          <Text style={{ fontSize: 10, color: ex.difficulty === 'Hard' ? '#EF4444' : (ex.difficulty === 'Medium' ? '#D97706' : '#059669'), fontWeight: '700' }}>
                            {ex.difficulty}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={{ fontSize: 13, color: '#475569', marginBottom: 12, lineHeight: 18 }}>{ex.description}</Text>
                    <View style={{ flexDirection: 'row', gap: 16, marginBottom: 12, borderTopWidth: 1, borderColor: '#F1F5F9', paddingTop: 8 }}>
                      <Text style={{ fontSize: 12, color: '#64748B' }}>🔄 Sets: 3 • Reps: <Text style={{ fontWeight: '600', color: '#0F172A' }}>{ex.repetitions}</Text></Text>
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          )}

          {recordsSubScreen === 'reports_documents' && (
            <ReportsDocuments
              user={user}
              docTab={docTab}
              setDocTab={setDocTab}
              setRecordsSubScreen={setRecordsSubScreen}
              setViewingDocUrl={setViewingDocUrl}
              setViewingDocTitle={setViewingDocTitle}
              apiFetch={apiFetch}
              setUser={setUser}
            />
          )}

          {recordsSubScreen === 'upload_document_form' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* FIELD 1: Document Type */}
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>
                Document Type <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TouchableOpacity 
                style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  borderWidth: 1, 
                  borderColor: '#E2E8F0', 
                  borderRadius: 12, 
                  backgroundColor: '#FFFFFF',
                  overflow: 'hidden',
                  marginBottom: 6
                }}
                onPress={() => {
                  openPicker(
                    'Select Document Type',
                    ['X-Ray', 'Blood Test', 'MRI', 'Prescription', 'Insurance Card', 'Physiotherapy Assessment', 'Other'],
                    (val) => setDocUploadType(val)
                  );
                }}
              >
                <View style={{ width: 48, height: 48, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' }}>
                  <MaterialCommunityIcons name="file-document-outline" size={20} color={Colors.primary} />
                </View>
                <Text style={{ flex: 1, paddingHorizontal: 12, fontSize: 14, color: docUploadType ? '#0F172A' : '#94A3B8' }}>
                  {docUploadType || 'Select Document Type'}
                </Text>
                <MaterialCommunityIcons name="chevron-down" size={20} color="#94A3B8" style={{ marginRight: 12 }} />
              </TouchableOpacity>
              <Text style={{ fontSize: 11, color: '#64748B', marginBottom: 20 }}>Select the type that best describes your document</Text>

              {/* FIELD 2: Document Name */}
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>
                Document Name <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                borderWidth: 1, 
                borderColor: '#E2E8F0', 
                borderRadius: 12, 
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
                marginBottom: 20
              }}>
                <View style={{ width: 48, height: 48, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' }}>
                  <MaterialCommunityIcons name="file-outline" size={20} color={Colors.primary} />
                </View>
                <TextInput 
                  style={{ flex: 1, paddingHorizontal: 12, fontSize: 14, color: '#0F172A', height: 48 }}
                  value={docUploadName}
                  onChangeText={(txt) => setDocUploadName(txt.slice(0, 100))}
                  placeholder="Enter document name"
                  placeholderTextColor="#94A3B8"
                />
                <Text style={{ fontSize: 11, color: '#94A3B8', marginRight: 12 }}>
                  {docUploadName.length}/100
                </Text>
              </View>

              {/* FIELD 3: Date of Document */}
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>
                Date of Document <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                borderWidth: 1, 
                borderColor: '#E2E8F0', 
                borderRadius: 12, 
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
                marginBottom: 20
              }}>
                <View style={{ width: 48, height: 48, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderRightColor: '#E2E8F0' }}>
                  <MaterialCommunityIcons name="calendar-outline" size={20} color={Colors.primary} />
                </View>
                <TextInput 
                  style={{ flex: 1, paddingHorizontal: 12, fontSize: 14, color: '#0F172A', height: 48 }}
                  value={docUploadDate}
                  onChangeText={setDocUploadDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94A3B8"
                />
                <MaterialCommunityIcons name="calendar-blank-outline" size={20} color="#94A3B8" style={{ marginRight: 12 }} />
              </View>

              {/* FIELD 4: Upload File Container */}
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>
                Upload File <Text style={{ color: '#EF4444' }}>*</Text>
              </Text>
              <TouchableOpacity 
                style={{ 
                  borderWidth: 1.5, 
                  borderStyle: 'dashed', 
                  borderColor: Colors.primary, 
                  borderRadius: 12, 
                  backgroundColor: '#FFFFFF',
                  padding: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 20
                }}
                onPress={handleFormSelectFile}
              >
                {selectedUploadBase64 ? (
                  <>
                    <MaterialCommunityIcons name="check-circle-outline" size={40} color="#10B981" />
                    <Text style={{ fontSize: 15, fontWeight: '700', color: '#10B981', marginTop: 8 }}>File selected successfully!</Text>
                    <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>Tap to change file</Text>
                  </>
                ) : (
                  <>
                    <MaterialCommunityIcons name="cloud-upload-outline" size={40} color={Colors.primary} />
                    <Text style={{ fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 8 }}>Tap to upload</Text>
                    <Text style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>PDF, JPG, PNG (Max 10 MB)</Text>
                  </>
                )}

                <View style={{ backgroundColor: '#F0FDF4', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 }}>
                  <MaterialCommunityIcons name="shield-check" size={16} color="#16A34A" />
                  <Text style={{ fontSize: 12, fontWeight: '600', color: '#16A34A' }}>Your files are secure and encrypted</Text>
                </View>
              </TouchableOpacity>

              {/* FIELD 5: Notes */}
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 8 }}>Notes (Optional)</Text>
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'flex-start', 
                borderWidth: 1, 
                borderColor: '#E2E8F0', 
                borderRadius: 12, 
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
                marginBottom: 20,
                paddingTop: 8
              }}>
                <View style={{ width: 36, height: 36, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginLeft: 8 }}>
                  <MaterialCommunityIcons name="file-edit-outline" size={18} color={Colors.primary} />
                </View>
                <TextInput 
                  style={{ flex: 1, paddingHorizontal: 12, fontSize: 14, color: '#0F172A', minHeight: 80, textAlignVertical: 'top', paddingTop: 8 }}
                  value={docUploadNotes}
                  onChangeText={(txt) => setDocUploadNotes(txt.slice(0, 300))}
                  placeholder="Add any additional information for your therapist..."
                  placeholderTextColor="#94A3B8"
                  multiline={true}
                  numberOfLines={3}
                />
                <Text style={{ fontSize: 11, color: '#94A3B8', alignSelf: 'flex-end', marginRight: 12, marginBottom: 8 }}>
                  {docUploadNotes.length}/300
                </Text>
              </View>

              {/* FIELD 6: Tips Box */}
              <View style={{ 
                backgroundColor: '#EFF6FF', 
                borderColor: '#DBEAFE', 
                borderWidth: 1, 
                borderRadius: 12, 
                padding: 16, 
                flexDirection: 'row', 
                gap: 12,
                marginBottom: 24
              }}>
                <MaterialCommunityIcons name="information" size={20} color="#1E40AF" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#1E40AF' }}>Tips for better care</Text>
                  <Text style={{ fontSize: 12, color: '#1E40AF', marginTop: 4, lineHeight: 18 }}>
                    Clear and complete documents help your therapist understand your condition better.
                  </Text>
                </View>
              </View>

              {/* FIELD 7: Submit Button */}
              <TouchableOpacity 
                style={{ 
                  backgroundColor: Colors.primary, 
                  borderRadius: 12, 
                  paddingVertical: 14, 
                  alignItems: 'center', 
                  flexDirection: 'row', 
                  justifyContent: 'center', 
                  gap: 8,
                  marginBottom: 10
                }}
                onPress={handleFormSubmitUpload}
              >
                <MaterialCommunityIcons name="upload" size={18} color={Colors.white} />
                <Text style={{ color: Colors.white, fontWeight: '700', fontSize: 15 }}>Upload Document</Text>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, marginBottom: 30 }}>
                <MaterialCommunityIcons name="lock-outline" size={14} color="#94A3B8" />
                <Text style={{ fontSize: 12, color: '#94A3B8' }}>Your document will be added to your medical records</Text>
              </View>
            </ScrollView>
          )}

          {recordsSubScreen === 'prescriptions' && (
            <Prescriptions 
              user={user} 
              prescriptions={prescriptions}
              setViewingDocUrl={setViewingDocUrl}
              setViewingDocTitle={setViewingDocTitle}
            />
          )}

          {recordsSubScreen === 'visit_history' && (
            <VisitHistory 
              user={user}
              appointments={appointments}
              visits={visits}
              setActiveTab={setActiveTab}
              setRecordsSubScreen={setRecordsSubScreen}
              setViewingDocUrl={setViewingDocUrl}
              setViewingDocTitle={setViewingDocTitle}
            />
          )}
        </View>
      ) : (
        /* MAIN MENU: RECORDS TAB LISTING */
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, color: '#64748B', marginBottom: 24 }}>Your complete health records</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Category 1: Health Summary */}
            <TouchableOpacity 
              style={styles.recordsMenuCard}
              onPress={() => setRecordsSubScreen('health_summary')}
            >
              <View style={[styles.recordsIconContainer, { backgroundColor: '#E6F7F5' }]}>
                <MaterialCommunityIcons name="heart-pulse" size={24} color={Colors.primary} />
              </View>
              <View style={styles.recordsContent}>
                <Text style={styles.recordsTitle}>Health Summary</Text>
                <Text style={styles.recordsSubtitle}>View your health overview, medical conditions, allergies and more.</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" style={styles.recordsChevron} />
            </TouchableOpacity>

            {/* Category 2: Treatment History */}
            <TouchableOpacity 
              style={styles.recordsMenuCard}
              onPress={() => setRecordsSubScreen('treatment_history')}
            >
              <View style={[styles.recordsIconContainer, { backgroundColor: '#E0F2FE' }]}>
                <MaterialCommunityIcons name="clipboard-text-outline" size={24} color="#2563EB" />
              </View>
              <View style={styles.recordsContent}>
                <Text style={styles.recordsTitle}>Treatment History</Text>
                <Text style={styles.recordsSubtitle}>See your past treatments, session notes and progress.</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" style={styles.recordsChevron} />
            </TouchableOpacity>

            {/* Category 3: Treatment Plans */}
            <TouchableOpacity 
              style={styles.recordsMenuCard}
              onPress={() => setRecordsSubScreen('treatment_plans')}
            >
              <View style={[styles.recordsIconContainer, { backgroundColor: '#E6F4EA' }]}>
                <MaterialCommunityIcons name="clipboard-pulse-outline" size={24} color="#137333" />
              </View>
              <View style={styles.recordsContent}>
                <Text style={styles.recordsTitle}>Treatment Plans</Text>
                <Text style={styles.recordsSubtitle}>View your active rehabilitation and therapy programs.</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" style={styles.recordsChevron} />
            </TouchableOpacity>

            {/* Category 4: Exercise Plans */}
            <TouchableOpacity 
              style={styles.recordsMenuCard}
              onPress={() => {
                setActiveTab('exercises');
                setSelectedExercise(null);
              }}
            >
              <View style={[styles.recordsIconContainer, { backgroundColor: '#F3E8FF' }]}>
                <MaterialCommunityIcons name="run" size={24} color="#9333EA" />
              </View>
              <View style={styles.recordsContent}>
                <Text style={styles.recordsTitle}>Exercise Plans</Text>
                <Text style={styles.recordsSubtitle}>View your current and past exercise plans assigned by your therapist.</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" style={styles.recordsChevron} />
            </TouchableOpacity>

            {/* Category 5: Reports & Documents */}
            <TouchableOpacity 
              style={styles.recordsMenuCard}
              onPress={() => setRecordsSubScreen('reports_documents')}
            >
              <View style={[styles.recordsIconContainer, { backgroundColor: '#FFEFD5' }]}>
                <MaterialCommunityIcons name="file-document-outline" size={24} color="#D97706" />
              </View>
              <View style={styles.recordsContent}>
                <Text style={styles.recordsTitle}>Reports & Documents</Text>
                <Text style={styles.recordsSubtitle}>Access your medical reports and documents in one place.</Text>
              </View>
              <TouchableOpacity 
                style={styles.recordsUploadBtn}
                onPress={() => setRecordsSubScreen('upload_document_form')}
              >
                <MaterialCommunityIcons name="cloud-upload" size={16} color={Colors.primary} />
                <Text style={styles.recordsUploadText}>Upload</Text>
              </TouchableOpacity>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" style={styles.recordsChevron} />
            </TouchableOpacity>

            {/* Category 6: Prescriptions */}
            <TouchableOpacity 
              style={styles.recordsMenuCard}
              onPress={() => setRecordsSubScreen('prescriptions')}
            >
              <View style={[styles.recordsIconContainer, { backgroundColor: '#FFE4E6' }]}>
                <MaterialCommunityIcons name="pill" size={24} color="#E11D48" />
              </View>
              <View style={styles.recordsContent}>
                <Text style={styles.recordsTitle}>Prescriptions & Recommendations</Text>
                <Text style={styles.recordsSubtitle}>View medication prescriptions and treatment recommendations from your therapist.</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" style={styles.recordsChevron} />
            </TouchableOpacity>

            {/* Category 7: Visit History */}
            <TouchableOpacity 
              style={styles.recordsMenuCard}
              onPress={() => setRecordsSubScreen('visit_history')}
            >
              <View style={[styles.recordsIconContainer, { backgroundColor: '#FEF9C3' }]}>
                <MaterialCommunityIcons name="calendar-range" size={24} color="#CA8A04" />
              </View>
              <View style={styles.recordsContent}>
                <Text style={styles.recordsTitle}>Visit History</Text>
                <Text style={styles.recordsSubtitle}>See your complete visit history and appointment summaries.</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" style={styles.recordsChevron} />
            </TouchableOpacity>

            {/* Security Card Footer */}
            <View style={styles.secureCard}>
              <View style={styles.secureIconWrapper}>
                <MaterialCommunityIcons name="shield-check" size={20} color={Colors.primary} />
              </View>
              <View style={styles.secureInfo}>
                <Text style={styles.secureTitle}>Your data is secure</Text>
                <Text style={styles.secureText}>We protect your health information with industry-standard security.</Text>
              </View>
              <MaterialCommunityIcons name="lock" size={20} color={Colors.primary} />
            </View>

          </ScrollView>
        </View>
      )}
    </View>
  );
}
