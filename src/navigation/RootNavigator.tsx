/**
 * RootNavigator.tsx
 * Top-level navigator — decides which stack (Splash / Auth / App) is active.
 *
 * Flow:
 *   Splash → shown while session data is being hydrated from Keychain.
 *   Auth   → shown once hydration is done and no valid session exists.
 *   App    → shown once hydration is done and the user is logged in.
 *
 * Session hydration: NetworkProvider calls store.hydrate() on mount. We subscribe
 * to Zustand and treat the first state change as the "ready" signal. A 1 500 ms
 * minimum splash prevents a jarring instant transition on fast devices.
 * A fallback timer handles fresh installs where the store never changes.
 *
 * Login / logout: flipping isLoggedIn in Zustand is enough — React Navigation
 * swaps the active screen automatically. No imperative reset() call needed.
 *
 * StatusBar + Android nav bar:
 *   Configured centrally via applyStatusBar() from statusBar.config.ts.
 *   Reapplied whenever the theme changes (light ↔ dark).
 *   Android navigation bar color is set per-screen via navigationBarColor.
 */

import React, { useState, useEffect }        from 'react';
import { NavigationContainer }               from '@react-navigation/native';
import { createNativeStackNavigator }        from '@react-navigation/native-stack';
import { useSessionStore, selectIsLoggedIn } from '@/network/store/sessionStore';
import { useTheme }                          from '@/theme/ThemeContext';
import { applyStatusBar, ANDROID_NAV_BAR }   from '@/config/statusBar.config';
import { navigationRef }                     from './NavigationService';
import type { RootStackParamList }           from './types';

import SplashScreen  from '@/features/splash/SplashScreen';
import AuthNavigator from './AuthNavigator';
import AppNavigator  from './AppNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

const MIN_SPLASH_DURATION_MS = 1500;

export default function RootNavigator() {
  const isLoggedIn = useSessionStore(selectIsLoggedIn);
  const { isDark } = useTheme();
  const [isReady, setIsReady] = useState(false);

  // Apply centralized StatusBar + Android nav bar whenever the theme changes.
  useEffect(() => {
    applyStatusBar(isDark);
  }, [isDark]);

  useEffect(() => {
    const startTime = Date.now();

    // Fires once when hydrate() writes to the store. Keychain reads are async
    // so this triggers shortly after — remaining time tops up the min splash.
    const unsubscribe = useSessionStore.subscribe(() => {
      const elapsed   = Date.now() - startTime;
      const remaining = Math.max(0, MIN_SPLASH_DURATION_MS - elapsed);
      setTimeout(() => setIsReady(true), remaining);
      unsubscribe();
    });

    // Safety net: no stored session means the store never fires, so we fall
    // through after the minimum splash duration.
    const fallbackTimer = setTimeout(
      () => setIsReady(true),
      MIN_SPLASH_DURATION_MS + 500,
    );

    return () => {
      clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  // Android navigation bar color — matches theme background.
  const androidNavBarColor = isDark ? ANDROID_NAV_BAR.darkColor : ANDROID_NAV_BAR.lightColor;

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          navigationBarColor: androidNavBarColor,
        }}
      >

        {!isReady ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : !isLoggedIn ? (
          <Stack.Screen name="Auth" component={AuthNavigator} options={{ animation: 'fade' }} />
        ) : (
          <Stack.Screen name="App"  component={AppNavigator}  options={{ animation: 'fade' }} />
        )}

      </Stack.Navigator>
    </NavigationContainer>
  );
}
