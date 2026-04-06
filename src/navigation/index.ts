/**
 * navigation/index.ts
 * Barrel export for the navigation layer.
 *
 * Import from here when accessing navigation utilities from feature code:
 *   import { NavigationService, useHomeNavigation } from '@/navigation';
 *   import type { HomeStackScreenProps } from '@/navigation';
 */

// ─── Navigators ───────────────────────────────────────────────────────────────
export { default as RootNavigator }  from './RootNavigator';
export { default as AuthNavigator }  from './AuthNavigator';
export { default as AppNavigator }   from './AppNavigator';
export { default as MainTabNavigator } from './MainTabNavigator';
export { HomeTabStack, ProfileTabStack, SettingsTabStack } from './TabStacks';

// ─── Service ──────────────────────────────────────────────────────────────────
export { NavigationService, navigationRef } from './NavigationService';

// ─── Drawer ───────────────────────────────────────────────────────────────────
export { DrawerProvider, useDrawer }       from './drawer/DrawerContext';
export { HeaderProvider, useHeaderConfig } from './drawer/HeaderContext';
export { default as AppShell }             from './drawer/AppShell';
export { default as AppHeader }            from './drawer/AppHeader';
export { default as SideDrawer }           from './drawer/SideDrawer';

export type { HeaderOptions, HeaderRightIcon } from './drawer/HeaderContext';

// ─── Type-safe hooks ──────────────────────────────────────────────────────────
export {
  useRootNavigation,
  useAuthNavigation,
  useAppNavigation,
  useTabNavigation,
  useHomeNavigation,
  useProfileNavigation,
  useSettingsNavigation,
} from './types';

// ─── Param lists ──────────────────────────────────────────────────────────────
export type {
  RootStackParamList,
  AuthStackParamList,
  AppStackParamList,
  TabParamList,
  HomeStackParamList,
  ProfileStackParamList,
  SettingsStackParamList,
} from './types';

// ─── Screen props ─────────────────────────────────────────────────────────────
export type {
  RootScreenProps,
  AuthScreenProps,
  AppScreenProps,
  TabScreenProps,
  HomeStackScreenProps,
  ProfileStackScreenProps,
  SettingsStackScreenProps,
} from './types';
