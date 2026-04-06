/**
 * NavigationService.ts
 * Imperative navigation helpers for use outside React components
 * (e.g. Axios interceptors, Zustand actions, push notification handlers).
 *
 * Inside a component, prefer useNavigation() or the typed hooks in types.ts.
 *
 * Login / logout navigation:
 *   Do NOT call resetToApp() after login or resetToAuth() after logout in the
 *   normal flow. RootNavigator watches isLoggedIn from Zustand and swaps stacks
 *   automatically — calling reset() before the target screen is mounted throws:
 *   "The action RESET was not handled by any navigator."
 *
 *   resetToApp() / resetToAuth() are only for edge cases where the history stack
 *   must be cleared AFTER the target screen is already mounted (e.g. deep links).
 */

import {
  createNavigationContainerRef,
  CommonActions,
  StackActions,
} from '@react-navigation/native';
import type { RootStackParamList } from './types';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/**
 * Guards all operations — returns true only when the navigation container is
 * mounted and ready to accept dispatches. Prevents crashes during splash
 * screen or when the app is booting up.
 */
function isReady(): boolean {
  return navigationRef.isReady();
}

export const NavigationService = {

  /** Whether the navigation container is mounted and ready to accept dispatches. */
  isReady,

  /** Navigate to any root-level route. */
  navigate<T extends keyof RootStackParamList>(name: T, params?: RootStackParamList[T]): void {
    if (isReady()) {
      navigationRef.dispatch(CommonActions.navigate({ name, params }));
    }
  },

  /** Reset the navigation state. Only call after the target screen is already mounted. */
  reset(state: Parameters<typeof CommonActions.reset>[0]): void {
    if (isReady()) {
      navigationRef.dispatch(CommonActions.reset(state));
    }
  },

  /** Clear the history stack and land on the Auth screen. */
  resetToAuth(): void {
    this.reset({ index: 0, routes: [{ name: 'Auth' }] });
  },

  /** Clear the history stack and land on the App screen. */
  resetToApp(): void {
    this.reset({ index: 0, routes: [{ name: 'App' }] });
  },

  /** Go back to the previous screen if one exists. Returns true if it navigated back. */
  goBack(): boolean {
    if (isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
      return true;
    }
    return false;
  },

  /** Whether the navigator can go back from the current screen. */
  canGoBack(): boolean {
    return isReady() && navigationRef.canGoBack();
  },

  /** Replace the current screen without adding an entry to the history stack. */
  replace<T extends keyof RootStackParamList>(name: T, params?: RootStackParamList[T]): void {
    if (isReady()) {
      navigationRef.dispatch(StackActions.replace(name, params));
    }
  },

  /** Push a screen onto the stack (allows duplicates — unlike navigate). */
  push<T extends keyof RootStackParamList>(name: T, params?: RootStackParamList[T]): void {
    if (isReady()) {
      navigationRef.dispatch(StackActions.push(name as string, params));
    }
  },

  /** Pop the top N screens from the stack. Defaults to 1. */
  pop(count: number = 1): void {
    if (isReady()) {
      navigationRef.dispatch(StackActions.pop(count));
    }
  },

  /** Pop the entire stack back to the first screen. */
  popToTop(): void {
    if (isReady()) {
      navigationRef.dispatch(StackActions.popToTop());
    }
  },

  /** Returns the name of the currently active route — useful for analytics. */
  getCurrentRoute(): string | undefined {
    return navigationRef.getCurrentRoute()?.name;
  },

  /** Returns the full route object (name + params) — useful for deep link handling. */
  getCurrentRouteParams(): { name?: string; params?: Record<string, unknown> } {
    if (!isReady()) return {};
    const route = navigationRef.getCurrentRoute();
    return { name: route?.name, params: route?.params as Record<string, unknown> | undefined };
  },
};
