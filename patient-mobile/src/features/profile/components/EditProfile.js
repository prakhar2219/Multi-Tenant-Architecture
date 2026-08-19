import React from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Image,
  Alert,
  ScrollView
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

export default function EditProfile({
  user,
  editName,
  setEditName,
  editDob,
  setEditDob,
  editGender,
  setEditGender,
  editPhone,
  setEditPhone,
  editAddress,
  setEditAddress,
  editCity,
  setEditCity,
  editStateVal,
  editPinCode,
  setEditPinCode,
  editCountry,
  editBloodGroup,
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
  onCancel,
  onCameraPress,
  onDobPress
}) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header Title & Subtitle */}
      <View style={{ position: 'relative', minHeight: 65, justifyContent: 'center', marginBottom: 12 }}>
        <View style={{ position: 'absolute', right: -10, top: -10, opacity: 0.15, flexDirection: 'row', pointerEvents: 'none' }}>
          <MaterialCommunityIcons name="leaf" size={60} color={Colors.primary} />
          <MaterialCommunityIcons name="leaf" size={40} color={Colors.primary} style={{ marginTop: 20, marginLeft: -15, transform: [{ rotate: '45deg' }] }} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={onCancel} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}>
            <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Edit Profile</Text>
            <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>Update your personal information</Text>
          </View>
        </View>
      </View>

      {/* Avatar Card */}
      <View style={[styles.apptCard, { padding: 16, marginBottom: 16, alignItems: 'center', backgroundColor: '#F8FAFC', borderStyle: 'dashed' }]}>
        <TouchableOpacity 
          style={{ position: 'relative', marginBottom: 8 }}
          onPress={onCameraPress}
        >
          <Image 
            source={user.profileImage ? { uri: user.profileImage } : { uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80' }} 
            style={{ width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#FFFFFF' }} 
          />
          <View 
            style={{ 
              position: 'absolute', 
              bottom: 0, 
              right: 0, 
              width: 32, 
              height: 32, 
              borderRadius: 16, 
              backgroundColor: Colors.primary, 
              alignItems: 'center', 
              justifyContent: 'center',
              borderWidth: 2,
              borderColor: '#FFFFFF'
            }}
          >
            <MaterialCommunityIcons name="camera" size={16} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
        <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.primaryDark }}>{user.name}</Text>
        <Text style={{ fontSize: 13, color: '#64748B' }}>Patient</Text>
      </View>

      {/* CARD 1: Personal Information */}
      <View style={[styles.apptCard, { padding: 16, marginBottom: 16 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
            <MaterialCommunityIcons name="account" size={18} color="#137333" />
          </View>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark }}>Personal Information</Text>
        </View>

        {/* Full Name & DOB */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Full Name <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TextInput 
              style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, height: 44, paddingHorizontal: 12, fontSize: 14, color: Colors.primaryDark, backgroundColor: '#FFFFFF' }} 
              value={editName} 
              onChangeText={setEditName} 
              placeholder="Full Name"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Date of Birth <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TouchableOpacity onPress={onDobPress} style={{ position: 'relative' }}>
              <TextInput 
                style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, height: 44, paddingHorizontal: 12, paddingRight: 36, fontSize: 14, color: Colors.primaryDark, backgroundColor: '#FFFFFF' }} 
                value={editDob} 
                editable={false}
                pointerEvents="none"
                placeholder="DD / MM / YYYY"
              />
              <MaterialCommunityIcons name="calendar-month-outline" size={18} color="#64748B" style={{ position: 'absolute', right: 12, top: 13 }} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Gender Selector */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Gender <Text style={{ color: '#EF4444' }}>*</Text></Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {['Male', 'Female', 'Other'].map(g => (
              <TouchableOpacity 
                key={g} 
                style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  backgroundColor: editGender === g ? '#E6F4F2' : '#FFFFFF', 
                  borderColor: editGender === g ? Colors.primary : '#E2E8F0', 
                  borderWidth: 1, 
                  borderRadius: 10, 
                  paddingHorizontal: 12, 
                  paddingVertical: 10, 
                  flex: 1 
                }}
                onPress={() => setEditGender(g)}
              >
                <MaterialCommunityIcons 
                  name={editGender === g ? "radiobox-marked" : "radiobox-blank"} 
                  size={18} 
                  color={editGender === g ? Colors.primary : "#64748B"} 
                  style={{ marginRight: 6 }} 
                />
                <Text style={{ fontSize: 13, fontWeight: '600', color: editGender === g ? Colors.primaryDark : '#64748B' }}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Email Address */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Email Address <Text style={{ color: '#EF4444' }}>*</Text></Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#F8FAFC', paddingHorizontal: 12 }}>
            <MaterialCommunityIcons name="email-outline" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: '#64748B', fontSize: 14, paddingHorizontal: 4 }} 
              value={user.email} 
              editable={false}
            />
          </View>
        </View>

        {/* Phone Number */}
        <View style={{ marginBottom: 4 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Phone Number <Text style={{ color: '#EF4444' }}>*</Text></Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
            <MaterialCommunityIcons name="phone-outline" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14, paddingHorizontal: 4 }} 
              value={editPhone} 
              onChangeText={setEditPhone}
              placeholder="Phone Number"
              keyboardType="phone-pad"
            />
          </View>
        </View>
      </View>

      {/* CARD 2: Address */}
      <View style={[styles.apptCard, { padding: 16, marginBottom: 16 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
            <MaterialCommunityIcons name="map-marker" size={18} color="#137333" />
          </View>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark }}>Address</Text>
        </View>

        {/* Full Address */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Address <Text style={{ color: '#EF4444' }}>*</Text></Text>
          <TextInput 
            style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, height: 80, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: Colors.primaryDark, backgroundColor: '#FFFFFF', textAlignVertical: 'top' }} 
            value={editAddress} 
            onChangeText={setEditAddress} 
            placeholder="Street address details"
            multiline={true}
            numberOfLines={3}
          />
        </View>

        {/* City & State */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>City <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TextInput 
              style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, height: 44, paddingHorizontal: 12, fontSize: 14, color: Colors.primaryDark, backgroundColor: '#FFFFFF' }} 
              value={editCity} 
              onChangeText={setEditCity} 
              placeholder="City"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>State <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TouchableOpacity onPress={handleStatePress} style={{ position: 'relative' }}>
              <TextInput 
                style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, height: 44, paddingHorizontal: 12, paddingRight: 36, fontSize: 14, color: Colors.primaryDark, backgroundColor: '#FFFFFF' }} 
                value={editStateVal} 
                editable={false}
                pointerEvents="none"
                placeholder="State"
              />
              <MaterialCommunityIcons name="chevron-down" size={18} color="#64748B" style={{ position: 'absolute', right: 12, top: 13 }} />
            </TouchableOpacity>
          </View>
        </View>

        {/* PIN Code & Country */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 4 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>PIN Code <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TextInput 
              style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, height: 44, paddingHorizontal: 12, fontSize: 14, color: Colors.primaryDark, backgroundColor: '#FFFFFF' }} 
              value={editPinCode} 
              onChangeText={setEditPinCode} 
              placeholder="PIN Code"
              keyboardType="number-pad"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Country <Text style={{ color: '#EF4444' }}>*</Text></Text>
            <TouchableOpacity onPress={handleCountryPress} style={{ position: 'relative' }}>
              <TextInput 
                style={{ borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, height: 44, paddingHorizontal: 12, paddingRight: 36, fontSize: 14, color: Colors.primaryDark, backgroundColor: '#FFFFFF' }} 
                value={editCountry} 
                editable={false}
                pointerEvents="none"
                placeholder="Country"
              />
              <MaterialCommunityIcons name="chevron-down" size={18} color="#64748B" style={{ position: 'absolute', right: 12, top: 13 }} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* CARD 3: Health Information */}
      <View style={[styles.apptCard, { padding: 16, marginBottom: 24 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
            <MaterialCommunityIcons name="heart-pulse" size={18} color="#137333" />
          </View>
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.primaryDark }}>Health Information</Text>
        </View>

        {/* Blood Group (Selectable) */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Blood Group</Text>
          <TouchableOpacity onPress={handleBloodGroupPress} style={{ position: 'relative', flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingLeft: 36, paddingRight: 36, height: 44 }}>
            <MaterialCommunityIcons name="water-outline" size={18} color="#EF4444" style={{ position: 'absolute', left: 12, top: 13 }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
              value={editBloodGroup} 
              editable={false}
              pointerEvents="none"
              placeholder="Blood Group"
            />
            <MaterialCommunityIcons name="chevron-down" size={18} color="#64748B" style={{ position: 'absolute', right: 12, top: 13 }} />
          </TouchableOpacity>
        </View>

        {/* Height & Weight (Fully Editable by Patient) */}
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Height</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
              <MaterialCommunityIcons name="ruler" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
              <TextInput 
                style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
                value={editHeight} 
                onChangeText={setEditHeight} 
                placeholder="e.g. 175 cm"
              />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Weight</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
              <MaterialCommunityIcons name="scale-bathroom" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
              <TextInput 
                style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
                value={editWeight} 
                onChangeText={setEditWeight} 
                placeholder="e.g. 78 kg"
              />
            </View>
          </View>
        </View>

        {/* Known Allergies (Editable) */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Known Allergies</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
            <MaterialCommunityIcons name="alert-circle-outline" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
              value={editAllergies} 
              onChangeText={setEditAllergies}
              placeholder="None recorded"
            />
          </View>
        </View>

        {/* Medical Conditions (Editable) */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Medical Conditions</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
            <MaterialCommunityIcons name="heart-flash" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
              value={editMedicalConditions} 
              onChangeText={setEditMedicalConditions}
              placeholder="None recorded"
            />
          </View>
        </View>

        {/* Past Surgeries (Editable) */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Past Surgeries</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
            <MaterialCommunityIcons name="content-cut" size={18} color="#94A3B8" style={{ marginRight: 8, transform: [{ rotate: '90deg' }] }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
              value={editPastSurgeries} 
              onChangeText={setEditPastSurgeries}
              placeholder="e.g. Appendectomy (2018)"
            />
          </View>
        </View>

        {/* Smoking Status (Editable) */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Smoking Status</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
            <MaterialCommunityIcons name="smoking-off" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
              value={editSmoking} 
              onChangeText={setEditSmoking}
              placeholder="e.g. Non-smoker, Smoker"
            />
          </View>
        </View>

        {/* Alcohol Status (Editable) */}
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: '#475569', marginBottom: 6 }}>Alcohol Status</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, backgroundColor: '#FFFFFF', paddingHorizontal: 12 }}>
            <MaterialCommunityIcons name="glass-wine" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
            <TextInput 
              style={{ flex: 1, height: 44, color: Colors.primaryDark, fontSize: 14 }} 
              value={editAlcohol} 
              onChangeText={setEditAlcohol}
              placeholder="e.g. Non-drinker, Social drinker"
            />
          </View>
        </View>
      </View>

      {/* Save & Cancel Options */}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 40 }}>
        <TouchableOpacity 
          style={{ 
            flex: 1, 
            borderColor: Colors.primary, 
            borderWidth: 1, 
            borderRadius: 12, 
            padding: 14, 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: Colors.white 
          }}
          onPress={onCancel}
        >
          <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 15 }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={{ 
            flex: 2, 
            backgroundColor: Colors.primary, 
            borderRadius: 12, 
            padding: 14, 
            alignItems: 'center', 
            justifyContent: 'center',
            flexDirection: 'row'
          }}
          onPress={handleSaveProfile}
        >
          <MaterialCommunityIcons name="content-save" size={18} color={Colors.white} style={{ marginRight: 8 }} />
          <Text style={{ color: Colors.white, fontWeight: '700', fontSize: 15 }}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
