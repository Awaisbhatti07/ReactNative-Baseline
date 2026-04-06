/**
 * NotificationsScreen.tsx  (UPDATED — full-screen above tabs, owns its header)
 *
 * This screen lives OUTSIDE AppShell so it must manage its own safe-area top.
 * It hides the shared header (visible: false) because the AppShell isn't mounted
 * at this level — the setting is a no-op here but kept for consistency.
 */
import React from 'react';
import PlaceholderScreen from '@/features/shared/PlaceholderScreen';
import type { AppScreenProps } from '@/navigation/types';

type Props = AppScreenProps<'Notifications'>;

export default function NotificationsScreen(_props: Props) {
  // showMenuButton: false  ← this is a full-screen stack route above the shell
  return <PlaceholderScreen title="Notifications" showMenuButton={false} />;
}
