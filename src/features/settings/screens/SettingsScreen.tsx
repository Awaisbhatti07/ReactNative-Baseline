/**
 * SettingsScreen.tsx  (UPDATED — passes showMenuButton: true to PlaceholderScreen)
 *
 * Settings is a tab-root screen — it should show the ☰ menu button.
 */
import React from 'react';
import PlaceholderScreen               from '@/features/shared/PlaceholderScreen';
import type { SettingsStackScreenProps } from '@/navigation/types';

type Props = SettingsStackScreenProps<'Settings'>;

export default function SettingsScreen(_props: Props) {
  return <PlaceholderScreen title="Settings" showMenuButton />;
}
