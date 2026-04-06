/**
 * tamagui.config.ts
 *
 * Central Tamagui configuration. Maps the existing design tokens (colors, spacing,
 * radius, text styles) into Tamagui's token + theme system so every component can
 * reference them via `$tokenName` shorthand props.
 *
 * Usage in components:
 *   <YStack backgroundColor="$bgCard" padding="$md" borderRadius="$lg" />
 *   <Text color="$textPrimary" fontSize="$body" fontFamily="$body" />
 */

import { createFont, createTamagui, createTokens } from 'tamagui';
import { Fonts } from '@/assets';

// ─── Tokens ───────────────────────────────────────────────────────────────────

const size = {
  0: 0,
  1: 4,
  2: 8,
  3: 16,
  4: 24,
  5: 32,
  6: 48,
  true: 16,
} as const;

const space = {
  0: 0,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  true: 16,
} as const;

const radiusTokens = {
  0: 0,
  sm: 6,
  md: 10,
  lg: 16,
  full: 9999,
  true: 10,
} as const;

const zIndex = {
  0: 0,
  1: 100,
  2: 200,
  3: 300,
  4: 400,
  5: 500,
} as const;

// ─── Fonts ────────────────────────────────────────────────────────────────────

const bodyFont = createFont({
  family: Fonts.regular,
  size: {
    1: 12,   // caption
    2: 14,   // small
    3: 16,   // body (default)
    4: 20,   // h3
    5: 24,   // h2
    6: 32,   // h1
    true: 16,
  },
  lineHeight: {
    1: 16,
    2: 20,
    3: 24,
    4: 28,
    5: 32,
    6: 40,
    true: 24,
  },
  weight: {
    1: '400',
    2: '500',
    3: '600',
    4: '700',
  },
  letterSpacing: {
    1: 0,
    2: 0,
    3: 0,
    4: -0.5,
    true: 0,
  },
  face: {
    400: { normal: Fonts.regular },
    500: { normal: Fonts.medium },
    600: { normal: Fonts.semiBold },
    700: { normal: Fonts.bold },
  },
});

const headingFont = createFont({
  family: Fonts.bold,
  size: {
    1: 16,
    2: 20,
    3: 24,
    4: 32,
    5: 40,
    6: 48,
    true: 24,
  },
  lineHeight: {
    1: 24,
    2: 28,
    3: 32,
    4: 40,
    5: 48,
    6: 56,
    true: 32,
  },
  weight: {
    1: '600',
    2: '700',
  },
  letterSpacing: {
    1: 0,
    2: -0.5,
    3: -1,
    true: 0,
  },
  face: {
    600: { normal: Fonts.semiBold },
    700: { normal: Fonts.bold },
  },
});

// ─── Color Tokens (shared base colors) ───────────────────────────────────────

const color = {
  // Brand
  primary:      '#10B981',
  primaryDark:  '#059669',
  primaryLight: '#34D399',
  white:        '#FFFFFF',
  black:        '#000000',
  transparent:  'transparent',
} as const;

const tokens = createTokens({
  size,
  space,
  radius: radiusTokens,
  zIndex,
  color,
});

// ─── Themes ───────────────────────────────────────────────────────────────────
// Mirror the existing Colors type from colors.ts exactly.

