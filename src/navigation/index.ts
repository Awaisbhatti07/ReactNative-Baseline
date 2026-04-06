/**
 * navigation/index.ts
 * Barrel export for the navigation layer.
 */

// ─── Navigators ──────────────────────────────────────────────────────────────

export { default as RootNavigator } from './RootNavigator';
export { default as AuthNavigator } from './AuthNavigator';
export { default as AppNavigator } from './AppNavigator';
export { default as MainTabNavigator } from './MainTabNavigator';

// ─── Tab Stacks ──────────────────────────────────────────────────────────────

export {
  HomeTabStack,
  RecipesTabStack,
  PostsTabStack,
  TodosTabStack,
  ProfileTabStack,
} from './TabStacks';

// ─── Navigation Service ─────────────────────────────────────────────────────

export { NavigationService, navigationRef } from './NavigationService';

// ─── Drawer ──────────────────────────────────────────────────────────────────

export { DrawerProvider, useDrawer } from './drawer/DrawerContext';
export { HeaderProvider, useHeaderConfig } from './drawer/HeaderContext';
export type { HeaderOptions, HeaderRightIcon } from './drawer/HeaderContext';
export { default as AppShell } from './drawer/AppShell';
export { default as AppHeader } from './drawer/AppHeader';
export { default as SideDrawer } from './drawer/SideDrawer';

// ─── Types ───────────────────────────────────────────────────────────────────

export type {
  RootStackParamList,
  AuthStackParamList,
  AppStackParamList,
  MainTabParamList,
  HomeStackParamList,
  RecipesStackParamList,
  PostsStackParamList,
  TodosStackParamList,
  ProfileStackParamList,
  RootStackScreenProps,
  AuthStackScreenProps,
  AppStackScreenProps,
  HomeStackScreenProps,
  RecipesStackScreenProps,
  PostsStackScreenProps,
  TodosStackScreenProps,
  ProfileStackScreenProps,
  SettingsStackScreenProps,
} from './types';

// ─── Typed Hooks ─────────────────────────────────────────────────────────────

export {
  useAppNavigation,
  useAuthNavigation,
  useHomeNavigation,
  useRecipesNavigation,
  usePostsNavigation,
  useTodosNavigation,
  useProfileNavigation,
} from './types';
