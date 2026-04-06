/**
 * Card.tsx
 * Reusable themed card container with border, background, and shadow.
 *
 * Usage:
 *   <Card>…content…</Card>
 *   <Card shadow="sm" style={{ marginBottom: 16 }}>…</Card>
 */

import React from 'react';
import { type ViewStyle, type StyleProp } from 'react-native';
import { YStack } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  /** Shadow intensity. Default 'md'. */
  shadow?: 'sm' | 'md' | 'lg';
  /** Override theme card background. */
  backgroundColor?: string;
  /** Override theme border color. */
  borderColor?: string;
  /** Override border width. Default 1. */
  borderWidth?: number;
  /** Override border radius. Falls back to theme radius.lg. */
  borderRadius?: number;
  /** Override inner padding. Default 16. */
  padding?: number;
  /** Extra styles merged after the card base styles. */
  style?: StyleProp<ViewStyle>;
}

function CardInner({
  children,
  shadow = 'md',
  backgroundColor,
  borderColor,
  borderWidth = 1,
  borderRadius: borderRadiusProp,
  padding = 16,
  style,
}: CardProps) {
  const { colors, radius, shadows } = useTheme();

  return (
    <YStack
      backgroundColor={backgroundColor ?? colors.bgCard}
      borderRadius={borderRadiusProp ?? radius.lg}
      borderColor={borderColor ?? colors.border}
      borderWidth={borderWidth}
      padding={padding}
      {...shadows[shadow]}
      style={style}
    >
      {children}
    </YStack>
  );
}

export const Card = React.memo(CardInner);
