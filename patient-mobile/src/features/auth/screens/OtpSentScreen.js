import React, { useEffect, useRef, useState } from 'react';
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

export default function OtpSentScreen({ email, onBackPress, onContinue, onResend }) {
  const [timer, setTimer] = useState(45);
  const timerRef = useRef(null);

  // Countdown timer logic
  useEffect(() => {
    if (timer > 0) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timer]);

  const handleResend = () => {
    if (timer === 0) {
      onResend();
      setTimer(45);
    }
  };

  const formatTimer = (secs) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar hidden={false} barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBackPress} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>OTP Sent</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Illustration Section */}
        <View style={styles.illustrationContainer}>
          <View style={styles.outerCircle}>
            <View style={styles.envelopeIconCircle}>
              <MaterialCommunityIcons name="email-open" size={54} color="#10B981" />
            </View>
            {/* Success check badge on envelope */}
            <View style={styles.checkBadge}>
              <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
            </View>
            {/* Paper airplane icon flying out */}
            <View style={styles.decorAirplane}>
              <MaterialCommunityIcons name="telegram" size={32} color="#6EE7B7" style={{ transform: [{ rotate: '-15deg' }] }} />
            </View>
            {/* Plus sign decors */}
            <View style={[styles.decorPlus, { top: -20, left: 10 }]}>
              <MaterialCommunityIcons name="plus" size={22} color="#10B981" />
            </View>
            <View style={[styles.decorPlus, { bottom: 15, right: 10 }]}>
              <MaterialCommunityIcons name="plus" size={18} color="#10B981" />
            </View>
            <View style={[styles.decorDot, { top: 35, right: -15 }]} />
            <View style={[styles.decorDot, { bottom: 40, left: -20 }]} />
          </View>
        </View>

        {/* Text Headers */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>OTP has been sent!</Text>
          <Text style={styles.subtitle}>
            We've sent a 6-digit OTP to{"\n"}
            <Text style={styles.emailHighlight}>{email}</Text>
          </Text>
        </View>

        {/* Main callout card: Check your email */}
        <View style={styles.infoCallout}>
          <View style={styles.infoIconCircle}>
            <MaterialCommunityIcons name="information-outline" size={24} color="#10B981" />
          </View>
          <View style={styles.infoTextContainer}>
            <Text style={styles.infoTitle}>Check your email</Text>
            <Text style={styles.infoDescription}>
              The OTP is valid for 5 minutes.{"\n"}Please enter it on the next screen.
            </Text>
          </View>
        </View>

        {/* Divider section */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>Didn't receive the code?</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Secure & Trusted Card */}
        <View style={styles.secureCard}>
          <View style={styles.secureIconCircle}>
            <MaterialCommunityIcons name="shield-check-outline" size={26} color="#10B981" />
          </View>
          <View style={styles.secureTextContainer}>
            <Text style={styles.secureTitle}>Secure & trusted</Text>
            <Text style={styles.secureDescription}>Your information is safe with us.</Text>
          </View>
        </View>

        {/* Action Button */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.continueButton}
            onPress={onContinue}
            activeOpacity={0.9}
          >
            <Text style={styles.continueButtonText}>Continue to Verify OTP</Text>
          </TouchableOpacity>

          {/* Resend details */}
          <View style={styles.resendContainer}>
            {timer > 0 ? (
              <Text style={styles.timerText}>
                Resend OTP in <Text style={styles.timerHighlight}>{formatTimer(timer)}</Text>
              </Text>
            ) : (
              <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
                <Text style={styles.resendLinkText}>Resend OTP</Text>
              </TouchableOpacity>
            )}
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#083B66',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 24,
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
  envelopeIconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  checkBadge: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    top: 25,
    right: 25,
  },
  decorAirplane: {
    position: 'absolute',
    top: 15,
    right: -10,
    opacity: 0.9,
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
  textContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#083B66',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  emailHighlight: {
    fontWeight: '700',
    color: '#083B66',
  },
  infoCallout: {
    flexDirection: 'row',
    backgroundColor: '#F4FAF9',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,168,150,0.06)',
    padding: 18,
    width: '100%',
    marginBottom: 28,
  },
  infoIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E6F4F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  infoTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  infoDescription: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#94A3B8',
    paddingHorizontal: 12,
  },
  secureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    backgroundColor: '#F8FAFC',
    width: '100%',
    marginBottom: 32,
  },
  secureIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E6F4F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  secureTextContainer: {
    flex: 1,
  },
  secureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#083B66',
    marginBottom: 2,
  },
  secureDescription: {
    fontSize: 12,
    color: '#64748B',
  },
  actionsContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  continueButton: {
    backgroundColor: '#00a896',
    borderRadius: 12,
    width: '100%',
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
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
  resendContainer: {
    paddingVertical: 8,
  },
  timerText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  timerHighlight: {
    color: '#00a896',
    fontWeight: '700',
  },
  resendLinkText: {
    color: '#00a896',
    fontWeight: '700',
    fontSize: 14,
  },
});
