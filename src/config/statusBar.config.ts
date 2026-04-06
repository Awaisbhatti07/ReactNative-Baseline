/**
 * statusBar.config.ts
 * Centralized StatusBar and Android system-bar configuration.
 *
 * Controls the appearance of the system StatusBar (top) and Android navigation
 * bar (bottom) from a single place. Every screen inherits these defaults through
 * RootNavigator — no per-screen StatusBar configuration is needed.
 *
 * To override for a specific screen (e.g. a fullscreen media viewer):
 *   import { StatusBar } from 'react-native';
 *   useFocusEffect(() => { StatusBar.setBarStyle('light-content'); });
 *
 * Android navigation bar color is set via `navigationBarColor` on the native
 * <Stack.Screen> options — React Navigation passes it to the Android window.
 */

import { Platform, StatusBar } from 'react-native';

// ─── StatusBar defaults ───────────────────────────────────────────────────────

export interface StatusBarConfig {
  /** barStyle when light theme is active (dark icons on light background) */
  lightStyle: 'dark-content' | 'light-content';
  /** barStyle when dark theme is active (light icons on dark background) */
  darkStyle:  'dark-content' | 'light-content';
  /** StatusBar background for Android — iOS uses translucent by default */
  androidLightBackground: string;
  androidDarkBackground:  string;
  /** Whether the StatusBar is translucent on Android (content draws behind it) */
  translucent: boolean;
}

export const STATUS_BAR_CONFIG: StatusBarConfig = {
  lightStyle:             'dark-content',
  darkStyle:              'light-content',
  androidLightBackground: '#F8FAFC',  // matches light bgBase
  androidDarkBackground:  '#0F172A',  // matches dark bgBase
  translucent:            true,
};

// ─── Android bottom navigation bar ───────────────────────────────────────────

export const ANDROID_NAV_BAR = {
  lightColor: '#F8FAFC',
  darkColor:  '#0F172A',
} as const;

// ─── Imperative helpers ───────────────────────────────────────────────────────

/**
 * Apply the correct StatusBar style for the current theme.
 * Call once in RootNavigator when the theme changes.
 */
export function applyStatusBar(isDark: boolean): void {
  const barStyle = isDark ? STATUS_BAR_CONFIG.darkStyle : STATUS_BAR_CONFIG.lightStyle;
  StatusBar.setBarStyle(barStyle, true);

  if (Platform.OS === 'android') {
    StatusBar.setTranslucent(STATUS_BAR_CONFIG.translucent);
    StatusBar.setBackgroundColor(
      isDark ? STATUS_BAR_CONFIG.androidDarkBackground : STATUS_BAR_CONFIG.androidLightBackground,
    );
  }
}
