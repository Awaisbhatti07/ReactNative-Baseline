/*
 * Switch (Toggle)
 *
 * Animated toggle switch with optional label.
 * Fully decoupled — track size, thumb size, colors, label styles are all injectable.
 *
 * Usage:
 *   <Switch value={isOn} onValueChange={setIsOn} />
 *   <Switch value={val} onValueChange={setVal} label="Dark Mode" />
 *   <Switch value={val} onValueChange={setVal} trackWidth={52} trackHeight={28} />
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface SwitchProps {
  /** Whether the switch is on */
  value: boolean;
  /** Called when the user toggles the switch */
  onValueChange?: (value: boolean) => void;
  /** Optional label displayed next to the switch */
  label?: string;
  /** Track width. Default: 48 */
  trackWidth?: number;
  /** Track height. Default: 26 */
  trackHeight?: number;
  /** Thumb diameter. Default: trackHeight - 4 */
  thumbSize?: number;
  /** Track color when on. Default: colors.primary */
  activeTrackColor?: string;
  /** Track color when off. Default: colors.bgNormal */
  inactiveTrackColor?: string;
  /** Thumb color when on. Default: '#FFFFFF' */
  activeThumbColor?: string;
  /** Thumb color when off. Default: '#FFFFFF' */
  inactiveThumbColor?: string;
  /** Track border radius. Default: trackHeight / 2 */
  trackBorderRadius?: number;
  /** Track border width. Default: 0 */
  trackBorderWidth?: number;
  /** Track border color */
  trackBorderColor?: string;
  /** Animation duration in ms. Default: 200 */
  animationDuration?: number;
  /** Gap between switch and label. Default: spacing.sm */
  gap?: number;
  /** Label text color. Default: colors.textPrimary */
  labelColor?: string;
  /** Label font size. Default: 14 */
  labelFontSize?: number;
  /** Label font family */
  labelFontFamily?: string;
  /** Whether the switch is disabled */
  disabled?: boolean;
  /** Opacity when disabled. Default: 0.5 */
  disabledOpacity?: number;
  /** Additional style for the outer container */
  style?: StyleProp<ViewStyle>;
  /** Additional style for the label text */
  labelStyle?: StyleProp<TextStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const Switch = React.memo<SwitchProps>(function Switch({
  value,
  onValueChange,
  label,
  trackWidth = 48,
  trackHeight = 26,
  thumbSize: thumbSizeProp,
  activeTrackColor,
  inactiveTrackColor,
  activeThumbColor,
  inactiveThumbColor,
  trackBorderRadius,
  trackBorderWidth = 0,
  trackBorderColor,
  animationDuration = 200,
  gap,
  labelColor,
  labelFontSize = 14,
  labelFontFamily,
  disabled = false,
  disabledOpacity = 0.5,
  style,
  labelStyle,
}) {
  const { colors, spacing } = useTheme();

  const resolvedActiveThumb = activeThumbColor ?? colors.textOnPrimary;
  const resolvedInactiveThumb = inactiveThumbColor ?? colors.textOnPrimary;

  const thumbSize = thumbSizeProp ?? trackHeight - 4;
  const thumbPadding = (trackHeight - thumbSize) / 2;
  const travelDistance = trackWidth - thumbSize - thumbPadding * 2;

  const resolvedActiveTrack = activeTrackColor ?? colors.primary;
  const resolvedInactiveTrack = inactiveTrackColor ?? colors.bgNormal;
  const resolvedBorderRadius = trackBorderRadius ?? trackHeight / 2;
  const resolvedBorderColor = trackBorderColor ?? colors.border;
  const resolvedGap = gap ?? spacing.sm;
  const resolvedLabelColor = labelColor ?? colors.textPrimary;

  const animation = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animation, {
      toValue: value ? 1 : 0,
      duration: animationDuration,
      useNativeDriver: false,
    }).start();
  }, [value, animationDuration, animation]);

  const translateX = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [thumbPadding, thumbPadding + travelDistance],
  });

  const trackColor = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [resolvedInactiveTrack, resolvedActiveTrack],
  });

  const thumbColor = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [resolvedInactiveThumb, resolvedActiveThumb],
  });

  return (
    <Pressable
      onPress={() => !disabled && onValueChange?.(!value)}
      disabled={disabled}
      style={{ opacity: disabled ? disabledOpacity : 1 }}
    >
      <XStack alignItems="center" gap={resolvedGap} style={style}>
        <Animated.View
          style={{
            width: trackWidth,
            height: trackHeight,
            borderRadius: resolvedBorderRadius,
            backgroundColor: trackColor,
            borderWidth: trackBorderWidth,
            borderColor: resolvedBorderColor,
            justifyContent: 'center',
          }}
        >
          <Animated.View
            style={{
              width: thumbSize,
              height: thumbSize,
              borderRadius: thumbSize / 2,
              backgroundColor: thumbColor,
              transform: [{ translateX }],
            }}
          />
        </Animated.View>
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
