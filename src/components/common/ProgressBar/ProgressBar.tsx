/*
 * ProgressBar
 *
 * Horizontal determinate/indeterminate progress indicator.
 * Fully decoupled — height, colors, border radius, animation are all injectable.
 *
 * Usage:
 *   <ProgressBar progress={0.65} />
 *   <ProgressBar progress={0.3} trackColor="#E5E7EB" fillColor="#10B981" height={8} />
 *   <ProgressBar indeterminate />
 */

import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle, StyleProp, DimensionValue } from 'react-native';
import { YStack } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface ProgressBarProps {
  /** Progress value between 0 and 1. Ignored when indeterminate. Default: 0 */
  progress?: number;
  /** Show indeterminate looping animation */
  indeterminate?: boolean;
  /** Bar height. Default: 6 */
  height?: number;
  /** Width. Default: '100%' */
  width?: DimensionValue;
  /** Track (background) color. Default: colors.bgNormal */
  trackColor?: string;
  /** Fill (progress) color. Default: colors.primary */
  fillColor?: string;
  /** Border radius. Default: height / 2 */
  borderRadius?: number;
  /** Animation duration for progress changes (ms). Default: 300 */
  animationDuration?: number;
  /** Indeterminate animation cycle duration (ms). Default: 1200 */
  indeterminateDuration?: number;
  /** Additional style for the track container */
  style?: StyleProp<ViewStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const ProgressBar = React.memo<ProgressBarProps>(function ProgressBar({
  progress = 0,
  indeterminate = false,
  height = 6,
  width = '100%',
  trackColor,
  fillColor,
  borderRadius,
  animationDuration = 300,
  indeterminateDuration = 1200,
  style,
}) {
  const { colors } = useTheme();

  const resolvedTrack = trackColor ?? colors.bgNormal;
  const resolvedFill = fillColor ?? colors.primary;
  const resolvedRadius = borderRadius ?? height / 2;

  // Clamp between 0 and 1
  const clampedProgress = Math.min(1, Math.max(0, progress));

  const progressAnim = useRef(new Animated.Value(clampedProgress)).current;
  const indeterminateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!indeterminate) {
      Animated.timing(progressAnim, {
        toValue: clampedProgress,
        duration: animationDuration,
        useNativeDriver: false,
      }).start();
    }
  }, [clampedProgress, animationDuration, indeterminate, progressAnim]);

  useEffect(() => {
    if (indeterminate) {
      const loop = Animated.loop(
        Animated.timing(indeterminateAnim, {
          toValue: 1,
          duration: indeterminateDuration,
          useNativeDriver: false,
        }),
      );
      loop.start();
      return () => loop.stop();
    }
  }, [indeterminate, indeterminateDuration, indeterminateAnim]);

  return (
    <YStack
      width={width}
      height={height}
      borderRadius={resolvedRadius}
      backgroundColor={resolvedTrack}
      overflow="hidden"
      style={style}
    >
      {indeterminate ? (
        <Animated.View
          style={{
            height,
            borderRadius: resolvedRadius,
            backgroundColor: resolvedFill,
            width: '30%',
            transform: [
              {
                translateX: indeterminateAnim.interpolate({
                  inputRange: [0, 1],
                  // Approximate: move from -30% to 100% of container width
                  outputRange: [-100, 400],
                }),
              },
            ],
          }}
        />
      ) : (
        <Animated.View
          style={{
            height,
            borderRadius: resolvedRadius,
            backgroundColor: resolvedFill,
            width: progressAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ['0%', '100%'],
            }),
          }}
        />
      )}
    </YStack>
  );
});
