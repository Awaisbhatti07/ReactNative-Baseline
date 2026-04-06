/**
 * AppNavigator.tsx
 * Post-authentication stack: MainTabs (wrapped in AppShell) + full-screen routes.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@/theme/ThemeContext';
import AppShell from './drawer/AppShell';
import MainTabNavigator from './MainTabNavigator';
import SettingsScreen from '@/features/settings/screens/SettingsScreen';
import QuotesScreen from '@/features/app/screens/QuotesScreen';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

function MainTabsWithShell() {
  return (
    <AppShell>
      <MainTabNavigator />
    </AppShell>
  );
}

export default function AppNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        navigationBarColor: colors.bgBase,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabsWithShell} />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Quotes"
        component={QuotesScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
