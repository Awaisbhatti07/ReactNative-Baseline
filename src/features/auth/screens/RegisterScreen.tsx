/**
 * src/features/auth/screens/RegisterScreen.tsx
 * Navigate here from LoginScreen: navigation.navigate('Register')
 */
import React from 'react';
import PlaceholderScreen from '@/features/shared/PlaceholderScreen';
import type { AuthScreenProps } from '@/navigation/types';

export default function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  return <PlaceholderScreen title="Register" />;
}
