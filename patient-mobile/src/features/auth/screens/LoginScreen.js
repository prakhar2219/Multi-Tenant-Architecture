import React, { useState } from 'react';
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
  Image 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from '../../../theme/styles';
import { Colors } from '../../../theme/colors';

export default function LoginScreen({ 
  clinicCode, 
  setClinicCode, 
  email, 
  setEmail, 
  password, 
  setPassword, 
  loading, 
  onLogin,
  onDemoLogin,
  onSignUpPress,
  onForgotPasswordPress
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <SafeAreaView style={styles.authContainer}>
      <StatusBar hidden={true} />
      
      {/* Background shapes & decorations */}
      <View style={styles.bgDecorCircle1} />
      <View style={styles.bgDecorCircle2} />
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView 
            contentContainerStyle={styles.authScrollContent} 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Top Brand Logo Section */}
            <View style={styles.brandContainer}>
              <Image 
                source={require('../../../../assets/logo.png')} 
                style={styles.logoImage} 
                resizeMode="contain" 
              />
            </View>

            {/* Form Card Container */}
            <View style={styles.authCard}>
              <Text style={styles.welcomeText}>Welcome Back!</Text>
              <Text style={styles.cardSubtitle}>Login to manage your health and appointments</Text>

              {/* Clinic Code Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Clinic Code</Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons name="office-building" size={20} color={Colors.primary} style={styles.inputIcon} />
                  <TextInput 
                    style={styles.input}
                    placeholder="e.g. APEX01"
                    placeholderTextColor="#94A3B8"
                    value={clinicCode}
                    onChangeText={setClinicCode}
                    autoCapitalize="characters"
                  />
                </View>
              </View>

              {/* Email Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email or Phone Number</Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons name="email-outline" size={20} color={Colors.primary} style={styles.inputIcon} />
                  <TextInput 
                    style={styles.input}
                    placeholder="Enter your email or phone number"
                    placeholderTextColor="#94A3B8"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              {/* Password Field */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons name="lock-outline" size={20} color={Colors.primary} style={styles.inputIcon} />
                  <TextInput 
                    style={styles.input}
                    placeholder="Enter your password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                    <MaterialCommunityIcons 
                      name={showPassword ? "eye-outline" : "eye-off-outline"} 
                      size={20} 
                      color="#64748B" 
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Forgot Password Link */}
              <TouchableOpacity 
                style={styles.forgotPasswordContainer}
                onPress={onForgotPasswordPress}
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              {/* Login Button */}
              {loading ? (
                <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 24 }} />
              ) : (
                <TouchableOpacity style={styles.primaryButton} onPress={onLogin}>
                  <Text style={styles.buttonText}>Login</Text>
                  <MaterialCommunityIcons name="arrow-right" size={20} color={Colors.white} style={styles.buttonIcon} />
                </TouchableOpacity>
              )}

              {/* Demo Patient Login Section */}
              <View style={{ marginTop: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 12 }}>
                  <View style={{ flex: 1, height: 1, backgroundColor: '#E2E8F0' }} />
                  <Text style={{ 
                    fontSize: 11, 
                    fontWeight: '700', 
                    color: '#94A3B8', 
                    marginHorizontal: 10,
                    letterSpacing: 0.8
                  }}>
                    OR DEMO PATIENT LOGIN
                  </Text>
                  <View style={{ flex: 1, height: 1, backgroundColor: '#E2E8F0' }} />
                </View>

                {/* Demo User 1: Prakhar */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  disabled={loading}
                  onPress={() => onDemoLogin && onDemoLogin('APEX01', 'prakhar@apex.com', 'prakhar123')}
                  style={{
                    backgroundColor: '#F0FDF4',
                    borderWidth: 1.5,
                    borderColor: '#86EFAC',
                    borderRadius: 12,
                    padding: 12,
                    marginBottom: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    elevation: 1,
                    shadowColor: '#10B981',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.08,
                    shadowRadius: 4
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <View style={{ 
                      width: 38, 
                      height: 38, 
                      borderRadius: 19, 
                      backgroundColor: '#DCFCE7', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      marginRight: 12
                    }}>
                      <MaterialCommunityIcons name="account-check" size={22} color="#15803D" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: '#166534' }}>
                          Prakhar
                        </Text>
                        <View style={{ 
                          backgroundColor: '#BBF7D0', 
                          paddingHorizontal: 6, 
                          paddingVertical: 2, 
                          borderRadius: 6, 
                          marginLeft: 6 
                        }}>
                          <Text style={{ fontSize: 10, fontWeight: '800', color: '#15803D' }}>APEX01</Text>
                        </View>
                      </View>
                      <Text style={{ fontSize: 11, color: '#4B5563', marginTop: 2 }}>
                        prakhar@apex.com
                      </Text>
                    </View>
                  </View>
                  <View style={{ 
                    backgroundColor: '#15803D', 
                    paddingHorizontal: 10, 
                    paddingVertical: 5, 
                    borderRadius: 8 
                  }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Demo Login</Text>
                  </View>
                </TouchableOpacity>

                {/* Demo User 2: Robert Downey */}
                <TouchableOpacity
                  activeOpacity={0.7}
                  disabled={loading}
                  onPress={() => onDemoLogin && onDemoLogin('APEX01', 'patient1@apex.com', 'patient123')}
                  style={{
                    backgroundColor: '#F8FAFC',
                    borderWidth: 1,
                    borderColor: '#CBD5E1',
                    borderRadius: 12,
                    padding: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <View style={{ 
                      width: 34, 
                      height: 34, 
                      borderRadius: 17, 
                      backgroundColor: '#E2E8F0', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      marginRight: 10
                    }}>
                      <MaterialCommunityIcons name="account-outline" size={18} color="#475569" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '600', color: '#334155' }}>
                        Robert Downey (Patient 1)
                      </Text>
                      <Text style={{ fontSize: 10, color: '#64748B' }}>
                        patient1@apex.com
                      </Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: Colors.primary }}>
                    Use APEX01 →
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Sign Up Link */}
              <View style={styles.signUpContainer}>
                <Text style={styles.signUpLabel}>Don't have an account? </Text>
                <TouchableOpacity onPress={onSignUpPress}>
                  <Text style={styles.signUpLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
