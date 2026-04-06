/*
 * CustomButton
 *
 * A multi-variant button component that reads colors from the app theme.
 * All color props are optional — they fall back to theme values automatically.
 *
 * Usage examples:
 *
 * // Solid filled button (default CTA)
 * <CustomButton
 *   title="Submit"
 *   variant={ButtonVariant.Background}
 *   width="80%"
 *   onPress={() => handleSubmit()}
 * />
 *
 * // Outlined button
 * <CustomButton
 *   title="Cancel"
 *   variant={ButtonVariant.Stroke}
 *   borderColor={colors.primaryDark}
 *   textColor={colors.primaryDark}
 *   width="80%"
 *   onPress={() => handleCancel()}
 * />
 *
 * // Circular icon button
 * <CustomButton
 *   variant={ButtonVariant.CircularImage}
 *   mainImageSource={require('@/assets/icons/camera.png')}
 *   width={60}
 *   height={60}
 *   onPress={() => openCamera()}
 * />
 *
 * // Button with icons on both sides
 * <CustomButton
 *   variant={ButtonVariant.ImageContent}
 *   title="Continue with Google"
 *   leftImageSource={require('@/assets/icons/google.png')}
 *   rightImageSource={require('@/assets/icons/arrow.png')}
 *   width={280}
 *   height={50}
 *   onPress={() => loginWithGoogle()}
 * />
 */

import React from "react";
import {
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  GestureResponderEvent,
  Platform,
  DimensionValue,
  Image,
  ImageSourcePropType,
} from "react-native";
import { Text, YStack } from "tamagui";
import { useTheme } from '@/theme/ThemeContext';

export enum ButtonVariant {
  Background    = "background",
  Plain         = "plain",
  Stroke        = "stroke",
  Underline     = "underline",
  CircularImage = "circularImage",
  ImageContent  = "imageContent",
}

interface CustomButtonProps {
  title?: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  backgroundColor?: string; // overrides theme primary color
  textColor?: string;       // overrides theme text color
  borderColor?: string;     // overrides theme border color (Stroke variant)
  underlineColor?: string;  // overrides theme color for the underline decoration
  shadowColor?: string;     // overrides theme color for iOS shadow / Android elevation
  mainImageSource?: ImageSourcePropType;  // CircularImage variant only
  leftImageSource?: ImageSourcePropType;  // ImageContent variant — left side icon
  rightImageSource?: ImageSourcePropType; // ImageContent variant — right side icon
  containerStyle?: ViewStyle;
  titleStyle?: TextStyle;
  disabled?: boolean;
}

const CustomButton = ({
  title,
  onPress,
  variant = ButtonVariant.Background,
  width = 50,
  height = 50,
  borderRadius = 8,
  backgroundColor,
  textColor,
  borderColor,
  underlineColor,
  shadowColor,
  mainImageSource,
  leftImageSource,
  rightImageSource,
  containerStyle,
  titleStyle,
  disabled = false,
}: CustomButtonProps) => {

  // Fall back to theme colors when caller doesn't pass explicit overrides
  const { colors } = useTheme();

  const resolvedBg         = backgroundColor ?? colors.primary;
  const resolvedText       = textColor       ?? colors.textOnPrimary;
  const resolvedBorder     = borderColor     ?? colors.primary;
  const resolvedUnderline  = underlineColor  ?? colors.primary;
  const resolvedShadow     = shadowColor     ?? colors.primary;

  // DimensionValue can be a string (e.g. "80%") — extract a numeric fallback for calculations
  const resolveNumericValue = (value: DimensionValue, fallback: number) =>
    typeof value === "number" ? value : fallback;

  const numericHeight = resolveNumericValue(height, 50);
  const numericWidth  = resolveNumericValue(width,  50);

  // Icon size is proportional to button height so it scales naturally
  const imageDimension = numericHeight * 0.6;

  const baseContainerStyle: ViewStyle = {
    width,
    height,
    borderRadius:
      variant === ButtonVariant.CircularImage ? numericWidth / 2 : borderRadius,
    justifyContent:
      variant === ButtonVariant.ImageContent ? "space-between" : "center",
    alignItems: "center",
    flexDirection: variant === ButtonVariant.ImageContent ? "row" : "column",
    paddingHorizontal: variant === ButtonVariant.ImageContent ? 10 : 0,
    opacity: disabled ? 0.5 : 1,
    backgroundColor:
      variant === ButtonVariant.Background || variant === ButtonVariant.CircularImage
        ? disabled
          ? `${resolvedBg}80`   // 50% opacity hex suffix when disabled
          : resolvedBg
        : variant === ButtonVariant.ImageContent
          ? resolvedBg
          : "transparent",
    borderWidth: variant === ButtonVariant.Stroke ? 1 : 0,
    borderColor: variant === ButtonVariant.Stroke ? resolvedBorder : undefined,
  };

  // Shadow only applies to the Background variant
  if (Platform.OS === "ios" && variant === ButtonVariant.Background) {
    baseContainerStyle.shadowColor   = resolvedShadow;
    baseContainerStyle.shadowOffset  = { width: 0, height: 2 };
    baseContainerStyle.shadowOpacity = 0.25;
    baseContainerStyle.shadowRadius  = 3.84;
  }

  if (Platform.OS === "android" && variant === ButtonVariant.Background) {
    baseContainerStyle.elevation = 5;
  }

  const baseTitleStyle: TextStyle = {
    color: resolvedText,
    fontSize: 16,
    fontWeight: "600",
    textDecorationLine:
      variant === ButtonVariant.Underline ? "underline" : "none",
    textDecorationColor:
      variant === ButtonVariant.Underline ? resolvedUnderline : undefined,
    flexShrink: 1,
    textAlign: "center",
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      disabled={disabled}
      style={[baseContainerStyle, containerStyle]}
    >
      {variant === ButtonVariant.CircularImage && mainImageSource ? (
        <Image
          source={mainImageSource}
          style={{
            width: imageDimension,
            height: imageDimension,
            borderRadius: imageDimension / 2,
          }}
          resizeMode="contain"
        />
      ) : variant === ButtonVariant.ImageContent ? (
        <>
          {/* Render left icon or an empty placeholder to keep the title centered */}
          {leftImageSource ? (
            <Image
              source={leftImageSource}
              style={{ width: imageDimension, height: imageDimension }}
              resizeMode="contain"
            />
          ) : (
            <YStack width={imageDimension} />
          )}

          {title && <Text style={[baseTitleStyle, titleStyle]}>{title}</Text>}

          {/* Render right icon or an empty placeholder to keep the title centered */}
          {rightImageSource ? (
            <Image
              source={rightImageSource}
              style={{ width: imageDimension, height: imageDimension }}
              resizeMode="contain"
            />
          ) : (
            <YStack width={imageDimension} />
          )}
        </>
      ) : (
        title && <Text style={[baseTitleStyle, titleStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

export default CustomButton;