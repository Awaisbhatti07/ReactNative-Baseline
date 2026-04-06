/*
 * Checkbox
 *
 * Controlled checkbox with optional label. Supports checked, unchecked, and disabled states.
 * Fully decoupled — size, colors, border radius, label styles are all injectable.
 *
 * Usage:
 *   <Checkbox checked={isChecked} onChange={setIsChecked} label="Accept terms" />
 *   <Checkbox checked={true} disabled />
 *   <Checkbox checked={val} onChange={setVal} size={28} checkedColor="#10B981" />
 */

import React from 'react';
import { Pressable, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { XStack, YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface CheckboxProps {
  /** Whether the checkbox is checked */
  checked: boolean;
  /** Called when the user toggles the checkbox */
  onChange?: (checked: boolean) => void;
  /** Optional label displayed next to the checkbox */
  label?: string;
  /** Checkbox box size. Default: 22 */
  size?: number;
  /** Background color when checked. Default: colors.primary */
  checkedColor?: string;
  /** Background color when unchecked. Default: transparent */
  uncheckedColor?: string;
  /** Border color when unchecked. Default: colors.border */
  borderColor?: string;
  /** Border color when checked. Default: same as checkedColor */
  checkedBorderColor?: string;
  /** Border width. Default: 2 */
  borderWidth?: number;
  /** Border radius. Default: 4 */
  borderRadius?: number;
  /** Checkmark color. Default: '#FFFFFF' */
  checkmarkColor?: string;
  /** Checkmark font size. Default: size * 0.6 */
  checkmarkFontSize?: number;
  /** Gap between checkbox and label. Default: spacing.sm */
  gap?: number;
  /** Label text color. Default: colors.textPrimary */
  labelColor?: string;
  /** Label font size. Default: 14 */
  labelFontSize?: number;
  /** Label font family */
  labelFontFamily?: string;
  /** Whether the checkbox is disabled */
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

export const Checkbox = React.memo<CheckboxProps>(function Checkbox({
  checked,
  onChange,
  label,
  size = 22,
  checkedColor,
  uncheckedColor = 'transparent',
  borderColor,
  checkedBorderColor,
  borderWidth = 2,
  borderRadius = 4,
  checkmarkColor,
  checkmarkFontSize,
  gap,
  labelColor,
  labelFontSize = 14,
  labelFontFamily,
  disabled = false,
  disabledOpacity = 0.5,
  activeOpacity = 0.7,
  style,
  labelStyle,
}) {
  const { colors, spacing } = useTheme();

  const resolvedCheckedColor = checkedColor ?? colors.primary;
  const resolvedBorderColor = checked
    ? (checkedBorderColor ?? resolvedCheckedColor)
    : (borderColor ?? colors.border);
  const resolvedBgColor = checked ? resolvedCheckedColor : uncheckedColor;
  const resolvedCheckmarkColor = checkmarkColor ?? colors.textOnPrimary;
  const resolvedCheckmarkSize = checkmarkFontSize ?? Math.round(size * 0.6);
  const resolvedGap = gap ?? spacing.sm;
  const resolvedLabelColor = labelColor ?? colors.textPrimary;

  return (
    <Pressable
      onPress={() => !disabled && onChange?.(!checked)}
      disabled={disabled}
      style={({ pressed }) => [
        { opacity: disabled ? disabledOpacity : pressed ? activeOpacity : 1 },
      ]}
    >
      <XStack alignItems="center" gap={resolvedGap} style={style}>
        <YStack
          width={size}
          height={size}
          borderRadius={borderRadius}
          borderWidth={borderWidth}
          borderColor={resolvedBorderColor}
          backgroundColor={resolvedBgColor}
          alignItems="center"
          justifyContent="center"
        >
          {checked && (
            <Text
              style={{
                fontSize: resolvedCheckmarkSize,
                color: resolvedCheckmarkColor,
                fontWeight: '700',
                lineHeight: resolvedCheckmarkSize + 2,
              }}
            >
              ✓
            </Text>
          )}
        </YStack>
        {label ? (
          <Text
            style={[
              {
                fontSize: labelFontSize,
                color: resolvedLabelColor,
                ...(labelFontFamily ? { fontFamily: labelFontFamily } : undefined),
              },
              labelStyle,
            ]}
          >
            {label}
          </Text>
        ) : null}
      </XStack>
    </Pressable>
  );
});
