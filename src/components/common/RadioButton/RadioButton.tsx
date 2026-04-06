/*
 * RadioButton
 *
 * Controlled radio button with optional label. Use within a RadioGroup or standalone.
 * Fully decoupled — size, colors, border, inner dot, label styles are all injectable.
 *
 * Usage:
 *   <RadioButton selected={value === 'a'} onPress={() => setValue('a')} label="Option A" />
 *   <RadioButton selected={isSelected} onPress={onSelect} size={24} selectedColor="#10B981" />
 */

import React from 'react';
import { Pressable, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { XStack, YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface RadioButtonProps {
  /** Whether this radio button is selected */
  selected: boolean;
  /** Called when the user taps the radio button */
  onPress?: () => void;
  /** Optional label displayed next to the radio button */
  label?: string;
  /** Outer circle diameter. Default: 22 */
  size?: number;
  /** Inner dot diameter. Default: size * 0.5 */
  dotSize?: number;
  /** Border color when unselected. Default: colors.border */
  borderColor?: string;
  /** Border + dot color when selected. Default: colors.primary */
  selectedColor?: string;
  /** Border width. Default: 2 */
  borderWidth?: number;
  /** Background of the outer circle when selected. Default: transparent */
  selectedBackgroundColor?: string;
  /** Gap between radio and label. Default: spacing.sm */
  gap?: number;
  /** Label text color. Default: colors.textPrimary */
  labelColor?: string;
  /** Label font size. Default: 14 */
  labelFontSize?: number;
  /** Label font family */
  labelFontFamily?: string;
  /** Whether the radio button is disabled */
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

export const RadioButton = React.memo<RadioButtonProps>(function RadioButton({
  selected,
  onPress,
  label,
  size = 22,
  dotSize,
  borderColor,
  selectedColor,
  borderWidth = 2,
  selectedBackgroundColor = 'transparent',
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

  const resolvedSelectedColor = selectedColor ?? colors.primary;
  const resolvedBorderColor = selected ? resolvedSelectedColor : (borderColor ?? colors.border);
  const resolvedDotSize = dotSize ?? Math.round(size * 0.5);
  const resolvedGap = gap ?? spacing.sm;
  const resolvedLabelColor = labelColor ?? colors.textPrimary;

  return (
    <Pressable
      onPress={() => !disabled && onPress?.()}
      disabled={disabled}
      style={({ pressed }) => [
        { opacity: disabled ? disabledOpacity : pressed ? activeOpacity : 1 },
      ]}
    >
      <XStack alignItems="center" gap={resolvedGap} style={style}>
        <YStack
          width={size}
          height={size}
          borderRadius={size / 2}
          borderWidth={borderWidth}
          borderColor={resolvedBorderColor}
          backgroundColor={selected ? selectedBackgroundColor : 'transparent'}
          alignItems="center"
          justifyContent="center"
        >
          {selected && (
            <YStack
              width={resolvedDotSize}
              height={resolvedDotSize}
              borderRadius={resolvedDotSize / 2}
              backgroundColor={resolvedSelectedColor}
            />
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
