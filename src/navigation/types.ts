/**
 * types.ts
 * Single source of truth for every route and its params in the app.
 *
 * Navigator tree:
 *   RootNavigator (NativeStack)
 *   ├── Splash
 *   ├── Auth (NativeStack)
 *   │   ├── Login, Register, ForgotPassword, OTP, ResetPassword
 *   └── App (NativeStack)
 *       ├── MainTabs (BottomTabs)
 *       │   ├── HomeTab    → Home, ContractDetail   ← tab bar VISIBLE
 *       │   ├── ProfileTab → Profile
 *       │   └── SettingsTab → Settings
 *       ├── Notifications
 *       ├── SearchResults
 *       ├── Modal
 *       ├── ContractDetailFullScreen   ← full-screen push, tab bar HIDDEN
 *       └── ContractDetailModal        ← slides up as modal, tab bar HIDDEN
 *
 * ContractDetail exists in TWO places intentionally:
 *   • Inside HomeTabStack  → tab bar stays, back goes to Home within the tab
 *   • ContractDetailFullScreen in AppStack → tab bar gone, full screen push
 *   • ContractDetailModal  in AppStack → tab bar gone, slides up as modal
 *   Same screen component (ContractDetailScreen) is reused for all three.
 */

import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp, NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp, BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp, CompositeScreenProps } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';

// ─── Param lists ──────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Splash: undefined;
  Auth:   NavigatorScreenParams<AuthStackParamList>;
  App:    NavigatorScreenParams<AppStackParamList>;
};

export type AuthStackParamList = {
  Login:          undefined;
  Register:       undefined;
  ForgotPassword: undefined;
  OTP: {
    destination: string;
    purpose: 'register' | 'forgotPassword';
  };
  ResetPassword: {
    destination: string;
  };
};

export type AppStackParamList = {
  MainTabs:      NavigatorScreenParams<TabParamList>;
  Notifications: undefined;
  SearchResults: { query: string };
  Modal:         { title: string; content: string };
  // ContractDetail registered here as TWO separate routes so HomeScreen can
  // choose the presentation style at call-time:
  ContractDetailFullScreen: { contractId: string; businessPartnerId: string };
  ContractDetailModal:      { contractId: string; businessPartnerId: string };
};

export type TabParamList = {
  HomeTab:     NavigatorScreenParams<HomeStackParamList>;
  ProfileTab:  NavigatorScreenParams<ProfileStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

export type HomeStackParamList = {
  Home:           undefined;
  ContractDetail: { contractId: string; businessPartnerId: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
};

export type SettingsStackParamList = {
  Settings: undefined;
};

// ─── Screen props ─────────────────────────────────────────────────────────────

export type RootScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AuthStackParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

export type AppScreenProps<T extends keyof AppStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<AppStackParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

export type TabScreenProps<T extends keyof TabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<TabParamList, T>,
    NativeStackScreenProps<RootStackParamList>
  >;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<TabParamList>,
      NativeStackScreenProps<RootStackParamList>
    >
  >;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<ProfileStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<TabParamList>,
      NativeStackScreenProps<RootStackParamList>
    >
  >;

export type SettingsStackScreenProps<T extends keyof SettingsStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<SettingsStackParamList, T>,
    CompositeScreenProps<
      BottomTabScreenProps<TabParamList>,
      NativeStackScreenProps<RootStackParamList>
    >
  >;

// ─── Typed navigation hooks ───────────────────────────────────────────────────

export function useRootNavigation() {
  return useNavigation<NativeStackNavigationProp<RootStackParamList>>();
}

export function useAuthNavigation() {
  return useNavigation<
    CompositeNavigationProp<
      NativeStackNavigationProp<AuthStackParamList>,
      NativeStackNavigationProp<RootStackParamList>
    >
  >();
}

export function useAppNavigation() {
  return useNavigation<
    CompositeNavigationProp<
      NativeStackNavigationProp<AppStackParamList>,
      NativeStackNavigationProp<RootStackParamList>
    >
  >();
}

export function useTabNavigation() {
  return useNavigation<
    CompositeNavigationProp<
      BottomTabNavigationProp<TabParamList>,
      NativeStackNavigationProp<RootStackParamList>
    >
  >();
}

export function useHomeNavigation() {
  return useNavigation<
    CompositeNavigationProp<
      NativeStackNavigationProp<HomeStackParamList>,
      CompositeNavigationProp<
        BottomTabNavigationProp<TabParamList>,
        NativeStackNavigationProp<RootStackParamList>
      >
    >
  >();
}

export function useProfileNavigation() {
  return useNavigation<
    CompositeNavigationProp<
      NativeStackNavigationProp<ProfileStackParamList>,
      CompositeNavigationProp<
        BottomTabNavigationProp<TabParamList>,
        NativeStackNavigationProp<RootStackParamList>
      >
    >
  >();
}

export function useSettingsNavigation() {
  return useNavigation<
    CompositeNavigationProp<
      NativeStackNavigationProp<SettingsStackParamList>,
      CompositeNavigationProp<
        BottomTabNavigationProp<TabParamList>,
        NativeStackNavigationProp<RootStackParamList>
      >
    >
  >();
}