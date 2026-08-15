import React from 'react';
import { 
  SafeAreaView, 
  StatusBar, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../../theme/colors';

export default function SignUpSuccessScreen({ onContinueToLogin, onGoToHome }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar hidden={false} barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        {/* Success Illustration Section */}
        <View style={styles.illustrationContainer}>
          <View style={styles.outerCircle}>
            <View style={styles.checkCircle}>
              <MaterialCommunityIcons name="check" size={56} color="#FFFFFF" />
            </View>
            {/* Soft decorative elements simulating the leaves/plus signs in the mockup */}
            <View style={[styles.decorPlus, { top: -20, left: 20 }]}>
              <MaterialCommunityIcons name="plus" size={24} color="#10B981" />
            </View>
            <View style={[styles.decorDot, { top: 20, left: -25 }]} />
            <View style={[styles.decorDot, { bottom: 40, right: -20 }]} />
            <View style={[styles.decorPlus, { bottom: 10, right: 30 }]}>
              <MaterialCommunityIcons name="plus" size={20} color="#10B981" />
            </View>
            {/* Leaf icons simulating the mockup */}
            <View style={[styles.decorLeaf, { bottom: -10, left: -25, transform: [{ rotate: '-30deg' }] }]}>
              <MaterialCommunityIcons name="leaf" size={28} color="#A7F3D0" />
            </View>
            <View style={[styles.decorLeaf, { bottom: -5, right: -25, transform: [{ rotate: '30deg' }] }]}>
              <MaterialCommunityIcons name="leaf" size={24} color="#A7F3D0" />
            </View>
          </View>
        </View>

        {/* Title & Subtitle */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Account created successfully!</Text>
          <Text style={styles.subtitle}>
            Your account has been created successfully.{"\n"}You can now log in and access your dashboard.
          </Text>
        </View>

        {/* Info Cards */}
        <View style={styles.cardsContainer}>
          {/* Card 1: All Set */}
          <View style={[styles.card, styles.allSetCard]}>
            <View style={[styles.iconCircle, styles.allSetIconCircle]}>
              <MaterialCommunityIcons name="account-outline" size={26} color="#10B981" />
            </View>
            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitleAllSet}>You're all set!</Text>
              <Text style={styles.cardDescription}>
                Your account is ready to use. Welcome to CareStack.
              </Text>
            </View>
          </View>

          {/* Card 2: Secure & Private */}
          <View style={[styles.card, styles.secureCard]}>
            <View style={[styles.iconCircle, styles.secureIconCircle]}>
              <MaterialCommunityIcons name="shield-lock-outline" size={24} color="#4F46E5" />
            </View>
            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitleSecure}>Secure & private</Text>
              <Text style={styles.cardDescription}>
                We take your privacy and data security very seriously.
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.continueButton}
            onPress={onContinueToLogin}
            activeOpacity={0.9}
          >
            <Text style={styles.continueButtonText}>Continue to Login</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.homeLinkRow}
            onPress={onGoToHome}
            activeOpacity={0.7}
          >
            <Text style={styles.homeLinkText}>Go to Home</Text>
            <MaterialCommunityIcons name="home-outline" size={18} color={Colors.primary} style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 32,
  },
  outerCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#F0FDF4',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  checkCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  decorPlus: {
    position: 'absolute',
    opacity: 0.8,
  },
  decorDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34D399',
    opacity: 0.6,
  },
  decorLeaf: {
    position: 'absolute',
    opacity: 0.9,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: 32,
    paddingHorizontal: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#083B66',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  cardsContainer: {
    width: '100%',
    gap: 16,
    marginBottom: 36,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  allSetCard: {
    backgroundColor: '#FAFDFB',
  },
  secureCard: {
    backgroundColor: '#F8FAFC',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  allSetIconCircle: {
    backgroundColor: '#E6F4F2',
  },
  secureIconCircle: {
    backgroundColor: '#EEF2FF',
  },
  cardTextContainer: {
    flex: 1,
  },
  cardTitleAllSet: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  cardTitleSecure: {
    fontSize: 16,
    fontWeight: '700',
    color: '#083B66',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  actionsContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  continueButton: {
    backgroundColor: '#00a896',
    borderRadius: 12,
    width: '100%',
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#00a896',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  homeLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  homeLinkText: {
    color: '#00a896',
    fontWeight: '600',
    fontSize: 15,
  },
});
