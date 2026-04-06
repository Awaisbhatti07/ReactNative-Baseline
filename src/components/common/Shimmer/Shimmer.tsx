/*
 * Shimmer
 *
 * A loading placeholder that overlays your real content with an animated
 * gradient sweep. It auto-measures the children's dimensions on mount —
 * no need to pass a fixed width or height.
 *
 * How it works:
 *   - Children always mount so onLayout can measure their real size.
 *   - While isLoading is true, children are invisible (opacity: 0) and the
 *     shimmer overlay covers the exact same area.
 *   - When isLoading becomes false, the overlay is removed and children
 *     become visible again. No layout shift occurs.
 *
 * Usage — wrap any content you want to shimmer while data is loading:
 *
 * <Shimmer isLoading={loading}>
 *   <View style={styles.card}>
 *     <Image source={{ uri: user.avatar }} style={styles.avatar} />
 *     <Text style={styles.name}>{user.name}</Text>
 *   </View>
 * </Shimmer>
 *
 * Usage — custom animation speed:
 *
 * <Shimmer isLoading={loading} duration={900}>
 *   <View style={styles.card}>...</View>
 * </Shimmer>
 *
 * Usage — manual color override (e.g. always dark regardless of theme):
 *
 * <Shimmer
 *   isLoading={loading}
 *   baseColor="#2A2A2A"
 *   highlightColor="#3D3D3D"
 * >
 *   <View style={styles.darkCard}>...</View>
 * </Shimmer>
 *
 * Usage — shimmerStyle to apply border radius or extra layout to the overlay:
 *
 * <Shimmer isLoading={loading} shimmerStyle={{ borderRadius: 12 }}>
 *   <View style={styles.listItem}>...</View>
 * </Shimmer>
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  ViewStyle,
  StyleProp,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { YStack } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────

interface ShimmerProps {
  // Controls whether the shimmer overlay is shown or the real content is visible
  isLoading: boolean;
  // Base/background color of the shimmer — falls back to theme shimmerBase color
  baseColor?: string;
  // Bright sweep color that travels across the shimmer — falls back to theme shimmerHighlight color
  highlightColor?: string;
  // How long one full sweep takes in milliseconds — defaults to 1200
  duration?: number;
  // Additional styles applied to the shimmer overlay (e.g. borderRadius to match your card)
  shimmerStyle?: StyleProp<ViewStyle>;
  // The real content to measure and eventually reveal — can be any React node
  children: React.ReactNode;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

function Shimmer({
  isLoading,
  baseColor,
  highlightColor,
  duration = 1200,
  shimmerStyle,
  children,
}: ShimmerProps) {

  const { colors } = useTheme();

  // Use caller-supplied colors first; fall back to theme shimmer tokens if not provided
  const resolvedBase      = baseColor      ?? colors.shimmerBase;
  const resolvedHighlight = highlightColor ?? colors.shimmerHighlight;

  // layout — stores the measured width and height of the children after they render.
  //          The shimmer overlay is not shown until this is available.
  // animatedValue — drives the horizontal sweep from -width to +width (0 → 1)
  // loopRef — holds a reference to the running animation so we can stop it on cleanup
  const [layout, setLayout] = useState<{ width: number; height: number } | null>(null);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  // Measures the real rendered size of the children.
  // Only updates layout when both dimensions are non-zero to avoid a zero-size overlay flash.
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setLayout({ width, height });
    }
  };

  // Starts a looping sweep animation when both isLoading is true and layout is measured.
  // Stops and resets the animation whenever loading ends or the component unmounts.
  useEffect(() => {
    if (isLoading && layout) {
      animatedValue.setValue(0);
      loopRef.current = Animated.loop(
        Animated.timing(animatedValue, {
          toValue: 1,
          duration,
          easing: Easing.linear, // constant speed produces a smooth, non-eased sweep
          useNativeDriver: true,
        }),
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      animatedValue.setValue(0);
    }
    return () => loopRef.current?.stop(); // cleanup on unmount or dependency change
  }, [isLoading, layout, duration, animatedValue]);

  // Translates the gradient from fully off-screen left (-width) to fully off-screen right (+width),
  // so the sweep appears to travel across the entire element cleanly.
  const translateX = layout
    ? animatedValue.interpolate({
        inputRange:  [0, 1],
        outputRange: [-layout.width, layout.width],
      })
    : animatedValue;

  return (
    <YStack onLayout={onLayout} position="relative">

      {/* Children always mount here so onLayout fires and we get real dimensions.
          While loading, opacity is set to 0 so children are invisible but still occupy space.
          When loading ends, the invisible wrapper is removed and children appear normally. */}
      <YStack opacity={isLoading ? 0 : 1}>
        {React.Children.toArray(children).filter(
          // Filter out plain text strings — they can't be measured as layout nodes
          child => typeof child !== 'string'
        )}
      </YStack>

      {/* Shimmer overlay — only rendered after layout is measured and while isLoading is true.
          absoluteFillObject positions it exactly over the invisible children below.
          pointerEvents="none" lets any touch events pass through to content behind it. */}
      {isLoading && layout ? (
        <YStack
          pointerEvents="none"
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          width={layout.width}
          height={layout.height}
          backgroundColor={resolvedBase}
          overflow="hidden"
          {...(shimmerStyle as any)}
        >
          {/* Animated container translates horizontally to create the sweeping motion.
              The gradient is double-width (width * 2) so it remains fully visible
              throughout the entire travel range from -width to +width. */}
          <Animated.View
            style={[
              { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
              { transform: [{ translateX }] },
            ]}
          >
            <LinearGradient
              colors={[resolvedBase, resolvedHighlight, resolvedHighlight, resolvedBase]}
              locations={[0, 0.35, 0.65, 1]} // highlight occupies the middle 30% of the gradient
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ width: layout.width * 2, height: layout.height }}
            />
          </Animated.View>
        </YStack>
      ) : null}
    </YStack>
  );
}

export default Shimmer;