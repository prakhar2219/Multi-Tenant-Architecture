import React from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

export default function ExercisesScreen({
  exercises = [],
  selectedExercise,
  setSelectedExercise,
  logReps,
  setLogReps,
  logPain,
  setLogPain,
  logNotes,
  setLogNotes,
  handleLogCompletion,
  setActiveTab
}) {
  return (
    <View style={[styles.viewContainer, { marginTop: 8 }]}>
      {selectedExercise ? (
        // Exercise Details & Logging Screen (Mockup Screen 11)
        <View>
          {/* Custom Header with Back Button */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity 
              onPress={() => setSelectedExercise(null)} 
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
            >
              <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
            </TouchableOpacity>
            <View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Exercise Details</Text>
            </View>
          </View>

          <View style={styles.exercisesCard}>
            <Text style={[styles.sectionHeaderTitle, { fontSize: 20, marginBottom: 12 }]}>{selectedExercise.title}</Text>
            
            {/* Video Placeholder Container */}
            <View style={{ height: 180, backgroundColor: '#0F172A', borderRadius: 12, overflow: 'hidden', justifyContent: 'center', alignItems: 'center', marginBottom: 16, position: 'relative' }}>
              <MaterialCommunityIcons name="play-circle" size={54} color={Colors.primary} />
              <View style={{ position: 'absolute', bottom: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>01:20</Text>
              </View>
            </View>

            <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.primaryDark, marginBottom: 6 }}>About This Exercise</Text>
            <Text style={{ fontSize: 13, color: Colors.textSecondary, lineHeight: 18, marginBottom: 16 }}>{selectedExercise.description}</Text>

            {/* Stats Grid */}
            <View style={{ gap: 10, marginBottom: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 14, color: Colors.textSecondary }}>Sets</Text>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primaryDark }}>{selectedExercise.sets || 3}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 14, color: Colors.textSecondary }}>Repetitions</Text>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primaryDark }}>{selectedExercise.repetitions}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 14, color: Colors.textSecondary }}>Rest Time</Text>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primaryDark }}>{selectedExercise.restTime || '30 sec'}</Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                <Text style={{ fontSize: 14, color: Colors.textSecondary }}>Equipment</Text>
                <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.primaryDark }}>{selectedExercise.equipment || 'None'}</Text>
              </View>
            </View>

            {/* Logging Form */}
            <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.primaryDark, marginBottom: 12 }}>Log Today's Completion</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Repetitions Completed</Text>
              <View style={styles.inputWrapper}>
                <TextInput 
                  style={styles.input} 
                  value={logReps}
                  onChangeText={setLogReps}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Pain Score (1 = Low, 10 = Severe)</Text>
              <View style={styles.inputWrapper}>
                <TextInput 
                  style={styles.input} 
                  value={logPain}
                  onChangeText={setLogPain}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Notes / Comments</Text>
              <View style={styles.inputWrapper}>
                <TextInput 
                  style={styles.input} 
                  value={logNotes}
                  onChangeText={setLogNotes}
                  placeholder="E.g. felt minor stiffness"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>

            <TouchableOpacity 
              style={[styles.primaryButton, { marginTop: 12 }]}
              onPress={handleLogCompletion}
            >
              <Text style={styles.buttonText}>Submit Logs</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={{ marginTop: 16, alignSelf: 'center', padding: 8 }}
              onPress={() => setSelectedExercise(null)}
            >
              <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 14 }}>Back to Plan</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        // Today's Exercises List (Mockup Screen 10)
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <TouchableOpacity 
              onPress={() => setActiveTab('home')} 
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 12 }}
            >
              <MaterialCommunityIcons name="arrow-left" size={22} color="#083b66" />
            </TouchableOpacity>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#083b66' }}>Today's Plan</Text>
          </View>

          {/* Progress Card */}
          <View style={styles.exercisesCard}>
            <Text style={{ fontSize: 14, color: Colors.textSecondary, marginBottom: 4 }}>Today's Progress</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: Colors.primaryDark, marginBottom: 12 }}>
              {exercises.filter(ex => {
                const today = new Date().toDateString();
                return ex.completionHistory && ex.completionHistory.some(ch => new Date(ch.date).toDateString() === today);
              }).length} of {exercises.length} completed
            </Text>
            
            {/* Progress bar */}
            <View style={styles.exerciseProgressRow}>
              <View style={styles.exerciseProgressBarContainer}>
                <View 
                  style={[
                    styles.exerciseProgressBar, 
                    { 
                      width: `${exercises.length > 0 
                        ? (exercises.filter(ex => {
                            const today = new Date().toDateString();
                            return ex.completionHistory && ex.completionHistory.some(ch => new Date(ch.date).toDateString() === today);
                          }).length / exercises.length) * 100 
                        : 0}%` 
                    }
                  ]} 
                />
              </View>
              <Text style={styles.exerciseProgressPercent}>
                {exercises.length > 0 
                  ? Math.round((exercises.filter(ex => {
                      const today = new Date().toDateString();
                      return ex.completionHistory && ex.completionHistory.some(ch => new Date(ch.date).toDateString() === today);
                    }).length / exercises.length) * 100) 
                  : 0}%
              </Text>
            </View>
          </View>

          {/* Exercise items list */}
          {exercises.length === 0 ? (
            <Text style={styles.noDataText}>No exercises assigned by your therapist.</Text>
          ) : (
            exercises.map(ex => {
              const today = new Date().toDateString();
              const isCompletedToday = ex.completionHistory && ex.completionHistory.some(ch => new Date(ch.date).toDateString() === today);
              
              return (
                <View key={ex._id} style={styles.activityItem}>
                  <View style={[styles.activityIconWrapper, { backgroundColor: '#E6F4F2' }]}>
                    <MaterialCommunityIcons name="run" size={20} color={Colors.primary} />
                  </View>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityTitle}>{ex.title}</Text>
                    <Text style={styles.activitySubtitle}>{ex.repetitions} repetitions • 3 sets</Text>
                  </View>
                  {isCompletedToday ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Text style={{ fontSize: 12, color: '#137333', fontWeight: '600' }}>Completed</Text>
                      <MaterialCommunityIcons name="check-circle" size={16} color="#137333" />
                    </View>
                  ) : (
                    <TouchableOpacity 
                      style={{ backgroundColor: '#E6F4F2', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: Colors.primary }}
                      onPress={() => setSelectedExercise(ex)}
                    >
                      <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 13 }}>Start</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })
          )}
        </View>
      )}
    </View>
  );
}
