/**
 * LoadingButton.tsx
 * Themed button that shows an ActivityIndicator while loading.
 *
 * Usage:
 *   <LoadingButton title="Sign In" isPending={isPending} onPress={handleLogin} />
 *   <LoadingButton title="Logout" variant="outline" color={colors.error} onPress={logout} />
 */

import React from 'react';
import {
  ActivityIndicator,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

interface LoadingButtonProps {
  title:       string;
  onPress:     () => void;
  isPending?:  boolean;
  /** 'filled' = solid background (default), 'outline' = transparent with border. */
  variant?:    'filled' | 'outline';
  /** Override primary color for both fill / border and text. */
  color?:      string;
  /** Override text color (defaults to textOnPrimary for filled, btnColor for outline). */
  textColor?:  string;
  /** Override spinner color. */
  spinnerColor?: string;
  /** Override button height. Default 52. */
  height?:     number;
  /** Override border radius. Falls back to theme radius.md. */
  borderRadius?: number;
  /** Override border width for outline variant. Default 1. */
  borderWidth?:  number;
  /** Override the text style applied to the title. Falls back to textStyles.button. */
  titleStyle?: import('react-native').TextStyle;
  /** Opacity applied on press. Default 0.8. */
  activeOpacity?: number;
  /** Extra styles merged onto the button container. */
  style?:      StyleProp<ViewStyle>;
  disabled?:   boolean;
}

function LoadingButtonInner({
  title,
  onPress,
  isPending = false,
  variant = 'filled',
  color,
  textColor,
  spinnerColor,
  height = 52,
  borderRadius: borderRadiusProp,
  borderWidth = 1,
  titleStyle,
  activeOpacity = 0.8,
  style,
  disabled = false,
}: LoadingButtonProps) {
  const { colors, radius, textStyles } = useTheme();
  const btnColor = color ?? colors.primary;
  const isFilled = variant === 'filled';

  const resolvedTextColor = textColor ?? (isFilled ? colors.textOnPrimary : btnColor);
  const resolvedSpinnerColor = spinnerColor ?? (isFilled ? colors.textOnPrimary : btnColor);

  return (
    <XStack
      height={height}
      justifyContent="center"
      alignItems="center"
      backgroundColor={isFilled ? btnColor : 'transparent'}
      borderRadius={borderRadiusProp ?? radius.md}
      borderWidth={isFilled ? 0 : borderWidth}
      borderColor={isFilled ? undefined : btnColor}
      opacity={isPending || disabled ? 0.65 : 1}
      pressStyle={{ opacity: activeOpacity }}
      onPress={isPending || disabled ? undefined : onPress}
      style={style}
    >
      {isPending ? (
        <ActivityIndicator color={resolvedSpinnerColor} />
      ) : (
        <Text style={[textStyles.button, { color: resolvedTextColor }, titleStyle]}>
          {title}
        </Text>
      )}
    </XStack>
  );
}

export const LoadingButton = React.memo(LoadingButtonInner);
