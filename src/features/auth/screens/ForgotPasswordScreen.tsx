/**
 * src/features/auth/screens/ForgotPasswordScreen.tsx
 * Navigate here from LoginScreen: navigation.navigate('ForgotPassword')
 */
import React from 'react';
import PlaceholderScreen from '@/features/shared/PlaceholderScreen';
import type { AuthScreenProps } from '@/navigation/types';

export default function ForgotPasswordScreen({ navigation }: AuthScreenProps<'ForgotPassword'>) {
  return <PlaceholderScreen title="Forgot Password" />;
}
