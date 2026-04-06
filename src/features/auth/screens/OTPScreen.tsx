/**
 * src/features/auth/screens/OTPScreen.tsx
 * Navigate here:
 *   navigation.navigate('OTP', { destination: '+92-300-0000000', purpose: 'forgotPassword' })
 *   navigation.navigate('OTP', { destination: 'user@email.com', purpose: 'register' })
 */
import React from 'react';
import PlaceholderScreen   from '@/features/shared/PlaceholderScreen';
import type { AuthScreenProps } from '@/navigation/types';

type Props = AuthScreenProps<'OTP'>;

export default function OTPScreen({ navigation, route }: Props) {
  return <PlaceholderScreen title="OTP Verification" />;
}