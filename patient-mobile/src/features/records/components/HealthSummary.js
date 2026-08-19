import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';
import { getAge } from '../../../utils/helpers';

export default function HealthSummary({
  user,
  prescriptions = [],
  onEditDetails
}) {
  const getMedicationsList = () => {
    // Find active prescriptions
    let activePres = prescriptions.filter(p => p.status === 'Active');
    // If no active ones, fallback to latest prescription
    if (activePres.length === 0 && prescriptions.length > 0) {
      activePres = [prescriptions[0]];
    }
    
    // Extract unique medications
    const list = [];
    const seen = new Set();
    activePres.forEach(p => {
      if (p.medications && p.medications.length > 0) {
        p.medications.forEach(m => {
          const name = m.name?.trim();
          if (name && !seen.has(name.toLowerCase())) {
            seen.add(name.toLowerCase());
            list.push(`${m.name} (${m.dosage || 'As prescribed'} - ${m.frequency || 'Daily'})`);
          }
        });
      }
    });
    return list;
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
      
      {/* Patient Profile Card Header */}
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <MaterialCommunityIcons name="account" size={32} color="#0F766E" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: '#0F172A' }}>{user.name}</Text>
            <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
              {user.gender || 'Male'} • {getAge(user.dob) || '32 Years'} • {user.dob || '12 May 1992'}
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: Colors.primary, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10 }}
          onPress={onEditDetails}
        >
          <MaterialCommunityIcons name="pencil-outline" size={14} color={Colors.primary} style={{ marginRight: 4 }} />
          <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>Edit Details</Text>
        </TouchableOpacity>
      </View>

      {/* Sub-banner callout */}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FDFA', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#CCFBF1', marginBottom: 16 }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
          <MaterialCommunityIcons name="shield-check-outline" size={18} color="#137333" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#0F172A' }}>Information is for your care and treatment</Text>
          <Text style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>This summary is based on the records maintained by your clinic.</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
      </View>

      {/* Clinical Categories Card */}
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, marginBottom: 20, overflow: 'hidden' }}>
        
        {/* Current Condition */}
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <MaterialCommunityIcons name="stethoscope" size={20} color="#137333" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>Current Condition</Text>
            <Text style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{user.treatmentPlan?.condition || 'Chronic lower back pain with left sciatica'}</Text>
            <Text style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>Diagnosed on 15 Aug 2025</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
        </TouchableOpacity>

        {/* Medical Conditions */}
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#F3E8FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <MaterialCommunityIcons name="heart-pulse" size={20} color="#7C3AED" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>Medical Conditions</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {user.medicalConditions ? user.medicalConditions.split(',').map((c, i) => (
                <View key={i} style={{ backgroundColor: '#F3E8FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                  <Text style={{ fontSize: 10, color: '#6B21A8', fontWeight: '600' }}>{c.trim()}</Text>
                </View>
              )) : (
                <Text style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>None Recorded</Text>
              )}
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
        </TouchableOpacity>

        {/* Allergies */}
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#FFEBE6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <MaterialCommunityIcons name="alert-circle-outline" size={20} color="#EA580C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>Allergies</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {user.allergies ? user.allergies.split(',').map((a, i) => (
                <View key={i} style={{ backgroundColor: '#FFEDD5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}>
                  <Text style={{ fontSize: 10, color: '#C2410C', fontWeight: '600' }}>{a.trim()}</Text>
                </View>
              )) : (
                <Text style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>None Recorded</Text>
              )}
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
        </TouchableOpacity>

        {/* Current Medications */}
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#E0F2FE', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <MaterialCommunityIcons name="pill" size={20} color="#0284C7" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 2 }}>Current Medications</Text>
            {(() => {
              const meds = getMedicationsList();
              return meds.length > 0 ? meds.map((m, i) => (
                <Text key={i} style={{ fontSize: 12, color: '#475569', marginTop: 2, lineHeight: 16 }}>{m}</Text>
              )) : (
                <Text style={{ fontSize: 12, color: '#94A3B8', fontStyle: 'italic' }}>None Recorded</Text>
              );
            })()}
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
        </TouchableOpacity>

        {/* Past Surgeries */}
        <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
          <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#FCE8E6', alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <MaterialCommunityIcons name="content-cut" size={20} color="#C5221F" style={{ transform: [{ rotate: '90deg' }] }} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>Past Surgeries</Text>
            <Text style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{user.pastSurgeries || 'None'}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#94A3B8" />
        </TouchableOpacity>

      </View>

      {/* Lifestyle Section Title */}
      <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 12, marginTop: 8 }}>Lifestyle & Other Information</Text>

      {/* Lifestyle Card Table */}
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1, overflow: 'hidden', marginBottom: 16 }}>
        
        {/* Smoking */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
              <MaterialCommunityIcons name="smoking-off" size={18} color="#137333" />
            </View>
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#475569' }}>Smoking Status</Text>
          </View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{user.smoking || 'N/A'}</Text>
        </View>

        {/* Alcohol */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
              <MaterialCommunityIcons name="glass-wine" size={18} color="#137333" />
            </View>
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#475569' }}>Alcohol Status</Text>
          </View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{user.alcohol || 'N/A'}</Text>
        </View>

        {/* Height */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
              <MaterialCommunityIcons name="ruler" size={18} color="#137333" />
            </View>
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#475569' }}>Height</Text>
          </View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{user.height || 'N/A'}</Text>
        </View>

        {/* Weight */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
              <MaterialCommunityIcons name="scale-bathroom" size={18} color="#137333" />
            </View>
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#475569' }}>Weight</Text>
          </View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{user.weight || 'N/A'}</Text>
        </View>

        {/* Blood Group */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#E6F4EA', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
              <MaterialCommunityIcons name="water" size={18} color="#137333" />
            </View>
            <Text style={{ fontSize: 13, fontWeight: '600', color: '#475569' }}>Blood Group</Text>
          </View>
          <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{user.bloodGroup || 'N/A'}</Text>
        </View>

      </View>

      {/* Footnote */}
      <Text style={{ fontSize: 10, color: '#94A3B8', textAlign: 'center', marginBottom: 24 }}>
        Last updated: {user.updatedAt ? new Date(user.updatedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}
      </Text>

    </ScrollView>
  );
}
