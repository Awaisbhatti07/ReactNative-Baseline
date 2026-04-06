/*
 * Chip
 *
 * Small selectable pill/tag element for filters, categories, or labels.
 * Fully decoupled — size, colors, border, icon, close button are all injectable.
 *
 * Usage:
 *   <Chip label="React Native" />
 *   <Chip label="Active" selected onPress={toggle} />
 *   <Chip label="Tag" onClose={() => removeTag()} />
 *   <Chip label="Custom" backgroundColor="#EFF6FF" textColor="#2563EB" />
 */

import React from 'react';
import { Pressable, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface ChipProps {
  /** Display text */
  label: string;
  /** Whether the chip is in a selected state */
  selected?: boolean;
  /** Called when the chip is tapped */
  onPress?: () => void;
  /** Called when the close icon is tapped — renders a close button when provided */
  onClose?: () => void;
  /** Element rendered before the label (icon, avatar, etc.) */
  left?: React.ReactNode;
  /** Height. Default: 32 */
  height?: number;
  /** Horizontal padding. Default: spacing.md */
  paddingHorizontal?: number;
  /** Gap between elements. Default: spacing.xs */
  gap?: number;
  /** Border radius. Default: height / 2 */
  borderRadius?: number;
  /** Background when not selected. Default: transparent */
  backgroundColor?: string;
  /** Background when selected. Default: colors.bgHighlight */
  selectedBackgroundColor?: string;
  /** Border width. Default: 1 */
  borderWidth?: number;
  /** Border color when not selected. Default: colors.border */
  borderColor?: string;
  /** Border color when selected. Default: colors.primary */
  selectedBorderColor?: string;
  /** Text color when not selected. Default: colors.textPrimary */
  textColor?: string;
  /** Text color when selected. Default: colors.primary */
  selectedTextColor?: string;
  /** Font size. Default: 13 */
  fontSize?: number;
  /** Font family */
  fontFamily?: string;
  /** Close button character. Default: '✕' */
  closeChar?: string;
  /** Close button font size. Default: 12 */
  closeFontSize?: number;
  /** Close button color. Default: same as text color */
  closeColor?: string;
  /** Whether the chip is disabled */
  disabled?: boolean;
  /** Opacity when disabled. Default: 0.5 */
  disabledOpacity?: number;
  /** Active opacity on press. Default: 0.7 */
  activeOpacity?: number;
  /** Additional style for the outer container */
  style?: StyleProp<ViewStyle>;
  /** Additional style for the label text */
  labelStyle?: StyleProp<TextStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const Chip = React.memo<ChipProps>(function Chip({
  label,
  selected = false,
  onPress,
  onClose,
  left,
  height = 32,
  paddingHorizontal,
  gap,
  borderRadius,
  backgroundColor,
  selectedBackgroundColor,
  borderWidth = 1,
  borderColor,
  selectedBorderColor,
  textColor,
  selectedTextColor,
  fontSize = 13,
  fontFamily,
  closeChar = '✕',
  closeFontSize = 12,
  closeColor,
  disabled = false,
  disabledOpacity = 0.5,
  activeOpacity = 0.7,
  style,
  labelStyle,
}) {
  const { colors, spacing } = useTheme();

  const resolvedBg = selected
    ? (selectedBackgroundColor ?? colors.bgHighlight)
    : (backgroundColor ?? 'transparent');
  const resolvedBorder = selected
    ? (selectedBorderColor ?? colors.primary)
    : (borderColor ?? colors.border);
  const resolvedTextColor = selected
    ? (selectedTextColor ?? colors.primary)
    : (textColor ?? colors.textPrimary);
  const resolvedRadius = borderRadius ?? height / 2;
  const resolvedPaddingH = paddingHorizontal ?? spacing.md;
  const resolvedGap = gap ?? spacing.xs;
  const resolvedCloseColor = closeColor ?? resolvedTextColor;

  const chipContent = (
    <XStack
      height={height}
      borderRadius={resolvedRadius}
      borderWidth={borderWidth}
      borderColor={resolvedBorder}
      backgroundColor={resolvedBg}
      alignItems="center"
      paddingHorizontal={resolvedPaddingH}
      gap={resolvedGap}
      style={style}
    >
      {left}
      <Text
        style={[
          {
            fontSize,
            color: resolvedTextColor,
            ...(fontFamily ? { fontFamily } : undefined),
          },
          labelStyle,
        ]}
      >
        {label}
      </Text>
      {onClose && (
        <Pressable onPress={onClose} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
          <Text style={{ fontSize: closeFontSize, color: resolvedCloseColor, fontWeight: '700' }}>
            {closeChar}
          </Text>
        </Pressable>
      )}
    </XStack>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => ({
          opacity: disabled ? disabledOpacity : pressed ? activeOpacity : 1,
        })}
      >
        {chipContent}
      </Pressable>
    );
  }

  return chipContent;
});
