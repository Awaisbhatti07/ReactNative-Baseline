/*
 * tokens.ts
 *
 * All non-color design constants: spacing, border radius, text styles, and shadows.
 * Access these through useTheme() in components — never import them directly.
 *
 * How to add a new token:
 *   1. Add the value to the relevant object below.
 *   2. It becomes available via useTheme().spacing / .radius / .textStyles / .shadows automatically.
 */

import { Platform, ViewStyle } from 'react-native';
import { Fonts } from '@/assets';

// ── Spacing ───────────────────────────────────────────────────────────────────
// 8dp grid. Use these names everywhere — never raw numbers.
export const spacing = {
  xs:  4,
  sm:  8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl:48,
} as const;

// ── Border radius ─────────────────────────────────────────────────────────────
export const radius = {
  sm:   6,
  md:   10,
  lg:   16,
  full: 9999,
} as const;

// ── TextStyles ────────────────────────────────────────────────────────────────
export const textStyles = {
  h1:      { fontSize: 32, fontFamily: Fonts.bold,     lineHeight: 40 },
  h2:      { fontSize: 24, fontFamily: Fonts.bold,     lineHeight: 32 },
  h3:      { fontSize: 20, fontFamily: Fonts.semiBold,  lineHeight: 28 },
  body:    { fontSize: 16, fontFamily: Fonts.regular,  lineHeight: 24 },
  bodyMd:  { fontSize: 16, fontFamily: Fonts.medium,   lineHeight: 24 },
  small:   { fontSize: 14, fontFamily: Fonts.regular,  lineHeight: 20 },
  smallMd: { fontSize: 14, fontFamily: Fonts.medium,   lineHeight: 20 },
  caption: { fontSize: 12, fontFamily: Fonts.regular,  lineHeight: 16 },
  label:   { fontSize: 12, fontFamily: Fonts.semiBold,  lineHeight: 16 },
  button:  { fontSize: 16, fontFamily: Fonts.semiBold,  lineHeight: 24 },
} as const;

// ── Shadows ───────────────────────────────────────────────────────────────────
export const shadows = {
  sm: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius:  4 },
    android: { elevation: 2 },
  }) as ViewStyle,

  md: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius:  8 },
    android: { elevation: 4 },
  }) as ViewStyle,

  lg: Platform.select({
    ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.16, shadowRadius: 16 },
    android: { elevation: 8 },
  }) as ViewStyle,
} as const;