const lightTheme = {
  background: '#F8FAFC',
  color:      '#0F172A',

  // Brand
  primary:      '#10B981',
  primaryDark:  '#059669',
  primaryLight: '#34D399',

  // Backgrounds
  bgBase:      '#F8FAFC',
  bgCard:      '#FFFFFF',
  bgInput:     '#FFFFFF',
  bgNormal:    '#E5E7EB',
  bgHighlight: 'rgba(16, 185, 129, 0.08)',

  // Text
  textPrimary:     '#0F172A',
  textSecondary:   '#475569',
  textPlaceholder: '#94A3B8',
  textDisabled:    '#CBD5E1',
  textOnPrimary:   '#FFFFFF',

  // Segment Control
  segmentActiveText:   '#FFFFFF',
  segmentInactiveText: '#6B7280',

  // Borders
  border:      'rgba(0,0,0,0.10)',
  borderFocus: '#10B981',

  // Status
  success: '#059669',
  warning: '#D97706',
  error:   '#DC2626',
  info:    '#2563EB',

  // Icons
  icon:       '#64748B',
  iconSubtle: '#94A3B8',

  // Overlay
  overlay: 'rgba(15,23,42,0.50)',

  // Dropdown
  dropdownBorder:       'rgba(0,0,0,0.10)',
  dropdownSelectedBg:   'rgba(16, 185, 129, 0.08)',
  dropdownSelectedText: '#059669',
  dropdownSearchBg:     '#F8FAFC',
  dropdownSearchBorder: 'rgba(0,0,0,0.06)',
  dropdownDivider:      'rgba(0,0,0,0.05)',
  dropdownCheckboxBg:   '#FFFFFF',

  // Divider
  divider:     'rgba(0,0,0,0.10)',
  dividerText: '#94A3B8',

  // TextField
  inputBorder:         'rgba(0,0,0,0.20)',
  inputBorderFocus:    '#10B981',
  inputBorderError:    '#DC2626',
  inputBorderDisabled: '#E5E7EB',
  inputBgDisabled:     '#F8FAFC',
  inputLabelDefault:   '#6B7280',
  inputLabelFocus:     '#10B981',
  inputLabelError:     '#DC2626',
  inputSupportingText: '#6B7280',
  inputErrorText:      '#DC2626',

  // Shimmer
  shimmerBase:      '#E2E8F0',
  shimmerHighlight: '#F8FAFC',

  // Banner
  bannerSuccessBg:     '#E8F8F2',
  bannerSuccessBorder: '#A8DFC7',
  bannerInfoBg:        '#EAF0FD',
  bannerInfoBorder:    '#AABFF0',
  bannerWarningBg:     '#FEF9E7',
  bannerWarningBorder: '#F0D98A',
  bannerErrorBg:       '#FDECEC',
  bannerErrorBorder:   '#F0AAAA',
} as const;

const darkTheme = {
  background: '#0F172A',
  color:      '#F8FAFC',

  // Brand
  primary:      '#10B981',
  primaryDark:  '#059669',
  primaryLight: '#34D399',

  // Backgrounds
  bgBase:      '#0F172A',
  bgCard:      '#1E293B',
  bgInput:     '#1E293B',
  bgNormal:    '#334155',
  bgHighlight: 'rgba(16, 185, 129, 0.12)',

  // Text
  textPrimary:     '#F8FAFC',
  textSecondary:   '#94A3B8',
  textPlaceholder: '#64748B',
  textDisabled:    '#475569',
  textOnPrimary:   '#FFFFFF',

  // Segment Control
  segmentActiveText:   '#FFFFFF',
  segmentInactiveText: '#94A3B8',

  // Borders
  border:      'rgba(255,255,255,0.10)',
  borderFocus: '#10B981',

  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error:   '#EF4444',
  info:    '#3B82F6',

  // Icons
  icon:       '#94A3B8',
  iconSubtle: '#64748B',

  // Overlay
  overlay: 'rgba(0,0,0,0.75)',

  // Dropdown
  dropdownBorder:       'rgba(255,255,255,0.10)',
  dropdownSelectedBg:   'rgba(16, 185, 129, 0.15)',
  dropdownSelectedText: '#34D399',
  dropdownSearchBg:     '#0F172A',
  dropdownSearchBorder: 'rgba(255,255,255,0.08)',
  dropdownDivider:      'rgba(255,255,255,0.06)',
  dropdownCheckboxBg:   '#1E293B',

  // Divider
  divider:     'rgba(255,255,255,0.10)',
  dividerText: '#64748B',

  // TextField
  inputBorder:         'rgba(255,255,255,0.15)',
  inputBorderFocus:    '#10B981',
  inputBorderError:    '#EF4444',
  inputBorderDisabled: 'rgba(255,255,255,0.06)',
  inputBgDisabled:     '#0F172A',
  inputLabelDefault:   '#64748B',
  inputLabelFocus:     '#10B981',
  inputLabelError:     '#EF4444',
  inputSupportingText: '#64748B',
  inputErrorText:      '#EF4444',

  // Shimmer
  shimmerBase:      '#1E293B',
  shimmerHighlight: '#334155',

  // Banner
  bannerSuccessBg:     '#0D2E22',
  bannerSuccessBorder: '#1A5C3A',
  bannerInfoBg:        '#0D1B3E',
  bannerInfoBorder:    '#1A3A7A',
  bannerWarningBg:     '#2E1F05',
  bannerWarningBorder: '#5C3D0A',
  bannerErrorBg:       '#2E0D0D',
  bannerErrorBorder:   '#5C1A1A',
} as const;

// ─── Config ───────────────────────────────────────────────────────────────────

const tamaguiConfig = createTamagui({
  tokens,
  themes: {
    light: lightTheme,
    dark:  darkTheme,
  },
  fonts: {
    body:    bodyFont,
    heading: headingFont,
  },
  defaultFont: 'body',
});

export default tamaguiConfig;

// ─── Type augmentation ────────────────────────────────────────────────────────

export type AppConfig = typeof tamaguiConfig;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppConfig {}
}
