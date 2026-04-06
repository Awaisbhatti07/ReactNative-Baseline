/**
 * TabStacks.tsx
 * Each tab owns its own NativeStack so the back-stack of each tab is preserved
 * independently when the user switches between tabs.
 *
 * Navigation patterns:
 *   Within a tab    → navigation.navigate('ContractDetail', { contractId, businessPartnerId })
 *   Above tabs      → navigation.navigate('Notifications') / navigate('Modal', { title, content })
 *   Switch tab      → navigation.navigate('ProfileTab')
 *
 * To add a screen to a tab: extend the matching ParamList in types.ts,
 * import the component, and add a <Stack.Screen> entry below.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type {
  HomeStackParamList,
  ProfileStackParamList,
  SettingsStackParamList,
} from './types';

import HomeScreen           from '@/features/home/screens/HomeScreen';
import ContractDetailScreen from '@/features/home/screens/ContractDetailScreen';
import ProfileScreen        from '@/features/profile/screens/ProfileScreen';
import SettingsScreen       from '@/features/settings/screens/SettingsScreen';

// ─── Home tab ─────────────────────────────────────────────────────────────────

const HomeStack = createNativeStackNavigator<HomeStackParamList>();

export function HomeTabStack() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <HomeStack.Screen name="Home"           component={HomeScreen} />
      <HomeStack.Screen name="ContractDetail" component={ContractDetailScreen} />
    </HomeStack.Navigator>
  );
}

// ─── Profile tab ──────────────────────────────────────────────────────────────

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileTabStack() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
    </ProfileStack.Navigator>
  );
}

// ─── Settings tab ─────────────────────────────────────────────────────────────

const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsTabStack() {
  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <SettingsStack.Screen name="Settings" component={SettingsScreen} />
    </SettingsStack.Navigator>
  );
}
