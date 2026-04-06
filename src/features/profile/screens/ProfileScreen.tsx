/**
 * ProfileScreen.tsx  (UPDATED — passes showMenuButton: true to PlaceholderScreen)
 *
 * Profile is a tab-root screen — it should show the ☰ menu button.
 */
import React from 'react';
import PlaceholderScreen              from '@/features/shared/PlaceholderScreen';
import type { ProfileStackScreenProps } from '@/navigation/types';

type Props = ProfileStackScreenProps<'Profile'>;

export default function ProfileScreen(_props: Props) {
  return <PlaceholderScreen title="Profile" showMenuButton />;
}
