/*
 * Badge
 *
 * Small notification count indicator, typically overlaid on an icon or avatar.
 * Fully decoupled — size, colors, positioning, font are all injectable.
 *
 * Usage:
 *   <Badge count={5} />
 *   <Badge count={99} maxCount={99} />
 *   <Badge dot />
 *   <Badge count={3} backgroundColor="#EF4444" textColor="#FFF" />
 */

import React from 'react';
import { ViewStyle, TextStyle, StyleProp } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface BadgeProps {
  /** Numeric count to display. Ignored when `dot` is true */
  count?: number;
  /** Maximum count before showing "99+". Default: 99 */
  maxCount?: number;
  /** Show a small dot instead of a count */
  dot?: boolean;
  /** Dot diameter. Default: 8 */
  dotSize?: number;
  /** Minimum badge diameter for count mode. Default: 20 */
  size?: number;
  /** Background color. Default: colors.error */
  backgroundColor?: string;
  /** Text color. Default: '#FFFFFF' */
  textColor?: string;
  /** Font size. Default: 11 */
  fontSize?: number;
  /** Font family */
  fontFamily?: string;
  /** Horizontal padding for count badges. Default: 5 */
  paddingHorizontal?: number;
  /** Border width (useful for outline on dark backgrounds). Default: 0 */
  borderWidth?: number;
  /** Border color */
  borderColor?: string;
  /** Additional style for the badge container */
  style?: StyleProp<ViewStyle>;
  /** Additional style for the count text */
  textStyle?: StyleProp<TextStyle>;
  /** Hide the badge when count is 0. Default: true */
  hideZero?: boolean;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const Badge = React.memo<BadgeProps>(function Badge({
  count = 0,
  maxCount = 99,
  dot = false,
  dotSize = 8,
  size = 20,
  backgroundColor,
  textColor,
  fontSize = 11,
  fontFamily,
  paddingHorizontal = 5,
  borderWidth = 0,
  borderColor,
  style,
  textStyle,
  hideZero = true,
}) {
  const { colors } = useTheme();

  if (!dot && hideZero && count <= 0) return null;

  const resolvedBg = backgroundColor ?? colors.error;
  const resolvedTextColor = textColor ?? colors.textOnPrimary;
  const resolvedBorderColor = borderColor ?? colors.bgCard;

  if (dot) {
    return (
      <YStack
        width={dotSize}
        height={dotSize}
        borderRadius={dotSize / 2}
        backgroundColor={resolvedBg}
        borderWidth={borderWidth}
        borderColor={resolvedBorderColor}
        style={style}
      />
    );
  }

  const displayText = count > maxCount ? `${maxCount}+` : `${count}`;

  return (
    <YStack
      minWidth={size}
      height={size}
      borderRadius={size / 2}
      backgroundColor={resolvedBg}
      alignItems="center"
      justifyContent="center"
      paddingHorizontal={paddingHorizontal}
      borderWidth={borderWidth}
      borderColor={resolvedBorderColor}
      style={style}
    >
      <Text
        style={[
          {
            fontSize,
            color: resolvedTextColor,
            fontWeight: '700',
            textAlign: 'center',
            ...(fontFamily ? { fontFamily } : undefined),
          },
          textStyle,
        ]}
      >
        {displayText}
      </Text>
    </YStack>
  );
});
