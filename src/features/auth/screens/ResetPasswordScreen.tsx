/**
 * src/features/auth/screens/ResetPasswordScreen.tsx
 * Navigate here after OTP:
 *   navigation.navigate('ResetPassword', { destination: '+92-300-0000000' })
 */
import React from 'react';
import PlaceholderScreen   from '@/features/shared/PlaceholderScreen';
import type { AuthScreenProps } from '@/navigation/types';

type Props = AuthScreenProps<'ResetPassword'>;

export default function ResetPasswordScreen({ navigation, route }: Props) {
  return <PlaceholderScreen title="Reset Password" />;
}