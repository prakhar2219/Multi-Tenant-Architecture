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
