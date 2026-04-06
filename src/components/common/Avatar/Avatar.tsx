/*
 * Avatar
 *
 * Circular image with fallback initials when no image is available.
 * Fully decoupled — size, colors, fonts, border, and badge are all injectable.
 *
 * Usage:
 *   <Avatar source={{ uri: 'https://example.com/photo.jpg' }} size={48} />
 *   <Avatar name="John Doe" size={56} />
 *   <Avatar name="AB" size={40} backgroundColor="#10B981" textColor="#FFF" />
 */

import React, { useState } from 'react';
import { Image, ImageSourcePropType, ImageStyle, TextStyle, ViewStyle, StyleProp } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface AvatarProps {
  /** Image source — if provided and loads successfully, the image is displayed */
  source?: ImageSourcePropType;
  /** Full name used to derive initials when no image is available */
  name?: string;
  /** Diameter of the avatar circle. Default: 40 */
  size?: number;
  /** Background color of the fallback initials circle */
  backgroundColor?: string;
  /** Text color for the initials */
  textColor?: string;
  /** Font size for the initials. Default: size * 0.4 */
  fontSize?: number;
  /** Font family for the initials */
  fontFamily?: string;
  /** Border width around the avatar. Default: 0 */
  borderWidth?: number;
  /** Border color */
  borderColor?: string;
  /** Custom border radius. Default: size / 2 (circle) */
  borderRadius?: number;
  /** Additional style applied to the outer container */
  style?: StyleProp<ViewStyle>;
  /** Additional style applied to the image */
  imageStyle?: StyleProp<ImageStyle>;
  /** Additional style applied to the initials text */
  textStyle?: StyleProp<TextStyle>;
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function getInitials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const Avatar = React.memo<AvatarProps>(function Avatar({
  source,
  name,
  size = 40,
  backgroundColor,
  textColor,
  fontSize,
  fontFamily,
  borderWidth = 0,
  borderColor,
  borderRadius,
  style,
  imageStyle,
  textStyle,
}) {
  const { colors } = useTheme();
  const [imageError, setImageError] = useState(false);

  const resolvedBg = backgroundColor ?? colors.bgNormal;
  const resolvedTextColor = textColor ?? colors.textPrimary;
  const resolvedFontSize = fontSize ?? Math.round(size * 0.4);
  const resolvedRadius = borderRadius ?? size / 2;
  const resolvedBorderColor = borderColor ?? colors.border;

  const showImage = source && !imageError;

  return (
    <YStack
      width={size}
      height={size}
      borderRadius={resolvedRadius}
      backgroundColor={showImage ? undefined : resolvedBg}
      alignItems="center"
      justifyContent="center"
      overflow="hidden"
      borderWidth={borderWidth}
      borderColor={resolvedBorderColor}
      style={style}
    >
      {showImage ? (
        <Image
          source={source}
          onError={() => setImageError(true)}
          style={[
            {
              width: size - borderWidth * 2,
              height: size - borderWidth * 2,
              borderRadius: resolvedRadius,
            },
            imageStyle,
          ]}
          resizeMode="cover"
        />
      ) : (
        <Text
          style={[
            {
              fontSize: resolvedFontSize,
              color: resolvedTextColor,
              fontWeight: '600',
              ...(fontFamily ? { fontFamily } : undefined),
            },
            textStyle,
          ]}
        >
          {getInitials(name)}
        </Text>
      )}
    </YStack>
  );
});
