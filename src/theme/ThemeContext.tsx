/*
 * ThemeContext.tsx
 *
 * Global theme provider that integrates Tamagui with the app's design system.
 * Wrap your app once with <ThemeProvider>, then call useTheme() from any
 * component to access colors, spacing, radius, text styles, shadows, and
 * the dark/light toggle.
 *
 * Tamagui components can also use `$tokenName` shorthand props directly:
 *   <YStack backgroundColor="$bgCard" padding="$md" borderRadius="$lg" />
 *
 * Legacy useTheme() hook remains fully backward-compatible:
 *   const { colors, spacing, radius, textStyles, shadows, isDark, toggle } = useTheme();
 */

import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { TamaguiProvider } from 'tamagui';
import tamaguiConfig       from './tamagui.config';
import { dark, light, Colors } from './colors';
import { spacing, radius, textStyles, shadows } from './constants';

// ─────────────────────────────────────────────────────────────
// Theme type
// ─────────────────────────────────────────────────────────────

type Theme = {
  colors:     Colors;
  spacing:    typeof spacing;
  radius:     typeof radius;
  textStyles: typeof textStyles;
  shadows:    typeof shadows;
  isDark:  boolean;
  toggle: () => void;
};

// ─────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────

const ThemeContext = createContext<Theme | null>(null);

// ─────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();

  const [userPick, setUserPick] = useState<'light' | 'dark' | null>(null);

  const isDark = userPick != null
    ? userPick === 'dark'
    : systemScheme === 'dark';

  const toggle = useCallback(() => setUserPick(isDark ? 'light' : 'dark'), [isDark]);

  const theme: Theme = useMemo(() => ({
    colors: isDark ? dark : light,
    spacing,
    radius,
    textStyles,
    shadows,
    isDark,
    toggle,
  }), [isDark, toggle]);

  return (
    <TamaguiProvider config={tamaguiConfig} defaultTheme={isDark ? 'dark' : 'light'}>
      <ThemeContext.Provider value={theme}>
        {children}
      </ThemeContext.Provider>
    </TamaguiProvider>
  );
}

// ─────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme() must be inside <ThemeProvider>');
  return ctx;
}