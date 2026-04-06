/**
 * RootNavigator.tsx
 * Top-level navigator: Splash → Auth ↔ App.
 * Swaps between AuthNavigator and AppNavigator based on isLoggedIn from Zustand.
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@/theme/ThemeContext';
import { applyStatusBar } from '@/config/statusBar.config';
import { useSessionStore } from '@/network/store/sessionStore';
import { navigationRef } from './NavigationService';
import SplashScreen from '@/features/splash/SplashScreen';
import AuthNavigator from './AuthNavigator';
import AppNavigator from './AppNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { colors, isDark } = useTheme();
  const isLoggedIn = useSessionStore((s) => s.isLoggedIn);
  const isHydrated = useSessionStore((s) => s.isHydrated);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    applyStatusBar(isDark);
  }, [isDark]);

  useEffect(() => {
    if (isHydrated) {
      const timer = setTimeout(() => setShowSplash(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [isHydrated]);

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={{
        dark: isDark,
        colors: {
          primary: colors.primary,
          background: colors.bgBase,
          card: colors.bgCard,
          text: colors.textPrimary,
          border: colors.border,
          notification: colors.primary,
        },
        fonts: {
          regular: { fontFamily: 'Poppins-Regular', fontWeight: '400' },
          medium: { fontFamily: 'Poppins-Medium', fontWeight: '500' },
          bold: { fontFamily: 'Poppins-Bold', fontWeight: '700' },
          heavy: { fontFamily: 'Poppins-Bold', fontWeight: '700' },
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          navigationBarColor: colors.bgBase,
        }}
      >
        {showSplash ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : isLoggedIn ? (
          <Stack.Screen name="App" component={AppNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
