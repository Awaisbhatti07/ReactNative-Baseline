/*
 * EmptyState
 *
 * Placeholder displayed when a list or screen has no content.
 * Fully decoupled — icon, title, message, action button, spacing, and colors are all injectable.
 *
 * Usage:
 *   <EmptyState title="No results" message="Try a different search term." />
 *   <EmptyState
 *     icon={Images.empty}
 *     title="No contracts"
 *     message="You don't have any contracts yet."
 *     actionLabel="Create Contract"
 *     onAction={() => navigation.navigate('CreateContract')}
 *   />
 */

import React from 'react';
import { Image, ImageSourcePropType, ImageStyle, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface EmptyStateProps {
  /** Title text */
  title?: string;
  /** Description / message text */
  message?: string;
  /** Image source for the illustration */
  icon?: ImageSourcePropType;
  /** Icon/image width. Default: 120 */
  iconWidth?: number;
  /** Icon/image height. Default: 120 */
  iconHeight?: number;
  /** Tint color applied to the icon */
  iconTintColor?: string;
  /** Action button label */
  actionLabel?: string;
  /** Called when the action button is tapped */
  onAction?: () => void;
  /** Title text color. Default: colors.textPrimary */
  titleColor?: string;
  /** Title font size. Default: 18 */
  titleFontSize?: number;
  /** Title font family */
  titleFontFamily?: string;
  /** Message text color. Default: colors.textSecondary */
  messageColor?: string;
  /** Message font size. Default: 14 */
  messageFontSize?: number;
  /** Message font family */
  messageFontFamily?: string;
  /** Action button text color. Default: colors.primary */
  actionColor?: string;
  /** Action button font size. Default: 14 */
  actionFontSize?: number;
  /** Action button font family */
  actionFontFamily?: string;
  /** Vertical gap between elements. Default: spacing.md */
  gap?: number;
  /** Horizontal padding. Default: spacing.xl */
  paddingHorizontal?: number;
  /** Additional style for the outer container */
  style?: StyleProp<ViewStyle>;
  /** Additional style for the title */
  titleStyle?: StyleProp<TextStyle>;
  /** Additional style for the message */
  messageStyle?: StyleProp<TextStyle>;
  /** Additional style for the icon image */
  imageStyle?: StyleProp<ImageStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const EmptyState = React.memo<EmptyStateProps>(function EmptyState({
  title,
  message,
  icon,
  iconWidth = 120,
  iconHeight = 120,
  iconTintColor,
  actionLabel,
  onAction,
  titleColor,
  titleFontSize = 18,
  titleFontFamily,
  messageColor,
  messageFontSize = 14,
  messageFontFamily,
  actionColor,
  actionFontSize = 14,
  actionFontFamily,
  gap,
  paddingHorizontal,
  style,
  titleStyle,
  messageStyle,
  imageStyle,
}) {
  const { colors, spacing } = useTheme();

  const resolvedTitleColor = titleColor ?? colors.textPrimary;
  const resolvedMessageColor = messageColor ?? colors.textSecondary;
  const resolvedActionColor = actionColor ?? colors.primary;
  const resolvedGap = gap ?? spacing.md;
  const resolvedPaddingH = paddingHorizontal ?? spacing.xl;

  return (
    <YStack
      flex={1}
      alignItems="center"
      justifyContent="center"
      paddingHorizontal={resolvedPaddingH}
      gap={resolvedGap}
      style={style}
    >
      {icon && (
        <Image
          source={icon}
          style={[
            {
              width: iconWidth,
              height: iconHeight,
              ...(iconTintColor ? { tintColor: iconTintColor } : undefined),
            },
            imageStyle,
          ]}
          resizeMode="contain"
        />
      )}

      {title ? (
        <Text
          style={[
            {
              fontSize: titleFontSize,
              color: resolvedTitleColor,
              fontWeight: '600',
              textAlign: 'center',
              ...(titleFontFamily ? { fontFamily: titleFontFamily } : undefined),
            },
            titleStyle,
          ]}
        >
          {title}
        </Text>
      ) : null}

      {message ? (
        <Text
          style={[
            {
              fontSize: messageFontSize,
              color: resolvedMessageColor,
              textAlign: 'center',
              lineHeight: messageFontSize * 1.5,
              ...(messageFontFamily ? { fontFamily: messageFontFamily } : undefined),
            },
            messageStyle,
          ]}
        >
          {message}
        </Text>
      ) : null}

      {actionLabel && onAction ? (
        <Text
          onPress={onAction}
          style={{
            fontSize: actionFontSize,
            color: resolvedActionColor,
            fontWeight: '600',
            marginTop: spacing.xs,
            ...(actionFontFamily ? { fontFamily: actionFontFamily } : undefined),
          }}
        >
          {actionLabel}
        </Text>
      ) : null}
    </YStack>
  );
});
