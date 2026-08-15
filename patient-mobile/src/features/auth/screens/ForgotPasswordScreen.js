import React, { useState, useEffect, useRef } from 'react';
import { 
  SafeAreaView, 
  StatusBar, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  TouchableWithoutFeedback, 
  ScrollView, 
  Keyboard, 
  Platform, 
  Alert,
  StyleSheet
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../../theme/colors';
import { apiFetch } from '../../../services/api';
import OtpSentScreen from './OtpSentScreen';

const daysList = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));

export default function ForgotPasswordScreen({ onLoginPress }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showOtpSent, setShowOtpSent] = useState(false);

  // Form States
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  // Password States
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Refs
  const otpInputRef = useRef(null);
  const timerRef = useRef(null);

  // Password validations
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  // OTP Countdown timer
  useEffect(() => {
    if (otpTimer > 0) {
      timerRef.current = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [otpTimer]);

  const handleBack = () => {
    if (step === 1) {
      onLoginPress();
    } else if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
    }
  };

  const handleSendOtp = async () => {
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Please enter your email address.');
      return;
    }
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });

      if (res && res.success) {
        setIsOtpSent(true);
        setOtpTimer(45); // 45 seconds countdown timer as requested in screen
        setShowOtpSent(true);
      } else {
        Alert.alert('Error', res.error || 'Failed to send OTP. Please try again.');
      }
    } catch (err) {
      Alert.alert('Account Search Failed', err.message || 'No registered user found with this email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res && res.success) {
        setOtp('');
        setOtpTimer(45);
        Alert.alert('OTP Resent', 'A new verification code has been sent.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 6) {
      Alert.alert('Validation Error', 'Please enter the 6-digit code.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), otp }),
      });

      if (res && res.success && res.verified) {
        setStep(3);
      } else {
        Alert.alert('Error', res.error || 'Failed to verify OTP.');
      }
    } catch (err) {
      Alert.alert('Verification Failed', err.message || 'Invalid code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!password || !confirmPassword) {
      Alert.alert('Validation Error', 'Please fill in both password fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Validation Error', 'Passwords do not match.');
      return;
    }
    if (!hasMinLength || !hasUppercase || !hasNumber) {
      Alert.alert('Validation Error', 'Password does not meet requirements.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (res && res.success) {
        Alert.alert(
          'Success', 
          'Your password has been reset successfully. Please log in with your new password.',
          [{ text: 'OK', onPress: () => onLoginPress() }]
        );
      } else {
        Alert.alert('Error', res.error || 'Reset failed.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (secs) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderOtpBoxes = () => {
    const boxes = [];
    for (let i = 0; i < 6; i++) {
      const char = otp[i] || '';
      const isFocused = otp.length === i;
      boxes.push(
        <View 
          key={i} 
          style={[
            localStyles.otpBox, 
            isFocused && localStyles.otpBoxFocused,
            char !== '' && localStyles.otpBoxFilled
          ]}
        >
          <Text style={localStyles.otpBoxText}>{char || '-'}</Text>
        </View>
      );
    }
    return boxes;
  };

  if (showOtpSent) {
    return (
      <OtpSentScreen
        email={email}
        onBackPress={() => setShowOtpSent(false)}
        onContinue={() => {
          setShowOtpSent(false);
          setStep(2);
          setTimeout(() => otpInputRef.current?.focus(), 200);
        }}
        onResend={handleResendOtp}
      />
    );
  }

  return (
    <SafeAreaView style={localStyles.container}>
      <StatusBar hidden={false} barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Top Header Navigation */}
      <View style={localStyles.header}>
        <TouchableOpacity onPress={handleBack} style={localStyles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.primary} />
        </TouchableOpacity>
        
        {/* Steps Indicators */}
        <View style={localStyles.stepsContainer}>
          <View style={localStyles.stepItem}>
            <View style={[
              localStyles.stepCircle, 
              step === 1 && localStyles.stepCircleActive, 
              step > 1 && localStyles.stepCircleCompleted
            ]}>
              {step > 1 ? (
                <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
              ) : (
                <Text style={[localStyles.stepNumber, step === 1 && localStyles.stepNumberActive]}>1</Text>
              )}
            </View>
            <Text style={[localStyles.stepLabel, step === 1 && localStyles.stepLabelActive]}>Verify Email</Text>
          </View>

          <View style={[localStyles.stepConnector, step > 1 && localStyles.stepConnectorCompleted]} />

          <View style={localStyles.stepItem}>
            <View style={[
              localStyles.stepCircle, 
              step === 2 && localStyles.stepCircleActive,
              step > 2 && localStyles.stepCircleCompleted
            ]}>
              {step > 2 ? (
                <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
              ) : (
                <Text style={[localStyles.stepNumber, step === 2 && localStyles.stepNumberActive]}>2</Text>
              )}
            </View>
            <Text style={[localStyles.stepLabel, step === 2 && localStyles.stepLabelActive]}>Verify OTP</Text>
          </View>

          <View style={[localStyles.stepConnector, step > 2 && localStyles.stepConnectorCompleted]} />

          <View style={localStyles.stepItem}>
            <View style={[localStyles.stepCircle, step === 3 && localStyles.stepCircleActive]}>
              <Text style={[localStyles.stepNumber, step === 3 && localStyles.stepNumberActive]}>3</Text>
            </View>
            <Text style={[localStyles.stepLabel, step === 3 && localStyles.stepLabelActive]}>Reset Password</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView 
            contentContainerStyle={localStyles.scrollContent} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {step === 1 ? (
              // STEP 1: VERIFY EMAIL
              <View style={localStyles.formCard}>
                
                {/* Illustration placeholder */}
                <View style={localStyles.illustrationContainer}>
                  <View style={localStyles.illustrationCircle}>
                    <MaterialCommunityIcons name="email-open-outline" size={54} color={Colors.primary} />
                  </View>
                </View>

                <Text style={localStyles.welcomeText}>Let's find your account</Text>
                <Text style={localStyles.cardSubtitle}>Enter your registered email address and we'll send you a 6-digit OTP.</Text>

                {/* Email Input Field */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Email Address</Text>
                  <View style={localStyles.emailInputWrapper}>
                    <MaterialCommunityIcons name="email-outline" size={20} color={Colors.primary} style={{ marginRight: 8 }} />
                    <TextInput 
                      style={localStyles.emailInput}
                      placeholder="Enter your email address"
                      placeholderTextColor="#94A3B8"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={email}
                      onChangeText={(val) => {
                        setEmail(val);
                        setIsOtpSent(false);
                        setOtp('');
                      }}
                    />
                    <TouchableOpacity 
                      style={[localStyles.inlineButton, !email.trim() && localStyles.inlineButtonDisabled]}
                      onPress={handleSendOtp}
                      disabled={loading || !email.trim()}
                    >
                      {loading && !isOtpSent ? (
                        <ActivityIndicator size="small" color={Colors.primary} />
                      ) : (
                        <Text style={[localStyles.inlineButtonText, !email.trim() && { color: '#94A3B8' }]}>
                          {isOtpSent ? 'Resend' : 'Send OTP'}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Callout box */}
                <View style={localStyles.infoCallout}>
                  <MaterialCommunityIcons name="information-outline" size={20} color={Colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
                  <Text style={localStyles.calloutText}>
                    Enter the email address you used to create your CareStack account.
                  </Text>
                </View>

                {/* Continue Button */}
                {loading && isOtpSent ? (
                  <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 24 }} />
                ) : (
                  <TouchableOpacity 
                    style={[localStyles.primaryButton, !isOtpSent && localStyles.buttonDisabled]} 
                    onPress={() => setStep(2)}
                    disabled={!isOtpSent}
                  >
                    <Text style={localStyles.buttonText}>Continue</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
                  </TouchableOpacity>
                )}

                {/* Footer Login Link */}
                <View style={localStyles.loginLinkRow}>
                  <Text style={localStyles.loginLinkLabel}>Remember your password? </Text>
                  <TouchableOpacity onPress={onLoginPress}>
                    <Text style={localStyles.loginLink}>Log in</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : step === 2 ? (
              // STEP 2: VERIFY OTP
              <View style={localStyles.formCard}>
                
                {/* Illustration placeholder */}
                <View style={localStyles.illustrationContainer}>
                  <View style={localStyles.illustrationCircle}>
                    <MaterialCommunityIcons name="lock-check-outline" size={54} color={Colors.primary} />
                  </View>
                </View>

                <Text style={localStyles.welcomeText}>Verify your email</Text>
                <Text style={localStyles.cardSubtitle}>
                  We've sent a 6-digit OTP to <Text style={{ fontWeight: '700', color: Colors.primaryDark }}>{email}</Text>
                </Text>

                {/* OTP Input Fields */}
                <View style={localStyles.otpSection}>
                  <Text style={localStyles.label}>Enter OTP</Text>
                  <View style={{ position: 'relative' }}>
                    <TouchableOpacity 
                      style={localStyles.otpBoxesContainer}
                      activeOpacity={1}
                      onPress={() => otpInputRef.current?.focus()}
                    >
                      {renderOtpBoxes()}
                    </TouchableOpacity>
                    
                    {/* Real keyboard handler */}
                    <TextInput
                      ref={otpInputRef}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        opacity: 0.01,
                      }}
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otp}
                      onChangeText={(val) => {
                        const cleaned = val.replace(/[^0-9]/g, '');
                        setOtp(cleaned);
                      }}
                    />
                  </View>

                  {/* Resend Timer / Click text */}
                  <View style={{ marginTop: 16, alignItems: 'center' }}>
                    {otpTimer > 0 ? (
                      <Text style={localStyles.timerText}>Resend OTP in {formatTimer(otpTimer)}</Text>
                    ) : (
                      <TouchableOpacity onPress={handleResendOtp} disabled={loading}>
                        <Text style={localStyles.resendText}>Resend OTP</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {/* Spam Callout Box */}
                <View style={localStyles.spamCallout}>
                  <MaterialCommunityIcons name="shield-check-outline" size={20} color="#0d9488" style={{ marginRight: 8, marginTop: 2 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={localStyles.spamCalloutTitle}>Didn't receive the code?</Text>
                    <Text style={localStyles.spamCalloutText}>
                      Check your spam folder or resend the code.
                    </Text>
                  </View>
                </View>

                {/* Continue Button */}
                {loading ? (
                  <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 24 }} />
                ) : (
                  <TouchableOpacity 
                    style={[localStyles.primaryButton, otp.length < 6 && localStyles.buttonDisabled]} 
                    onPress={handleVerifyOtp}
                    disabled={otp.length < 6}
                  >
                    <Text style={localStyles.buttonText}>Continue</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              // STEP 3: RESET PASSWORD
              <View style={localStyles.formCard}>
                
                {/* Illustration placeholder */}
                <View style={localStyles.illustrationContainer}>
                  <View style={localStyles.illustrationCircle}>
                    <MaterialCommunityIcons name="shield-lock-outline" size={54} color={Colors.primary} />
                  </View>
                </View>

                <Text style={localStyles.welcomeText}>Create new password</Text>
                <Text style={localStyles.cardSubtitle}>Enter your new password below.</Text>

                {/* New Password */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>New Password</Text>
                  <View style={localStyles.inputWrapper}>
                    <MaterialCommunityIcons name="lock-outline" size={20} color={Colors.primary} style={localStyles.inputIcon} />
                    <TextInput 
                      style={localStyles.input}
                      placeholder="Enter new password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showPassword}
                      value={password}
                      onChangeText={setPassword}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <MaterialCommunityIcons 
                        name={showPassword ? "eye-outline" : "eye-off-outline"} 
                        size={20} 
                        color="#64748B" 
                      />
                    </TouchableOpacity>
                  </View>

                  {/* Password rules check */}
                  <View style={localStyles.requirementsGrid}>
                    <View style={localStyles.requirementItem}>
                      <MaterialCommunityIcons 
                        name={hasMinLength ? "check-circle" : "checkbox-blank-circle-outline"} 
                        size={16} 
                        color={hasMinLength ? Colors.success : "#94A3B8"} 
                      />
                      <Text style={[localStyles.requirementText, hasMinLength && localStyles.requirementTextValid]}>
                        At least 8 characters
                      </Text>
                    </View>

                    <View style={localStyles.requirementItem}>
                      <MaterialCommunityIcons 
                        name={hasUppercase ? "check-circle" : "checkbox-blank-circle-outline"} 
                        size={16} 
                        color={hasUppercase ? Colors.success : "#94A3B8"} 
                      />
                      <Text style={[localStyles.requirementText, hasUppercase && localStyles.requirementTextValid]}>
                        One uppercase letter
                      </Text>
                    </View>

                    <View style={localStyles.requirementItem}>
                      <MaterialCommunityIcons 
                        name={hasNumber ? "check-circle" : "checkbox-blank-circle-outline"} 
                        size={16} 
                        color={hasNumber ? Colors.success : "#94A3B8"} 
                      />
                      <Text style={[localStyles.requirementText, hasNumber && localStyles.requirementTextValid]}>
                        One number
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Confirm Password */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Confirm New Password</Text>
                  <View style={localStyles.inputWrapper}>
                    <MaterialCommunityIcons name="lock-outline" size={20} color={Colors.primary} style={localStyles.inputIcon} />
                    <TextInput 
                      style={localStyles.input}
                      placeholder="Confirm new password"
                      placeholderTextColor="#94A3B8"
                      secureTextEntry={!showConfirmPassword}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <MaterialCommunityIcons 
                        name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} 
                        size={20} 
                        color="#64748B" 
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Reset Button */}
                {loading ? (
                  <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 24 }} />
                ) : (
                  <TouchableOpacity 
                    style={[
                      localStyles.primaryButton, 
                      (!password || !confirmPassword || password !== confirmPassword || !hasMinLength || !hasUppercase || !hasNumber) && localStyles.buttonDisabled
                    ]} 
                    onPress={handleResetPassword}
                    disabled={!password || !confirmPassword || password !== confirmPassword || !hasMinLength || !hasUppercase || !hasNumber}
                  >
                    <Text style={localStyles.buttonText}>Reset Password</Text>
                    <MaterialCommunityIcons name="shield-check" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
                  </TouchableOpacity>
                )}

                {/* Footer Login Link */}
                <View style={localStyles.loginLinkRow}>
                  <Text style={localStyles.loginLinkLabel}>Remember your password? </Text>
                  <TouchableOpacity onPress={onLoginPress}>
                    <Text style={localStyles.loginLink}>Log in</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    marginTop: 23,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    padding: 8,
  },
  stepsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  stepCircleCompleted: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  stepNumber: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
  stepNumberActive: {
    color: '#FFFFFF',
  },
  stepLabel: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '500',
  },
  stepLabelActive: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  stepConnector: {
    width: 32,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
  stepConnectorCompleted: {
    backgroundColor: Colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  formCard: {
    padding: 24,
  },
  illustrationContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  illustrationCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E6F4F2',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,168,150,0.1)',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primaryDark,
    textAlign: 'center',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textMain,
    marginBottom: 8,
  },
  emailInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    height: 52,
  },
  emailInput: {
    flex: 1,
    height: '100%',
    color: Colors.textMain,
    fontSize: 15,
    paddingVertical: 0,
  },
  inlineButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
  },
  inlineButtonDisabled: {
    borderColor: '#CBD5E1',
  },
  inlineButtonText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  infoCallout: {
    flexDirection: 'row',
    backgroundColor: '#F4FAF9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,168,150,0.06)',
    padding: 12,
    marginBottom: 28,
  },
  calloutText: {
    flex: 1,
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 8,
    elevation: 2,
  },
  buttonDisabled: {
    backgroundColor: '#CBD5E1',
    elevation: 0,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  loginLinkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 28,
  },
  loginLinkLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  loginLink: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  otpSection: {
    marginTop: 8,
    marginBottom: 20,
  },
  otpBoxesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
    gap: 8,
  },
  otpBox: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFocused: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  otpBoxFilled: {
    borderColor: Colors.primaryDark,
    borderWidth: 1,
  },
  otpBoxText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textMain,
  },
  timerText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  resendText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'center',
  },
  spamCallout: {
    flexDirection: 'row',
    backgroundColor: '#F0FDFA',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CCFBF1',
    padding: 12,
    marginBottom: 28,
  },
  spamCalloutTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#115e59',
  },
  spamCalloutText: {
    fontSize: 12,
    color: '#134e4a',
    marginTop: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    color: Colors.textMain,
    fontSize: 15,
    paddingVertical: 0,
  },
  requirementsGrid: {
    marginTop: 12,
    gap: 6,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  requirementText: {
    fontSize: 12,
    color: '#94A3B8',
  },
  requirementTextValid: {
    color: Colors.success,
    fontWeight: '500',
  },
});
