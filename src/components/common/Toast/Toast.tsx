/*
 * Toast
 *
 * A lightweight animated pill that slides in from the top or bottom of the screen,
 * holds for a configurable duration, then fades and slides back out automatically.
 * Designed to be controlled via the useToast hook — see useToast.ts for setup.
 *
 * Setup — pair with useToast() in your screen:
 *
 * const { toastProps, showToast } = useToast();
 *
 * // Trigger a toast from anywhere in the screen
 * showToast({ label: 'Changes saved!' });
 *
 * // Render once at the bottom of the screen — sits above all content via absolute positioning
 * <Toast {...toastProps} />
 *
 * Usage — default dark pill (top position):
 *
 * showToast({ label: 'This is a toast message' });
 *
 * Usage — custom background color (e.g. success):
 *
 * showToast({ label: 'File uploaded!', backgroundColor: colors.success });
 *
 * Usage — bottom position with custom duration:
 *
 * showToast({
 *   label: 'Check your connection.',
 *   backgroundColor: colors.warning,
 *   position: 'bottom',
 *   duration: 3500,
 * });
 *
 * Note: Toast manages its own mount/unmount cycle internally — do not conditionally
 * render it. Always keep <Toast {...toastProps} /> mounted so animations complete cleanly.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
} from 'react-native';
import { Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────

export interface ToastProps {
  visible: boolean;
  label: string;

  // Background color of the pill — defaults to a dark semi-transparent overlay
  backgroundColor?: string;

  // Label text color — defaults to textOnPrimary from theme
  textColor?: string;

  // How long the toast stays fully visible before fading out, in ms — defaults to 2500
  duration?: number;

  // Whether the toast appears near the top or bottom of the screen — defaults to 'top'
  position?: 'top' | 'bottom';

  // Called after the fade-out animation completes
  onHide?: () => void;

  // ── Layout overrides ────────────────────────────────────────────────────
  /** Distance from the top/bottom edge of the screen. Default 60. */
  offset?: number;
  /** Border radius of the pill. Falls back to theme radius.full. */
  borderRadius?: number;
  /** Max width as a fraction of screen width (0–1). Default 0.80. */
  maxWidthFraction?: number;
  /** Horizontal padding inside the pill. Falls back to spacing.lg. */
  paddingHorizontal?: number;
  /** Vertical padding inside the pill. Falls back to spacing.sm + 2. */
  paddingVertical?: number;
  /** Max number of text lines. Default 2. */
  numberOfLines?: number;
  /** Override the text style. Falls back to textStyles.bodyMd. */
  labelStyle?: import('react-native').TextStyle;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

const { width } = Dimensions.get('window');

const Toast: React.FC<ToastProps> = ({
  visible,
  label,
  backgroundColor,
  textColor,
  duration = 2500,
  position = 'top',
  onHide,
  offset = 60,
  borderRadius: borderRadiusProp,
  maxWidthFraction = 0.80,
  paddingHorizontal: phProp,
  paddingVertical: pvProp,
  numberOfLines = 2,
  labelStyle,
}) => {
  const { colors, radius, textStyles, spacing } = useTheme();

  // opacity    — fades the pill in on entry and out on exit
  // translateY — slides the pill in from above (negative) or below (positive),
  //              initialized to the off-screen offset based on position
  const opacity    = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(position === 'top' ? -20 : 20)).current;

  // `mounted` keeps the Animated.View in the React tree during the fade-out animation.
  // Without this, removing the component mid-animation would cut the animation short.
  // It is set to true when visible becomes true, and only set back to false AFTER
  // the full exit animation completes — avoiding any need for getValue() hacks.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);

      // Step 1: Slide in + fade in simultaneously
      Animated.parallel([
        Animated.timing(opacity,    { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start(() => {
        // Step 2: Hold for `duration` ms, then slide out + fade out simultaneously.
        // Animated.sequence ensures the delay runs before the exit animations fire.
        Animated.sequence([
          Animated.delay(duration),
          Animated.parallel([
            Animated.timing(opacity,    { toValue: 0, duration: 220, useNativeDriver: true }),
            Animated.timing(translateY, {
              toValue:  position === 'top' ? -20 : 20, // slide back to its starting offset
              duration: 220,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => {
          // Only unmount after the exit animation is fully done so there's no visual cut
          setMounted(false);
          onHide?.();
        });
      });
    } else {
      // visible was flipped to false externally (e.g. screen unmount or manual hide) —
      // reset both animated values immediately and unmount without playing the exit animation
      opacity.setValue(0);
      translateY.setValue(position === 'top' ? -20 : 20);
      setMounted(false);
    }
  }, [visible]);

  // Skip rendering entirely when not mounted — avoids an invisible absolute view
  // sitting above the screen content and potentially intercepting touches
  if (!mounted) return null;

  // Default background is a dark semi-transparent pill — works on both light and dark themes
  const bgColor  = backgroundColor ?? 'rgba(50, 50, 50, 0.92)';
  const txtColor = textColor ?? colors.textOnPrimary;

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          alignSelf: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          elevation: 999,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.18,
          shadowRadius: 8,
        },
        position === 'top' ? { top: offset } : { bottom: offset },
        {
          opacity,
          transform:         [{ translateY }],
          backgroundColor:   bgColor,
          borderRadius:      borderRadiusProp ?? radius.full,
          paddingHorizontal: phProp ?? spacing.lg,
          paddingVertical:   pvProp ?? (spacing.sm + 2),
          maxWidth:          width * maxWidthFraction,
        },
      ]}
    >
      <Text
        style={[textStyles.bodyMd, { textAlign: 'center', color: txtColor }, labelStyle]}
        numberOfLines={numberOfLines}
      >
        {label}
      </Text>
    </Animated.View>
  );
};

export default Toast;