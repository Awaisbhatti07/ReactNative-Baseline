/**
 * AppNavigator.tsx
 * Root navigator for the authenticated session — two layers:
 *
 *   1. Tab shell  — AppShell (header + drawer) wraps MainTabNavigator.
 *                   The bottom tab bar is visible on all tab screens.
 *
 *   2. Full-screen stack — pushed above tabs, hiding the tab bar.
 *                          Includes Notifications, SearchResults, Modal,
 *                          and two presentations of ContractDetailScreen.
 *
 * ContractDetailScreen is registered under two route names so HomeScreen can
 * choose the presentation style at the call site:
 *
 *   ContractDetailFullScreen → slides in from the right (standard push).
 *   ContractDetailModal      → slides up from the bottom (modal sheet).
 *
 * React Navigation reads presentation/animation from the <Stack.Screen>
 * options at registration time, not at navigate() time — registering the same
 * component twice is the only way to support both animations.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AppStackParamList }      from './types';

import AppShell             from './drawer/AppShell';
import MainTabNavigator     from './MainTabNavigator';
import NotificationsScreen  from '@/features/app/screens/NotificationsScreen';
import SearchResultsScreen  from '@/features/app/screens/SearchResultsScreen';
import ModalScreen          from '@/features/app/screens/ModalScreen';
import ContractDetailScreen from '@/features/home/screens/ContractDetailScreen';

const Stack = createNativeStackNavigator<AppStackParamList>();

/** Wraps the tab navigator inside AppShell to inject the header and side drawer. */
function TabShell() {
  return (
    <AppShell>
      <MainTabNavigator />
    </AppShell>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>

      {/* Tab shell — no transition animation when arriving from the login screen. */}
      <Stack.Screen
        name="MainTabs"
        component={TabShell}
        options={{ animation: 'none' }}
      />

      {/* Standard full-screen routes — tab bar is hidden on all of these. */}
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="SearchResults"
        component={SearchResultsScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Modal"
        component={ModalScreen}
        options={{ presentation: 'modal' }}
      />

      {/* ContractDetail — same component registered twice for different presentations. */}
      <Stack.Screen
        name="ContractDetailFullScreen"
        component={ContractDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="ContractDetailModal"
        component={ContractDetailScreen}
        options={{ presentation: 'modal' }}
      />

    </Stack.Navigator>
  );
}