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
  StyleSheet,
  Modal
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../../theme/colors';
import { apiFetch } from '../../../services/api';
import CustomPicker from '../../../components/common/CustomPicker';
import OtpSentScreen from './OtpSentScreen';

const fallbackMetadata = [
  {
    id: 'apollo_health',
    name: 'Apollo Health Group',
    clinics: [
      {
        id: '6a7c2714df7b1f6b6c3bf62d', // Matches Apex Physiotherapy in database
        name: 'Apollo Physiotherapy Center',
        code: 'APPC2534'
      },
      {
        id: '6a7c2714df7b1f6b6c3bf62f', // Matches BackInMotion Chiropractic in database
        name: 'BackInMotion Chiropractic',
        code: 'MOTION02'
      }
    ]
  }
];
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

export default function SignUpScreen({ onLoginPress, onSignUpSuccess }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showOtpSent, setShowOtpSent] = useState(false);

  // Form Metadata
  const [organizations, setOrganizations] = useState(fallbackMetadata);
  const [selectedOrg, setSelectedOrg] = useState(fallbackMetadata[0]);
  const [selectedClinic, setSelectedClinic] = useState(fallbackMetadata[0].clinics[0]);

  // Dropdown UI states
  const [orgPickerVisible, setOrgPickerVisible] = useState(false);
  const [clinicPickerVisible, setClinicPickerVisible] = useState(false);

  // Page 1 Form States
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  // Page 2 Form States
  const [fullName, setFullName] = useState('');
  const [phonePrefix, setPhonePrefix] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dob, setDob] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Date Picker States
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [tempDay, setTempDay] = useState('15');
  const [tempMonth, setTempMonth] = useState('08');
  const [tempYear, setTempYear] = useState('1990');

  // Refs
  const otpInputRef = useRef(null);
  const timerRef = useRef(null);

  // Fetch signup metadata from backend on mount
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const res = await apiFetch('/auth/signup-metadata');
        if (res && res.success && res.data && res.data.length > 0) {
          setOrganizations(res.data);
          setSelectedOrg(res.data[0]);
          if (res.data[0].clinics && res.data[0].clinics.length > 0) {
            setSelectedClinic(res.data[0].clinics[0]);
          }
        }
      } catch (err) {
        console.warn('Metadata fetch failed, using local mock data:', err.message);
      }
    };
    fetchMetadata();
  }, []);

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

  const handleNextStep1 = async () => {
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Please enter your email address.');
      return;
    }
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Validation Error', 'Please enter a valid email address.');
      return;
    }
    if (!password) {
      Alert.alert('Validation Error', 'Please enter a password.');
      return;
    }
    if (!hasMinLength || !hasUppercase || !hasNumber) {
      Alert.alert('Validation Error', 'Password does not meet the requirements.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Validation Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase()
        })
      });
      
      if (res && res.success) {
        setIsOtpSent(true);
        setOtpTimer(45);
        setOtp('');
        setShowOtpSent(true);
      } else {
        Alert.alert('Error', res.error || 'Failed to send OTP.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase()
        })
      });
      
      if (res && res.success) {
        setOtpTimer(45);
        setOtp('');
        Alert.alert('OTP Sent', 'A new 6-digit verification code has been sent to your email.');
        setTimeout(() => otpInputRef.current?.focus(), 200);
      } else {
        Alert.alert('Error', res.error || 'Failed to send OTP.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to connect to the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!email.trim() || otp.length < 6) {
      Alert.alert('Validation Error', 'Please enter the 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp
        })
      });

      if (res && res.success) {
        setIsEmailVerified(true);
        setStep(3);
      } else {
        Alert.alert('Verification Failed', res.error || 'Invalid OTP code.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to verify OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Password Requirement Checks
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const handleSignUp = async () => {
    if (!selectedClinic) {
      Alert.alert('Validation Error', 'Please select a clinic.');
      return;
    }
    if (!fullName.trim() || !phoneNumber.trim() || !dob.trim()) {
      Alert.alert('Validation Error', 'Please fill in all details.');
      return;
    }
    if (!agreeTerms) {
      Alert.alert('Validation Error', 'You must agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setLoading(true);
    try {
      const fullPhone = `${phonePrefix} ${phoneNumber.trim()}`;
      const res = await apiFetch('/auth/signup-patient', {
        method: 'POST',
        body: JSON.stringify({
          clinicId: selectedClinic.id,
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: fullPhone,
          dob: dob.trim(),
          password
        })
      });

      if (res && res.success && res.token) {
        Alert.alert('Account Created', 'Your account has been registered successfully!', [
          {
            text: 'Proceed',
            onPress: () => {
              onSignUpSuccess(res.token, res.user);
            }
          }
        ]);
      } else {
        Alert.alert('Signup Failed', res.error || 'Failed to create your account.');
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Server error during signup.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 3) {
      setStep(2);
    } else if (step === 2) {
      setStep(1);
    } else {
      onLoginPress();
    }
  };

  // Format resend timer
  const formatTimer = (secs) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const renderOtpBoxes = () => {
    const boxes = [];
    for (let i = 0; i < 6; i++) {
      const char = otp[i] || '';
      const isFocused = otp.length === i && isOtpSent;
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
            <Text style={[localStyles.stepLabel, step === 1 && localStyles.stepLabelActive]}>Security</Text>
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
            <Text style={[localStyles.stepLabel, step === 2 && localStyles.stepLabelActive]}>Verify</Text>
          </View>

          <View style={[localStyles.stepConnector, step > 2 && localStyles.stepConnectorCompleted]} />

          <View style={localStyles.stepItem}>
            <View style={[localStyles.stepCircle, step === 3 && localStyles.stepCircleActive]}>
              <Text style={[localStyles.stepNumber, step === 3 && localStyles.stepNumberActive]}>3</Text>
            </View>
            <Text style={[localStyles.stepLabel, step === 3 && localStyles.stepLabelActive]}>Info</Text>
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
              // PAGE 1: SECURITY (Credentials)
              <View style={localStyles.formCard}>
                <Text style={localStyles.welcomeText}>Create Your Account</Text>
                <Text style={localStyles.cardSubtitle}>Start by setting up your email and password credentials.</Text>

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
                  </View>
                </View>

                {/* Password */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Password</Text>
                  <View style={localStyles.inputWrapper}>
                    <MaterialCommunityIcons name="lock-outline" size={20} color={Colors.primary} style={localStyles.inputIcon} />
                    <TextInput 
                      style={localStyles.input}
                      placeholder="Create a password"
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

                  {/* Real-time Requirement Checks */}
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
                  <Text style={localStyles.label}>Confirm Password</Text>
                  <View style={localStyles.inputWrapper}>
                    <MaterialCommunityIcons name="lock-outline" size={20} color={Colors.primary} style={localStyles.inputIcon} />
                    <TextInput 
                      style={localStyles.input}
                      placeholder="Confirm your password"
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

                {/* Next Button */}
                {loading ? (
                  <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 24 }} />
                ) : (
                  <TouchableOpacity 
                    style={[localStyles.primaryButton, (!email || !password || password !== confirmPassword || !hasMinLength || !hasUppercase || !hasNumber) && localStyles.buttonDisabled]} 
                    onPress={handleNextStep1}
                    disabled={!email || !password || password !== confirmPassword || !hasMinLength || !hasUppercase || !hasNumber}
                  >
                    <Text style={localStyles.buttonText}>Next</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
                  </TouchableOpacity>
                )}

                {/* Already have account */}
                <View style={localStyles.loginLinkRow}>
                  <Text style={localStyles.loginLinkLabel}>Already have an account? </Text>
                  <TouchableOpacity onPress={onLoginPress}>
                    <Text style={localStyles.loginLink}>Log in</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : step === 2 ? (
              // PAGE 2: VERIFY EMAIL (OTP)
              <View style={localStyles.formCard}>
                <Text style={localStyles.welcomeText}>Verify Your Email</Text>
                <Text style={localStyles.cardSubtitle}>We have sent a 6-digit OTP code to {email}. Please enter it below.</Text>

                {/* OTP Input Fields */}
                <View style={localStyles.otpSection}>
                  <Text style={localStyles.label}>Enter Verification Code</Text>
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

                {/* Why verify email callout */}
                <View style={localStyles.securityCallout}>
                  <MaterialCommunityIcons name="shield-check-outline" size={20} color={Colors.primary} />
                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <Text style={localStyles.securityTitle}>Why verify email?</Text>
                    <Text style={localStyles.securitySubtitleText}>
                      It helps us keep your account secure and lets you recover your account easily.
                    </Text>
                  </View>
                </View>

                {/* Verify Button */}
                {loading ? (
                  <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 24 }} />
                ) : (
                  <TouchableOpacity 
                    style={[localStyles.primaryButton, otp.length < 6 && localStyles.buttonDisabled]} 
                    onPress={handleVerifyOtp}
                    disabled={otp.length < 6}
                  >
                    <Text style={localStyles.buttonText}>Verify Code</Text>
                    <MaterialCommunityIcons name="shield-check" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              // PAGE 3: CLINIC MAPPING & PATIENT DETAILS
              <View style={localStyles.formCard}>
                <Text style={localStyles.welcomeText}>Select Clinic & Profile</Text>
                <Text style={localStyles.cardSubtitle}>Complete your registration by selecting your clinic branch and entering profile info.</Text>

                {/* Organization Selection */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Select Organization</Text>
                  <TouchableOpacity 
                    style={localStyles.dropdownWrapper}
                    onPress={() => setOrgPickerVisible(true)}
                  >
                    <View style={localStyles.dropdownIconLeft}>
                      <MaterialCommunityIcons name="office-building" size={22} color={Colors.primary} />
                    </View>
                    <View style={localStyles.dropdownTextContainer}>
                      <Text style={localStyles.dropdownText}>{selectedOrg ? selectedOrg.name : 'Select organization'}</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-down" size={20} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                {/* Clinic Selection */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Select Clinic</Text>
                  <TouchableOpacity 
                    style={localStyles.dropdownWrapper}
                    onPress={() => setClinicPickerVisible(true)}
                  >
                    <View style={localStyles.dropdownIconLeft}>
                      <MaterialCommunityIcons name="hospital-building" size={22} color={Colors.primary} />
                    </View>
                    <View style={localStyles.dropdownTextContainer}>
                      <Text style={localStyles.dropdownText}>{selectedClinic ? selectedClinic.name : 'Select clinic'}</Text>
                      {selectedClinic && (
                        <Text style={localStyles.dropdownSubtext}>ID: {selectedClinic.code}</Text>
                      )}
                    </View>
                    <MaterialCommunityIcons name="chevron-down" size={20} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                {/* Don't see your clinic callout */}
                <View style={localStyles.infoCallout}>
                  <MaterialCommunityIcons name="information-outline" size={18} color={Colors.primary} />
                  <Text style={localStyles.infoCalloutText}>
                    Don't see your clinic? Please contact your clinic administrator.
                  </Text>
                </View>

                <View style={localStyles.divider} />

                <Text style={localStyles.sectionHeader}>Personal Information</Text>

                {/* Full Name */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Full Name</Text>
                  <View style={localStyles.inputWrapper}>
                    <MaterialCommunityIcons name="account-outline" size={20} color={Colors.primary} style={localStyles.inputIcon} />
                    <TextInput 
                      style={localStyles.input}
                      placeholder="Enter your full name"
                      placeholderTextColor="#94A3B8"
                      value={fullName}
                      onChangeText={setFullName}
                    />
                  </View>
                </View>

                {/* Phone Number */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Phone Number</Text>
                  <View style={localStyles.phoneWrapper}>
                    <TouchableOpacity style={localStyles.phonePrefix}>
                      <Text style={localStyles.phonePrefixText}>{phonePrefix}</Text>
                      <MaterialCommunityIcons name="chevron-down" size={14} color="#64748B" />
                    </TouchableOpacity>
                    <View style={localStyles.phoneInputWrapper}>
                      <MaterialCommunityIcons name="phone-outline" size={20} color={Colors.primary} style={{ marginRight: 6 }} />
                      <TextInput 
                        style={localStyles.input}
                        placeholder="Enter your phone number"
                        placeholderTextColor="#94A3B8"
                        keyboardType="phone-pad"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                      />
                    </View>
                  </View>
                </View>

                {/* Date of Birth */}
                <View style={localStyles.inputGroup}>
                  <Text style={localStyles.label}>Date of Birth</Text>
                  <TouchableOpacity 
                    style={localStyles.inputWrapper}
                    activeOpacity={0.8}
                    onPress={() => setDatePickerVisible(true)}
                  >
                    <MaterialCommunityIcons name="calendar-outline" size={20} color={Colors.primary} style={localStyles.inputIcon} />
                    <Text style={[localStyles.input, !dob && { color: '#94A3B8' }]}>
                      {dob || 'DD / MM / YYYY'}
                    </Text>
                    <MaterialCommunityIcons name="calendar-month-outline" size={20} color={Colors.primary} />
                  </TouchableOpacity>
                </View>

                {/* Terms and Privacy Checkbox */}
                <TouchableOpacity 
                  style={localStyles.checkboxRow}
                  activeOpacity={0.8}
                  onPress={() => setAgreeTerms(!agreeTerms)}
                >
                  <MaterialCommunityIcons 
                    name={agreeTerms ? "checkbox-marked" : "checkbox-blank-outline"} 
                    size={24} 
                    color={agreeTerms ? Colors.primary : "#94A3B8"} 
                  />
                  <Text style={localStyles.checkboxLabel}>
                    I agree to the <Text style={localStyles.linkText}>Terms of Service</Text> and <Text style={localStyles.linkText}>Privacy Policy</Text>
                  </Text>
                </TouchableOpacity>

                {/* Sign Up Button */}
                {loading ? (
                  <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 24 }} />
                ) : (
                  <TouchableOpacity 
                    style={[
                      localStyles.primaryButton, 
                      (!fullName || !phoneNumber || !dob || !agreeTerms || !selectedClinic) && localStyles.buttonDisabled
                    ]} 
                    onPress={handleSignUp}
                    disabled={!fullName || !phoneNumber || !dob || !agreeTerms || !selectedClinic}
                  >
                    <Text style={localStyles.buttonText}>Create Account</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {/* Picker Overlays */}
      <CustomPicker 
        visible={orgPickerVisible}
        title="Select Organization"
        options={organizations.map(o => o.name)}
        onSelect={(val) => {
          const orgObj = organizations.find(o => o.name === val);
          setSelectedOrg(orgObj);
          if (orgObj.clinics && orgObj.clinics.length > 0) {
            setSelectedClinic(orgObj.clinics[0]);
          }
          setOrgPickerVisible(false);
        }}
        onClose={() => setOrgPickerVisible(false)}
      />

      <CustomPicker 
        visible={clinicPickerVisible}
        title="Select Clinic"
        options={selectedOrg ? selectedOrg.clinics.map(c => c.name) : []}
        onSelect={(val) => {
          if (selectedOrg) {
            const clinicObj = selectedOrg.clinics.find(c => c.name === val);
            setSelectedClinic(clinicObj);
          }
          setClinicPickerVisible(false);
        }}
        onClose={() => setClinicPickerVisible(false)}
      />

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
                  <Text style={{ color: '#475569', fontWeight: '600' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={{ flex: 1, height: 48, borderRadius: 10, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' }}
                  onPress={() => {
                    setDob(`${tempDay}/${tempMonth}/${tempYear}`);
                    setDatePickerVisible(false);
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>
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
  welcomeText: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primaryDark,
    marginBottom: 8,
  },
  dropdownWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    minHeight: 58,
    paddingVertical: 10,
  },
  dropdownIconLeft: {
    marginRight: 10,
  },
  dropdownTextContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 8,
  },
  dropdownText: {
    color: Colors.textMain,
    fontSize: 15,
    fontWeight: '500',
  },
  dropdownSubtext: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },
  infoCallout: {
    flexDirection: 'row',
    backgroundColor: '#E6F4F2',
    borderWidth: 1,
    borderColor: 'rgba(0,168,150,0.1)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 16,
  },
  infoCalloutText: {
    flex: 1,
    color: '#00796B',
    fontSize: 12,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 16,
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
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  inlineButtonDisabled: {
    backgroundColor: '#CBD5E1',
  },
  inlineButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  otpSection: {
    marginTop: 16,
    marginBottom: 8,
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
    marginTop: 8,
  },
  resendText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  securityCallout: {
    flexDirection: 'row',
    backgroundColor: '#F4FAF9',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,168,150,0.06)',
    alignItems: 'flex-start',
    marginTop: 16,
    marginBottom: 24,
  },
  securityTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  securitySubtitleText: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 14,
    marginTop: 2,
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
  phoneWrapper: {
    flexDirection: 'row',
    gap: 8,
  },
  phonePrefix: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    height: 52,
    gap: 4,
  },
  phonePrefixText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textMain,
  },
  phoneInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    height: 52,
  },
  requirementsGrid: {
    marginTop: 10,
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
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
    gap: 8,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  linkText: {
    color: Colors.primary,
    fontWeight: '600',
  },
  loginLinkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginLinkLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  loginLink: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 14,
  }
});
