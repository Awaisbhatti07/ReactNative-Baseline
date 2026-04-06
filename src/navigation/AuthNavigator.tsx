/**
 * AuthNavigator.tsx
 * Stack navigator for all pre-authentication screens.
 *
 * Flows:
 *   Register        → Login → Register → OTP (purpose: 'register')
 *   Forgot password → Login → ForgotPassword → OTP (purpose: 'forgotPassword') → ResetPassword
 *   Login success   → useLogin sets isLoggedIn = true → RootNavigator shows App automatically.
 *
 * To add a new auth screen: add its route to AuthStackParamList in types.ts,
 * import the component below, and register it as a <Stack.Screen>.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthStackParamList }     from './types';

import LoginScreen          from '@/features/auth/screens/LoginScreen';
import RegisterScreen       from '@/features/auth/screens/RegisterScreen';
import ForgotPasswordScreen from '@/features/auth/screens/ForgotPasswordScreen';
import OTPScreen            from '@/features/auth/screens/OTPScreen';
import ResetPasswordScreen  from '@/features/auth/screens/ResetPasswordScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false, animation: 'slide_from_right', gestureEnabled: true }}
    >
      <Stack.Screen name="Login"          component={LoginScreen} />
      <Stack.Screen name="Register"       component={RegisterScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      {/* Swipe-back is disabled on OTP — the user must complete code entry first. */}
      <Stack.Screen name="OTP"            component={OTPScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="ResetPassword"  component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
}
