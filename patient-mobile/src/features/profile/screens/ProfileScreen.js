import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  Switch, 
  Alert, 
  Linking,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  TextInput,
  Keyboard,
  Modal
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';
import { getAvatarStyles, getAge } from '../../../utils/helpers';
import EditProfile from '../components/EditProfile';

const daysList = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));
const monthsList = [
  { val: '01', name: 'Jan' },
  { val: '02', name: 'Feb' },
  { val: '03', name: 'Mar' },
  { val: '04', name: 'Apr' },
  { val: '05', name: 'May' },
  { val: '06', name: 'Jun' },
  { val: '07', name: 'Jul' },
  { val: '08', name: 'Aug' },
  { val: '09', name: 'Sep' },
  { val: '10', name: 'Oct' },
  { val: '11', name: 'Nov' },
  { val: '12', name: 'Dec' },
];
const currentYearVal = new Date().getFullYear();
const yearsList = Array.from({ length: 100 }, (_, i) => (currentYearVal - i).toString());

export default function ProfileScreen({
  user,
  appointments = [],
  showEditProfile,
  setShowEditProfile,
  showEmergencyContact,
  setShowEmergencyContact,
  showNotificationPreferences,
  setShowNotificationPreferences,
  showInvoicesList,
  setShowInvoicesList,
  selectedInvoice,
  setSelectedInvoice,
  showHelpSupport,
  setShowHelpSupport,
  editName,
  setEditName,
  editDob,
  setEditDob,
  editGender,
  setEditGender,
  editPhone,
  setEditPhone,
  editLocation,
  setEditLocation,
  editAddress,
  setEditAddress,
  editCity,
  setEditCity,
  editStateVal,
  setEditStateVal,
  editPinCode,
  setEditPinCode,
  editCountry,
  setEditCountry,
  editBloodGroup,
  setEditBloodGroup,
  editAllergies,
  setEditAllergies,
  editMedicalConditions,
  setEditMedicalConditions,
  editHeight,
  setEditHeight,
  editWeight,
  setEditWeight,
  editPastSurgeries,
  setEditPastSurgeries,
  editSmoking,
  setEditSmoking,
  editAlcohol,
  setEditAlcohol,
  handleStatePress,
  handleCountryPress,
  handleBloodGroupPress,
  handleSaveProfile,
  handleLogout,
  handleCopyPatientId,
  handleDownloadInvoice,
  handlePayOnlineMobile,
  setShowImagePickerOptions,
  showAddEditContactModal,
  setShowAddEditContactModal,
  editEmergencyName,
  setEditEmergencyName,
  editEmergencyPhone,
  setEditEmergencyPhone,
  editEmergencyRel,
  setEditEmergencyRel,
  editEmergencyEmail,
  setEditEmergencyEmail,
  editEmergencyAddress,
  setEditEmergencyAddress,
  editEmergencyIsPrimary,
  setEditEmergencyIsPrimary,
  selectedEmergencyContactIndex,
  setSelectedEmergencyContactIndex,
  handleSaveEmergencyContact,
  showContactActionSheet,
  setShowContactActionSheet,
  actionContactIndex,
  setActionContactIndex,
  handleSetPrimaryEmergencyContact,
  handleDeleteEmergencyContact,
  openPicker,
  // Notification states
  prefApptReminders,
  setPrefApptReminders,
  prefMedicalUpdates,
  setPrefMedicalUpdates,
  prefInvoices,
  setPrefInvoices,
  prefReminders,
  setPrefReminders,
  prefPromotions,
  setPrefPromotions,
  prefSystemUpdates,
  setPrefSystemUpdates,
  prefSMS,
  setPrefSMS,
  prefEmail,
  setPrefEmail,
  prefPush,
  setPrefPush,
  togglePreference
}) {
  // Date Picker States for Profile Edit
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [tempDay, setTempDay] = useState('15');
  const [tempMonth, setTempMonth] = useState('08');
  const [tempYear, setTempYear] = useState('1990');

  // Local accordion FAQ states
  const [faq1Expanded, setFaq1Expanded] = useState(false);
  const [faq2Expanded, setFaq2Expanded] = useState(false);
  const [faq3Expanded, setFaq3Expanded] = useState(false);
  const [faq4Expanded, setFaq4Expanded] = useState(false);

  const parseDobToTemp = (dobStr) => {
    if (dobStr) {
      const clean = dobStr.trim();
      const partsSlash = clean.split('/').map(p => p.trim());
      if (partsSlash.length === 3) {
        setTempDay(partsSlash[0].padStart(2, '0'));
        setTempMonth(partsSlash[1].padStart(2, '0'));
        setTempYear(partsSlash[2]);
        return;
      }
      const parsedDate = new Date(clean);
      if (parsedDate && !isNaN(parsedDate.getTime())) {
        setTempDay(parsedDate.getDate().toString().padStart(2, '0'));
        setTempMonth((parsedDate.getMonth() + 1).toString().padStart(2, '0'));
        setTempYear(parsedDate.getFullYear().toString());
        return;
      }
    }
    setTempDay('15');
    setTempMonth('08');
    setTempYear('1990');
  };

  return (
    <View style={[styles.viewContainer, { marginTop: 0 }]}>
      {showEditProfile ? (
        <EditProfile
          user={user}
          editName={editName}
          setEditName={setEditName}
          editDob={editDob}
          setEditDob={setEditDob}
          editGender={editGender}
          setEditGender={setEditGender}
          editPhone={editPhone}
          setEditPhone={setEditPhone}
          editAddress={editAddress}
          setEditAddress={setEditAddress}
          editCity={editCity}
          setEditCity={setEditCity}
          editStateVal={editStateVal}
          editPinCode={editPinCode}
          setEditPinCode={setEditPinCode}
          editCountry={editCountry}
          editBloodGroup={editBloodGroup}
          editAllergies={editAllergies}
          setEditAllergies={setEditAllergies}
          editMedicalConditions={editMedicalConditions}
          setEditMedicalConditions={setEditMedicalConditions}
          editHeight={editHeight}
          setEditHeight={setEditHeight}
          editWeight={editWeight}
          setEditWeight={setEditWeight}
          editPastSurgeries={editPastSurgeries}
          setEditPastSurgeries={setEditPastSurgeries}
          editSmoking={editSmoking}
          setEditSmoking={setEditSmoking}
          editAlcohol={editAlcohol}
          setEditAlcohol={setEditAlcohol}
          handleStatePress={handleStatePress}
          handleCountryPress={handleCountryPress}
          handleBloodGroupPress={handleBloodGroupPress}
          handleSaveProfile={handleSaveProfile}
          onCancel={() => setShowEditProfile(false)}
          onCameraPress={() => setShowImagePickerOptions(true)}
          onDobPress={() => setDatePickerVisible(true)}
        />
      ) : showEmergencyContact ? (
        // SCREEN: EMERGENCY CONTACT
        <View style={{ flex: 1, paddingBottom: 20 }}>
          <View style={{ position: 'relative', minHeight: 65, justifyContent: 'center' }}>
            <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
              <MaterialCommunityIcons name="leaf" size={60} color={Colors.primary} />
              <MaterialCommunityIcons name="leaf" size={40} color={Colors.primary} style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => setShowEmergencyContact(false)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
              </TouchableOpacity>
              <View>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Emergency Contact</Text>
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Manage your emergency contacts</Text>
              </View>
            </View>
          </View>

          {/* Banner: Why add */}
          <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderHorizontalWidth: 1, borderVerticalWidth: 1, borderColor: '#F1F5F9', flexDirection: 'row', alignItems: 'center', marginBottom: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
              <MaterialCommunityIcons name="shield-check-outline" size={24} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#083b66' }}>Why add emergency contacts?</Text>
              <Text style={{ fontSize: 11, color: '#64748B', marginTop: 4, lineHeight: 15 }}>In case of an emergency, we can reach out to your trusted contacts.</Text>
            </View>
          </View>

          {/* Title & Add Button */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#083b66' }}>My Emergency Contacts</Text>
            <TouchableOpacity 
              onPress={() => {
                setSelectedEmergencyContactIndex(null);
                setEditEmergencyName('');
                setEditEmergencyPhone('');
                setEditEmergencyRel('Spouse');
                setEditEmergencyEmail('');
                setEditEmergencyAddress('');
                setEditEmergencyIsPrimary(false);
                setShowAddEditContactModal(true);
              }} 
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <MaterialCommunityIcons name="plus-circle-outline" size={18} color={Colors.primary} />
              <Text style={{ fontSize: 14, fontWeight: '600', color: Colors.primary }}>Add New</Text>
            </TouchableOpacity>
          </View>

          {/* Contact List */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {(!user.emergencyContacts || user.emergencyContacts.length === 0) ? (
              <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#F1F5F9' }}>
                <MaterialCommunityIcons name="account-multiple-outline" size={48} color="#94A3B8" style={{ marginBottom: 12 }} />
                <Text style={{ fontSize: 14, color: '#64748B', fontWeight: '600' }}>No emergency contacts added yet.</Text>
              </View>
            ) : (
              user.emergencyContacts.map((contact, idx) => {
                const avatarColors = getAvatarStyles(idx);
                return (
                  <View key={idx} style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 12, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 3, elevation: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                      <View style={{ flexDirection: 'row', flex: 1, marginRight: 12 }}>
                        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: avatarColors.bg, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                          <MaterialCommunityIcons name="account-outline" size={22} color={avatarColors.text} />
                        </View>
                        <View style={{ flex: 1, justifyContent: 'center' }}>
                          <Text style={{ fontSize: 15, fontWeight: '700', color: '#083b66' }} numberOfLines={1}>
                            {contact.name}
                          </Text>
                          {contact.isPrimary && (
                            <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E6F7F5', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 4 }}>
                              <MaterialCommunityIcons name="shield-check" size={10} color={Colors.primary} style={{ marginRight: 4 }} />
                              <Text style={{ fontSize: 9, fontWeight: '700', color: Colors.primary }}>Primary Contact</Text>
                            </View>
                          )}
                        </View>
                      </View>

                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity 
                          onPress={() => {
                            setSelectedEmergencyContactIndex(idx);
                            setEditEmergencyName(contact.name);
                            setEditEmergencyPhone(contact.phone);
                            setEditEmergencyRel(contact.relationship);
                            setEditEmergencyEmail(contact.email || '');
                            setEditEmergencyAddress(contact.address || '');
                            setEditEmergencyIsPrimary(contact.isPrimary || false);
                            setShowAddEditContactModal(true);
                          }}
                          style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#FFFFFF' }}
                        >
                          <MaterialCommunityIcons name="pencil-outline" size={14} color={Colors.primary} />
                          <Text style={{ fontSize: 12, fontWeight: '600', color: Colors.primary, marginLeft: 4 }}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                          onPress={() => {
                            setActionContactIndex(idx);
                            setShowContactActionSheet(true);
                          }}
                          style={{ padding: 4 }}
                        >
                          <MaterialCommunityIcons name="dots-vertical" size={20} color="#64748B" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={{ gap: 8, borderTopWidth: 1, borderTopColor: '#F8FAFC', paddingTop: 12 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MaterialCommunityIcons name="phone-outline" size={15} color={Colors.primary} style={{ width: 20 }} />
                        <Text style={{ fontSize: 12, color: '#475569', marginLeft: 6 }}>{contact.phone}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <MaterialCommunityIcons name="account-multiple-outline" size={15} color={Colors.primary} style={{ width: 20 }} />
                        <Text style={{ fontSize: 12, color: '#475569', marginLeft: 6 }}>{contact.relationship}</Text>
                      </View>
                      {contact.email ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <MaterialCommunityIcons name="email-outline" size={15} color={Colors.primary} style={{ width: 20 }} />
                          <Text style={{ fontSize: 12, color: '#475569', marginLeft: 6 }} numberOfLines={1}>{contact.email}</Text>
                        </View>
                      ) : null}
                      {contact.address ? (
                        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                          <MaterialCommunityIcons name="map-marker-outline" size={15} color={Colors.primary} style={{ width: 20, marginTop: 1 }} />
                          <Text style={{ fontSize: 12, color: '#475569', marginLeft: 6, flex: 1, lineHeight: 16 }}>{contact.address}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      ) : showNotificationPreferences ? (
        // SCREEN: NOTIFICATION PREFERENCES
        <View style={{ flex: 1, paddingBottom: 20 }}>
          <View style={{ position: 'relative', minHeight: 65, justifyContent: 'center' }}>
            <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
              <MaterialCommunityIcons name="leaf" size={60} color={Colors.primary} />
              <MaterialCommunityIcons name="leaf" size={40} color={Colors.primary} style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => setShowNotificationPreferences(false)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
              </TouchableOpacity>
              <View>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Notification Preferences</Text>
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Manage what notifications you receive</Text>
              </View>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderHorizontalWidth: 1, borderVerticalWidth: 1, borderColor: '#F1F5F9', flexDirection: 'row', alignItems: 'center', marginBottom: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                <MaterialCommunityIcons name="bell-outline" size={24} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#083b66' }}>Stay in the loop</Text>
                <Text style={{ fontSize: 11, color: '#64748B', marginTop: 4 }}>Choose the notifications that matter to you.</Text>
              </View>
            </View>

            <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66', marginBottom: 12, marginLeft: 4 }}>Notification Categories</Text>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="calendar-plus" size={20} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Appointments</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Reminders, updates and changes to your appointments.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefApptReminders} 
                  onValueChange={() => togglePreference('apptReminders', prefApptReminders)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefApptReminders ? Colors.primary : '#94A3B8'}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="card-text-outline" size={20} color="#A855F7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Payments & Invoices</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Payment confirmations, invoice generation and due reminders.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefInvoices} 
                  onValueChange={() => togglePreference('invoices', prefInvoices)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefInvoices ? Colors.primary : '#94A3B8'}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="bell-ring-outline" size={20} color="#D97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Reminders</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Exercise reminders, medication reminders and follow-ups.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefReminders} 
                  onValueChange={() => togglePreference('reminders', prefReminders)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefReminders ? Colors.primary : '#94A3B8'}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="file-document-outline" size={20} color="#0284C7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Medical Records</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Updates related to your medical reports, prescriptions and documents.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefMedicalUpdates} 
                  onValueChange={() => togglePreference('medicalUpdates', prefMedicalUpdates)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefMedicalUpdates ? Colors.primary : '#94A3B8'}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="bullhorn-outline" size={20} color="#A855F7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Promotions & Offers</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Health tips, new services and exclusive offers.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefPromotions} 
                  onValueChange={() => togglePreference('promotions', prefPromotions)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefPromotions ? Colors.primary : '#94A3B8'}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="cog-outline" size={20} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>System & Updates</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Important announcements and app updates.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefSystemUpdates} 
                  onValueChange={() => togglePreference('systemUpdates', prefSystemUpdates)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefSystemUpdates ? Colors.primary : '#94A3B8'}
                />
              </View>
            </View>

            <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66', marginBottom: 12, marginLeft: 4 }}>Notification Channels</Text>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 4, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 }}>
              <TouchableOpacity 
                onPress={() => togglePreference('pushAlerts', prefPush)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="cellphone" size={20} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Push Notifications</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>Receive notifications on your device.</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: prefPush ? Colors.primary : '#64748B', marginRight: 6 }}>
                    {prefPush ? 'On' : 'Off'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color="#94A3B8" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => togglePreference('emailAlerts', prefEmail)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="email-outline" size={20} color="#A855F7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Email Notifications</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>Receive notifications on your email.</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: prefEmail ? Colors.primary : '#64748B', marginRight: 6 }}>
                    {prefEmail ? 'On' : 'Off'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color="#94A3B8" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity 
                onPress={() => togglePreference('smsAlerts', prefSMS)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="message-text-outline" size={20} color="#D97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>SMS Notifications</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>Receive important alerts via SMS.</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: prefSMS ? Colors.primary : '#64748B', marginRight: 6 }}>
                    {prefSMS ? 'On' : 'Off'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color="#94A3B8" />
                </View>
              </TouchableOpacity>
            </View>

            <View style={{ backgroundColor: '#E6F7F5', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 20 }}>
              <MaterialCommunityIcons name="shield-check" size={22} color={Colors.primary} style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#083b66' }}>We respect your privacy</Text>
                <Text style={{ fontSize: 10, color: '#083b66', marginTop: 2, opacity: 0.8, lineHeight: 14 }}>
                  You can change your preferences anytime. We'll only send you notifications you choose to receive.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      ) : showNotificationPreferences ? (
        // SCREEN: NOTIFICATION PREFERENCES
        <View style={{ flex: 1, paddingBottom: 20 }}>
          {/* Header Title & Subtitle */}
          <View style={{ position: 'relative', minHeight: 65, justifyContent: 'center' }}>
            <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
              <MaterialCommunityIcons name="leaf" size={60} color={Colors.primary} />
              <MaterialCommunityIcons name="leaf" size={40} color={Colors.primary} style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => setShowNotificationPreferences(false)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
              </TouchableOpacity>
              <View>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Notification Preferences</Text>
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Manage what notifications you receive</Text>
              </View>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Banner 1: Stay in the loop */}
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderHorizontalWidth: 1, borderVerticalWidth: 1, borderColor: '#F1F5F9', flexDirection: 'row', alignItems: 'center', marginBottom: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                <MaterialCommunityIcons name="bell-outline" size={24} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#083b66' }}>Stay in the loop</Text>
                <Text style={{ fontSize: 11, color: '#64748B', marginTop: 4 }}>Choose the notifications that matter to you.</Text>
              </View>
            </View>

            {/* Section 1: Notification Categories */}
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66', marginBottom: 12, marginLeft: 4 }}>Notification Categories</Text>
            
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 }}>
              
              {/* Row 1: Appointments */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="calendar-plus" size={20} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Appointments</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Reminders, updates and changes to your appointments.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefApptReminders} 
                  onValueChange={() => togglePreference('apptReminders', prefApptReminders)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefApptReminders ? Colors.primary : '#94A3B8'}
                />
              </View>

              {/* Row 2: Payments & Invoices */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="card-text-outline" size={20} color="#A855F7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Payments & Invoices</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Payment confirmations, invoice generation and due reminders.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefInvoices} 
                  onValueChange={() => togglePreference('invoices', prefInvoices)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefInvoices ? Colors.primary : '#94A3B8'}
                />
              </View>

              {/* Row 3: Reminders */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="bell-ring-outline" size={20} color="#D97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Reminders</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Exercise reminders, medication reminders and follow-ups.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefReminders} 
                  onValueChange={() => togglePreference('reminders', prefReminders)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefReminders ? Colors.primary : '#94A3B8'}
                />
              </View>

              {/* Row 4: Medical Records */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="file-document-outline" size={20} color="#0284C7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Medical Records</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Updates related to your medical reports, prescriptions and documents.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefMedicalUpdates} 
                  onValueChange={() => togglePreference('medicalUpdates', prefMedicalUpdates)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefMedicalUpdates ? Colors.primary : '#94A3B8'}
                />
              </View>

              {/* Row 5: Promotions & Offers */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="bullhorn-outline" size={20} color="#A855F7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Promotions & Offers</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Health tips, new services and exclusive offers.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefPromotions} 
                  onValueChange={() => togglePreference('promotions', prefPromotions)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefPromotions ? Colors.primary : '#94A3B8'}
                />
              </View>

              {/* Row 6: System & Updates */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="cog-outline" size={20} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>System & Updates</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3, lineHeight: 15 }}>Important announcements and app updates.</Text>
                  </View>
                </View>
                <Switch 
                  value={prefSystemUpdates} 
                  onValueChange={() => togglePreference('systemUpdates', prefSystemUpdates)} 
                  trackColor={{ false: '#CBD5E1', true: '#E6F7F5' }}
                  thumbColor={prefSystemUpdates ? Colors.primary : '#94A3B8'}
                />
              </View>
            </View>

            {/* Section 2: Notification Channels */}
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66', marginBottom: 12, marginLeft: 4 }}>Notification Channels</Text>
            
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 4, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 3, elevation: 1 }}>
              
              {/* Channel 1: Push Notifications */}
              <TouchableOpacity 
                onPress={() => togglePreference('pushAlerts', prefPush)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6F7F5', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="cellphone" size={20} color={Colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Push Notifications</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>Receive notifications on your device.</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: prefPush ? Colors.primary : '#64748B', marginRight: 6 }}>
                    {prefPush ? 'On' : 'Off'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color="#94A3B8" />
                </View>
              </TouchableOpacity>

              {/* Channel 2: Email Notifications */}
              <TouchableOpacity 
                onPress={() => togglePreference('emailAlerts', prefEmail)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="email-outline" size={20} color="#A855F7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>Email Notifications</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>Receive notifications on your email.</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: prefEmail ? Colors.primary : '#64748B', marginRight: 6 }}>
                    {prefEmail ? 'On' : 'Off'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color="#94A3B8" />
                </View>
              </TouchableOpacity>

              {/* Channel 3: SMS Notifications */}
              <TouchableOpacity 
                onPress={() => togglePreference('smsAlerts', prefSMS)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 12 }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <MaterialCommunityIcons name="message-text-outline" size={20} color="#D97706" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>SMS Notifications</Text>
                    <Text style={{ fontSize: 11, color: '#64748B', marginTop: 3 }}>Receive important alerts via SMS.</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: prefSMS ? Colors.primary : '#64748B', marginRight: 6 }}>
                    {prefSMS ? 'On' : 'Off'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-right" size={16} color="#94A3B8" />
                </View>
              </TouchableOpacity>

            </View>

            {/* Banner 2: We respect your privacy */}
            <View style={{ backgroundColor: '#E6F7F5', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 20 }}>
              <MaterialCommunityIcons name="shield-check" size={22} color={Colors.primary} style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '600', color: '#083b66' }}>We respect your privacy</Text>
                <Text style={{ fontSize: 10, color: '#083b66', marginTop: 2, opacity: 0.8, lineHeight: 14 }}>
                  You can change your preferences anytime. We'll only send you notifications you choose to receive.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      ) : showInvoicesList ? (
        selectedInvoice ? (
          // SCREEN: INVOICE DETAIL VIEW
          <View style={{ flex: 1, paddingBottom: 20 }}>
            <View style={{ position: 'relative', minHeight: 65, justifyContent: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <TouchableOpacity onPress={() => setSelectedInvoice(null)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: '#083b66' }}>Invoice</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  onPress={() => handleDownloadInvoice(selectedInvoice)}
                  hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                  style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0' }}
                >
                  <MaterialCommunityIcons name="download" size={22} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.apptCard, { marginTop: 15, padding: 20 }]}>
              <View style={{ alignItems: 'center', marginBottom: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Image source={require('../../../../assets/logo.png')} style={{ width: 120, height: 40 }} resizeMode="contain" />
                <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 4 }}>
                  {selectedInvoice.date ? new Date(selectedInvoice.date).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) : '19 Aug 2025'} • {selectedInvoice.time || '10:30 AM'}
                </Text>
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, color: Colors.textSecondary, textTransform: 'uppercase' }}>Bill To</Text>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark, marginTop: 2 }}>{user.name}</Text>
                  <Text style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 1 }}>{user.phone || '+91 98765 43210'}</Text>
                </View>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 12, color: Colors.textSecondary, textTransform: 'uppercase', textAlign: 'right' }}>Therapist</Text>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark, marginTop: 2, textAlign: 'right' }}>
                    Dr. {selectedInvoice.therapist ? selectedInvoice.therapist.name : (selectedInvoice.practitionerName || 'Therapist')}
                  </Text>
                  <Text style={{ fontSize: 13, color: Colors.textSecondary, marginTop: 1, textAlign: 'right' }}>Physiotherapist</Text>
                </View>
              </View>

              <View style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.textSecondary, flex: 2 }}>Item</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.textSecondary, flex: 3 }}>Description</Text>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.textSecondary, textAlign: 'right', flex: 2 }}>Amount</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.primaryDark, flex: 2 }}>Consultation Fee</Text>
                  <Text style={{ fontSize: 13, color: Colors.textSecondary, flex: 3 }}>Physiotherapy Session with Dr. {selectedInvoice.therapist ? selectedInvoice.therapist.name : (selectedInvoice.practitionerName || 'Therapist')}</Text>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.primaryDark, textAlign: 'right', flex: 2 }}>₹{selectedInvoice.appointmentFee || 500}.00</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primaryDark, flex: 5 }}>Total</Text>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primary, textAlign: 'right', flex: 2 }}>₹{selectedInvoice.appointmentFee || 500}.00</Text>
                </View>
              </View>

              <View style={{ padding: 12, borderRadius: 8, backgroundColor: selectedInvoice.paymentStatus === 'Paid' ? '#E6F4EA' : '#FFFBEB', flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 }}>
                <MaterialCommunityIcons name={selectedInvoice.paymentStatus === 'Paid' ? "check-circle" : "alert-circle"} size={18} color={selectedInvoice.paymentStatus === 'Paid' ? "#137333" : "#F59E0B"} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: selectedInvoice.paymentStatus === 'Paid' ? "#137333" : "#B45309" }}>
                  Payment {selectedInvoice.paymentStatus === 'Paid' ? 'Completed' : 'Pending'}
                </Text>
              </View>

              {selectedInvoice.paymentStatus !== 'Paid' && (
                <TouchableOpacity 
                  style={[styles.primaryButton, { width: '100%', marginTop: 10 }]} 
                  onPress={() => handlePayOnlineMobile(selectedInvoice._id, selectedInvoice.appointmentFee || 500)}
                >
                  <Text style={styles.buttonText}>Pay Online Now</Text>
                </TouchableOpacity>
              )}

              <Text style={{ fontSize: 12, color: Colors.borderLight, textAlign: 'center', fontStyle: 'italic', marginTop: 10 }}>Thank you for choosing CareStack!</Text>
            </View>
          </View>
        ) : (
          // SCREEN: INVOICES LIST
          <View style={{ flex: 1, paddingBottom: 20 }}>
            <View style={{ position: 'relative', minHeight: 65, justifyContent: 'center' }}>
              <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
                <MaterialCommunityIcons name="leaf" size={60} color={Colors.primary} />
                <MaterialCommunityIcons name="leaf" size={40} color={Colors.primary} style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TouchableOpacity onPress={() => setShowInvoicesList(false)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
                  <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
                </TouchableOpacity>
                <View>
                  <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Invoices & Payments</Text>
                  <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>View billing history and settle pending balances</Text>
                </View>
              </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20, marginTop: 12 }}>
              {appointments.length === 0 ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 }}>
                  <MaterialCommunityIcons name="file-document-off-outline" size={48} color="#94A3B8" />
                  <Text style={{ fontSize: 14, color: '#64748B', marginTop: 8 }}>No invoices found.</Text>
                </View>
              ) : (
                <View style={{ gap: 12 }}>
                  {appointments.map((item, idx) => {
                    const isPaid = item.paymentStatus === 'Paid';
                    return (
                      <TouchableOpacity
                        key={item._id}
                        onPress={() => setSelectedInvoice(item)}
                        style={{ 
                          flexDirection: 'row', 
                          backgroundColor: '#FFFFFF', 
                          padding: 16, 
                          borderRadius: 16, 
                          borderWidth: 1,
                          borderColor: '#F1F5F9',
                          shadowColor: '#94A3B8',
                          shadowOffset: { width: 0, height: 2 },
                          shadowOpacity: 0.03,
                          shadowRadius: 3,
                          elevation: 1,
                          alignItems: 'center'
                        }}
                      >
                        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: isPaid ? '#E6F7F5' : '#FFFBEB', alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
                          <MaterialCommunityIcons name="receipt" size={22} color={isPaid ? Colors.primary : '#D97706'} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>
                            Invoice #INV-{item._id.toString().slice(-4).toUpperCase()}
                          </Text>
                          <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 3 }}>
                            {item.therapist?.name ? (item.therapist.name.startsWith('Dr.') ? item.therapist.name : 'Dr. ' + item.therapist.name) : 'Therapist'} • Physiotherapy
                          </Text>
                          <Text style={{ fontSize: 10, color: Colors.borderLight, marginTop: 4 }}>
                            {new Date(item.date).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                          <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66' }}>
                            ₹{item.appointmentFee !== undefined && item.appointmentFee !== null ? item.appointmentFee : (item.therapist?.appointmentFee || 0)}.00
                          </Text>
                          <View style={{
                            marginTop: 6,
                            paddingVertical: 3,
                            paddingHorizontal: 8,
                            borderRadius: 8,
                            backgroundColor: isPaid ? '#E6F7F5' : '#FFFBEB'
                          }}>
                            <Text style={{ fontSize: 9, fontWeight: '700', color: isPaid ? Colors.primary : '#B45309' }}>
                              {item.paymentStatus || 'Pending'}
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </ScrollView>
          </View>
        )
      ) : showHelpSupport ? (
        // SCREEN: HELP & SUPPORT
        <View>
          <View style={{ position: 'relative', minHeight: 65, justifyContent: 'center', marginBottom: 12 }}>
            <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
              <MaterialCommunityIcons name="leaf" size={60} color={Colors.primary} />
              <MaterialCommunityIcons name="leaf" size={40} color={Colors.primary} style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => setShowHelpSupport(false)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
                <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
              </TouchableOpacity>
              <View>
                <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Help & Support</Text>
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Contact support or search FAQ help portal</Text>
              </View>
            </View>
          </View>

          <View style={[styles.apptCard, { padding: 16, marginBottom: 16 }]}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66', marginBottom: 12 }}>Contact Support Channels</Text>
            
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <MaterialCommunityIcons name="phone" size={20} color="#137333" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155' }}>Support Hotline</Text>
                  <Text style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>+1 (800) 555-0199</Text>
                </View>
              </View>
              <TouchableOpacity 
                onPress={() => Linking.openURL('tel:+18005550199')}
                style={{ borderColor: '#137333', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#137333' }}>Call Now</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E8F0FE', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <MaterialCommunityIcons name="email" size={20} color="#1A73E8" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155' }}>Support Email Address</Text>
                  <Text style={{ fontSize: 12, color: '#64748B', marginTop: 1 }}>support@carestack.com</Text>
                </View>
              </View>
              <TouchableOpacity 
                onPress={() => Linking.openURL('mailto:support@carestack.com')}
                style={{ borderColor: '#1A73E8', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#1A73E8' }}>Email Us</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.apptCard, { padding: 16, marginBottom: 24 }]}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#083b66', marginBottom: 14 }}>Frequently Asked Questions</Text>

            <View style={{ borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingVertical: 10 }}>
              <TouchableOpacity onPress={() => setFaq1Expanded(!faq1Expanded)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155', flex: 1, marginRight: 8 }}>How do I book a doctor's slot?</Text>
                <MaterialCommunityIcons name={faq1Expanded ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
              </TouchableOpacity>
              {faq1Expanded && (
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 8, lineHeight: 18 }}>
                  Open the Appointments tab in the bottom bar, tap 'Book Appointment' at the top, select your preferred practitioner and clinic branch, pick an available timing slot, and tap book to complete registration.
                </Text>
              )}
            </View>

            <View style={{ borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingVertical: 10 }}>
              <TouchableOpacity onPress={() => setFaq2Expanded(!faq2Expanded)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155', flex: 1, marginRight: 8 }}>How can I pay my invoices?</Text>
                <MaterialCommunityIcons name={faq2Expanded ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
              </TouchableOpacity>
              {faq2Expanded && (
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 8, lineHeight: 18 }}>
                  From the Profile page settings, open 'Invoices & Payments'. Select any unpaid invoice to review transaction details, and click the Pay Online button to complete payment via Stripe Checkout.
                </Text>
              )}
            </View>

            <View style={{ borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingVertical: 10 }}>
              <TouchableOpacity onPress={() => setFaq3Expanded(!faq3Expanded)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155', flex: 1, marginRight: 8 }}>How do I download invoice receipts?</Text>
                <MaterialCommunityIcons name={faq3Expanded ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
              </TouchableOpacity>
              {faq3Expanded && (
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 8, lineHeight: 18 }}>
                  Once you open a paid invoice details screen, click the 'Download Invoice' button at the bottom. This will automatically generate a PDF copy that you can print, share, or save locally on your device storage.
                </Text>
              )}
            </View>

            <View style={{ paddingVertical: 10 }}>
              <TouchableOpacity onPress={() => setFaq4Expanded(!faq4Expanded)} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155', flex: 1, marginRight: 8 }}>How do I change my profile photo?</Text>
                <MaterialCommunityIcons name={faq4Expanded ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
              </TouchableOpacity>
              {faq4Expanded && (
                <Text style={{ fontSize: 12, color: '#64748B', marginTop: 8, lineHeight: 18 }}>
                  Open your Profile page, and simply tap the camera icon badge on your circular avatar image. This will slide up a menu offering options to snap a fresh picture using the Camera, upload an image from your Gallery, or remove the current profile picture.
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity 
            style={{ backgroundColor: Colors.primary, borderRadius: 12, padding: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 40 }}
            onPress={() => setShowHelpSupport(false)}
          >
            <Text style={{ color: Colors.white, fontWeight: '700', fontSize: 15 }}>Return to Settings</Text>
          </TouchableOpacity>
        </View>
      ) : (
        // DEFAULT PROFILE VIEW
        <View>
          <Text style={{ fontSize: 13, color: Colors.textSecondary, marginBottom: 16 }}>Manage your personal information</Text>
          
          <View style={[styles.apptCard, { padding: 16, marginBottom: 16 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
              <TouchableOpacity 
                style={{ position: 'relative', marginRight: 16 }}
                onPress={() => setShowImagePickerOptions(true)}
              >
                <Image 
                  source={user.profileImage ? { uri: user.profileImage } : { uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80' }} 
                  style={{ width: 90, height: 90, borderRadius: 45, borderWidth: 2, borderColor: '#E2E8F0' }} 
                />
                <View 
                  style={{ 
                    position: 'absolute', 
                    bottom: 0, 
                    right: 0, 
                    width: 28, 
                    height: 28, 
                    borderRadius: 14, 
                    backgroundColor: Colors.primary, 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 1,
                    elevation: 2
                  }}
                >
                  <MaterialCommunityIcons name="camera" size={14} color="#FFFFFF" />
                </View>
              </TouchableOpacity>

              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.primaryDark, flex: 1, marginRight: 8 }} numberOfLines={1}>
                    {user.name}
                  </Text>
                  <TouchableOpacity 
                    style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      borderColor: Colors.primary, 
                      borderWidth: 1, 
                      borderRadius: 6, 
                      paddingHorizontal: 8, 
                      paddingVertical: 4 
                    }}
                    onPress={() => {
                      setEditName(user.name);
                      setEditPhone(user.phone || user.phoneNumber || '');
                      setEditDob(user.dob || '');
                      setEditLocation(user.location || '');
                      setEditBloodGroup(user.bloodGroup || '');
                      setEditEmergencyName(user.emergencyContact?.name || '');
                      setEditEmergencyPhone(user.emergencyContact?.phone || '');
                      setEditEmergencyRel(user.emergencyContact?.relationship || '');
                      
                      setEditGender(user.gender || '');
                      setEditAddress(user.address || '');
                      setEditCity(user.city || '');
                      setEditStateVal(user.stateVal || '');
                      setEditPinCode(user.pinCode || '');
                      setEditCountry(user.country || '');
                      setEditAllergies(user.allergies || '');
                      setEditMedicalConditions(user.medicalConditions || user.relevantClinicalInfo || '');
                      setEditHeight(user.height || '');
                      setEditWeight(user.weight || '');
                      setEditPastSurgeries(user.pastSurgeries || '');
                      setEditSmoking(user.smoking || '');
                      setEditAlcohol(user.alcohol || '');
                      
                      parseDobToTemp(user.dob);
                      setShowEditProfile(true);
                    }}
                  >
                    <MaterialCommunityIcons name="pencil-outline" size={12} color={Colors.primary} style={{ marginRight: 3 }} />
                    <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>Edit Profile</Text>
                  </TouchableOpacity>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E6F4F2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start', marginBottom: 12 }}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: Colors.primary, marginRight: 4 }}>
                    Patient ID: {user.patientId || 'PT123456'}
                  </Text>
                  <TouchableOpacity onPress={handleCopyPatientId}>
                    <MaterialCommunityIcons name="content-copy" size={12} color={Colors.primary} />
                  </TouchableOpacity>
                </View>

                <View style={{ gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialCommunityIcons name="email-outline" size={14} color={Colors.primary} style={{ marginRight: 8 }} />
                    <Text style={{ fontSize: 13, color: '#475569' }} numberOfLines={1}>{user.email}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialCommunityIcons name="phone-outline" size={14} color={Colors.primary} style={{ marginRight: 8 }} />
                    <Text style={{ fontSize: 13, color: '#475569' }}>{user.phone || user.phoneNumber || '+91 98765 43210'}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialCommunityIcons name="calendar-outline" size={14} color={Colors.primary} style={{ marginRight: 8 }} />
                    <Text style={{ fontSize: 13, color: '#475569' }}>{user.dob || '22 Nov 2003'} • {getAge(user.dob) || '21 Yrs'}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <MaterialCommunityIcons name="map-marker-outline" size={14} color={Colors.primary} style={{ marginRight: 8 }} />
                    <Text style={{ fontSize: 13, color: '#475569' }} numberOfLines={1}>{user.location || 'Gurugram, Haryana'}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Quick Stats Grid (3 Columns) */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 8 }}>
            <View style={{ flex: 1, backgroundColor: Colors.white, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                <MaterialCommunityIcons name="shield-check-outline" size={18} color="#0284C7" />
              </View>
              <Text style={{ fontSize: 10, color: Colors.textSecondary, textAlign: 'center' }}>Member Since</Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primaryDark, marginTop: 2, textAlign: 'center' }}>
                {user.createdAt 
                  ? new Date(user.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' }) 
                  : new Date().toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
              </Text>
            </View>

            <View style={{ flex: 1, backgroundColor: Colors.white, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                <MaterialCommunityIcons name="home-city-outline" size={18} color="#137333" />
              </View>
              <Text style={{ fontSize: 10, color: Colors.textSecondary, textAlign: 'center' }}>Registered At</Text>
              <Text style={{ fontSize: 10, fontWeight: '700', color: Colors.primaryDark, marginTop: 2, textAlign: 'center' }} numberOfLines={1}>
                {user.primaryBranch?.name || user.clinic?.name || 'Apollo Clinics Branch 1'}
              </Text>
            </View>

            <View style={{ flex: 1, backgroundColor: Colors.white, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#FCE8E6', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                <MaterialCommunityIcons name="heart-pulse" size={18} color="#C5221F" />
              </View>
              <Text style={{ fontSize: 10, color: Colors.textSecondary, textAlign: 'center' }}>Blood Group</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.primaryDark, marginTop: 2, textAlign: 'center' }}>
                {user.bloodGroup || 'O+'}
              </Text>
            </View>
          </View>

          {/* List Menu Section */}
          <View style={[styles.apptCard, { padding: 8, marginBottom: 16 }]}>
            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 }}
              onPress={() => {
                setEditName(user.name);
                setEditPhone(user.phone || user.phoneNumber || '');
                setEditDob(user.dob || '');
                setEditLocation(user.location || '');
                setEditBloodGroup(user.bloodGroup || '');
                setEditEmergencyName(user.emergencyContact?.name || '');
                setEditEmergencyPhone(user.emergencyContact?.phone || '');
                setEditEmergencyRel(user.emergencyContact?.relationship || '');
                
                setEditGender(user.gender || '');
                setEditAddress(user.address || '');
                setEditCity(user.city || '');
                setEditStateVal(user.stateVal || '');
                setEditPinCode(user.pinCode || '');
                setEditCountry(user.country || '');
                setEditAllergies(user.allergies || '');
                setEditMedicalConditions(user.medicalConditions || user.relevantClinicalInfo || '');
                
                parseDobToTemp(user.dob);
                setShowEditProfile(true);
              }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <MaterialCommunityIcons name="account-outline" size={20} color="#0284C7" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#083b66' }}>Personal Information</Text>
                <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 2 }}>Name, email, phone, address</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
            </TouchableOpacity>

            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginHorizontal: 12 }} />

            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 }}
              onPress={() => {
                setEditEmergencyName(user.emergencyContact?.name || '');
                setEditEmergencyPhone(user.emergencyContact?.phone || '');
                setEditEmergencyRel(user.emergencyContact?.relationship || 'Spouse');
                setShowEmergencyContact(true);
              }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <MaterialCommunityIcons name="shield-outline" size={20} color="#A855F7" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#083b66' }}>Emergency Contact</Text>
                <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 2 }}>Manage emergency contacts</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
            </TouchableOpacity>

            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginHorizontal: 12 }} />

            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 }}
              onPress={() => {
                setShowInvoicesList(true);
                setSelectedInvoice(null);
              }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFFDF0', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <MaterialCommunityIcons name="file-document-outline" size={20} color="#CA8A04" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#083b66' }}>Invoices & Payments</Text>
                <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 2 }}>View payment history and invoices</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
            </TouchableOpacity>

            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginHorizontal: 12 }} />

            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 }}
              onPress={() => {
                const prefs = user.notificationPreferences || {};
                setPrefApptReminders(prefs.apptReminders !== false);
                setPrefMedicalUpdates(prefs.medicalUpdates !== false);
                setPrefInvoices(prefs.invoices !== false);
                setPrefReminders(prefs.reminders !== false);
                setPrefPromotions(prefs.promotions === true);
                setPrefSystemUpdates(prefs.systemUpdates !== false);
                setPrefSMS(prefs.smsAlerts !== false);
                setPrefEmail(prefs.emailAlerts !== false);
                setPrefPush(prefs.pushAlerts !== false);
                setShowNotificationPreferences(true);
              }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <MaterialCommunityIcons name="bell-outline" size={20} color="#EF4444" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#083b66' }}>Notifications</Text>
                <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 2 }}>Manage your notification preferences</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
            </TouchableOpacity>

            <View style={{ height: 1, backgroundColor: '#F1F5F9', marginHorizontal: 12 }} />

            <TouchableOpacity 
              style={{ flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 8 }}
              onPress={() => {
                setShowHelpSupport(true);
              }}
            >
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                <MaterialCommunityIcons name="help-circle-outline" size={20} color="#0284C7" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#083b66' }}>Help & Support</Text>
                <Text style={{ fontSize: 11, color: Colors.textSecondary, marginTop: 2 }}>FAQs, contact support</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Logout Button */}
          <TouchableOpacity 
            style={{ 
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#FDF2F2', 
              borderColor: '#FEE2E2', 
              borderWidth: 1, 
              borderRadius: 12, 
              padding: 14, 
              marginTop: 10,
              marginBottom: 8
            }}
            onPress={handleLogout}
          >
            <MaterialCommunityIcons name="logout" size={18} color="#EF4444" style={{ marginRight: 8 }} />
            <Text style={{ color: '#EF4444', fontWeight: '700', fontSize: 15 }}>Logout</Text>
          </TouchableOpacity>
          
          <Text style={{ fontSize: 11, color: '#94A3B8', textAlign: 'center', marginTop: 4 }}>
            You will be logged out from this device.
          </Text>
          <Text style={{ fontSize: 11, color: '#CBD5E1', textAlign: 'center', marginTop: 8, marginBottom: 20 }}>
            Version 1.0.0
          </Text>
        </View>
      )}
      {/* Date Picker Modal Overlay */}
      <Modal 
        visible={datePickerVisible} 
        transparent={true} 
        animationType="fade" 
        onRequestClose={() => setDatePickerVisible(false)}
      >
        <TouchableOpacity 
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}
          activeOpacity={1}
          onPress={() => setDatePickerVisible(false)}
        >
          <TouchableWithoutFeedback>
            <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, width: '85%', maxHeight: '60%', padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#083b66', marginBottom: 16, textAlign: 'center' }}>
                Select Date of Birth
              </Text>
              
              <View style={{ flexDirection: 'row', height: 200, marginBottom: 20 }}>
                {/* Day Column */}
                <View style={{ flex: 1, marginHorizontal: 2 }}>
                  <Text style={{ textAlign: 'center', fontWeight: '600', color: Colors.primary, marginBottom: 8 }}>Day</Text>
                  <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    {daysList.map(d => (
                      <TouchableOpacity 
                        key={d} 
                        style={[{ paddingVertical: 10, alignItems: 'center', borderRadius: 6 }, tempDay === d && { backgroundColor: '#E6F4F2' }]}
                        onPress={() => setTempDay(d)}
                      >
                        <Text style={[{ fontSize: 16, color: '#475569' }, tempDay === d && { fontWeight: '700', color: Colors.primary }]}>{d}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                
                {/* Month Column */}
                <View style={{ flex: 1, marginHorizontal: 2 }}>
                  <Text style={{ textAlign: 'center', fontWeight: '600', color: Colors.primary, marginBottom: 8 }}>Month</Text>
                  <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    {monthsList.map(m => (
                      <TouchableOpacity 
                        key={m.val} 
                        style={[{ paddingVertical: 10, alignItems: 'center', borderRadius: 6 }, tempMonth === m.val && { backgroundColor: '#E6F4F2' }]}
                        onPress={() => setTempMonth(m.val)}
                      >
                        <Text style={[{ fontSize: 16, color: '#475569' }, tempMonth === m.val && { fontWeight: '700', color: Colors.primary }]}>{m.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
                
                {/* Year Column */}
                <View style={{ flex: 1, marginHorizontal: 2 }}>
                  <Text style={{ textAlign: 'center', fontWeight: '600', color: Colors.primary, marginBottom: 8 }}>Year</Text>
                  <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    {yearsList.map(y => (
                      <TouchableOpacity 
                        key={y} 
                        style={[{ paddingVertical: 10, alignItems: 'center', borderRadius: 6 }, tempYear === y && { backgroundColor: '#E6F4F2' }]}
                        onPress={() => setTempYear(y)}
                      >
                        <Text style={[{ fontSize: 16, color: '#475569' }, tempYear === y && { fontWeight: '700', color: Colors.primary }]}>{y}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
              
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity 
                  style={{ flex: 1, height: 48, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' }}
                  onPress={() => setDatePickerVisible(false)}
                >
                  <Text style={{ color: '#64748B', fontWeight: '600', fontSize: 15 }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={{ flex: 1, height: 48, borderRadius: 10, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' }}
                  onPress={() => {
                    setEditDob(`${tempDay} / ${tempMonth} / ${tempYear}`);
                    setDatePickerVisible(false);
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 15 }}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
