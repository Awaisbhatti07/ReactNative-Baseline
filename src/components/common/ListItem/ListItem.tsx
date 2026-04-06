/*
 * ListItem
 *
 * Versatile list row with optional left/right elements, title, subtitle, and divider.
 * Fully decoupled — spacing, colors, font styles, divider, press state are all injectable.
 *
 * Usage:
 *   <ListItem title="Profile" onPress={() => navigate('Profile')} />
 *   <ListItem
 *     title="Notifications"
 *     subtitle="Manage your notification preferences"
 *     left={<Icon name="bell" />}
 *     right={<Badge count={3} />}
 *     onPress={handlePress}
 *   />
 */

import React from 'react';
import { Pressable, ViewStyle, TextStyle, StyleProp } from 'react-native';
import { XStack, YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface ListItemProps {
  /** Primary text */
  title: string;
  /** Secondary text */
  subtitle?: string;
  /** Element rendered on the left (icon, avatar, etc.) */
  left?: React.ReactNode;
  /** Element rendered on the right (badge, chevron, switch, etc.) */
  right?: React.ReactNode;
  /** Called when the item is pressed */
  onPress?: () => void;
  /** Called on long press */
  onLongPress?: () => void;
  /** Vertical padding. Default: spacing.md */
  paddingVertical?: number;
  /** Horizontal padding. Default: spacing.md */
  paddingHorizontal?: number;
  /** Gap between left element and text. Default: spacing.md */
  leftGap?: number;
  /** Gap between text and right element. Default: spacing.sm */
  rightGap?: number;
  /** Title text color. Default: colors.textPrimary */
  titleColor?: string;
  /** Title font size. Default: 16 */
  titleFontSize?: number;
  /** Title font family */
  titleFontFamily?: string;
  /** Subtitle text color. Default: colors.textSecondary */
  subtitleColor?: string;
  /** Subtitle font size. Default: 13 */
  subtitleFontSize?: number;
  /** Subtitle font family */
  subtitleFontFamily?: string;
  /** Background color. Default: transparent */
  backgroundColor?: string;
  /** Background color when pressed. Default: colors.bgHighlight */
  pressedBackgroundColor?: string;
  /** Show bottom divider. Default: false */
  showDivider?: boolean;
  /** Divider color. Default: colors.divider */
  dividerColor?: string;
  /** Divider height. Default: 1 */
  dividerHeight?: number;
  /** Divider left inset (aligns with text when left element present). Default: 0 */
  dividerInset?: number;
  /** Whether the item is disabled */
  disabled?: boolean;
  /** Opacity when disabled. Default: 0.5 */
  disabledOpacity?: number;
  /** Additional style for the outer container */
  style?: StyleProp<ViewStyle>;
  /** Additional style for the title */
  titleStyle?: StyleProp<TextStyle>;
  /** Additional style for the subtitle */
  subtitleStyle?: StyleProp<TextStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const ListItem = React.memo<ListItemProps>(function ListItem({
  title,
  subtitle,
  left,
  right,
  onPress,
  onLongPress,
  paddingVertical,
  paddingHorizontal,
  leftGap,
  rightGap,
  titleColor,
  titleFontSize = 16,
  titleFontFamily,
  subtitleColor,
  subtitleFontSize = 13,
  subtitleFontFamily,
  backgroundColor = 'transparent',
  pressedBackgroundColor,
  showDivider = false,
  dividerColor,
  dividerHeight = 1,
  dividerInset = 0,
  disabled = false,
  disabledOpacity = 0.5,
  style,
  titleStyle,
  subtitleStyle,
}) {
  const { colors, spacing } = useTheme();

  const resolvedPaddingV = paddingVertical ?? spacing.md;
  const resolvedPaddingH = paddingHorizontal ?? spacing.md;
  const resolvedLeftGap = leftGap ?? spacing.md;
  const resolvedRightGap = rightGap ?? spacing.sm;
  const resolvedTitleColor = titleColor ?? colors.textPrimary;
  const resolvedSubtitleColor = subtitleColor ?? colors.textSecondary;
  const resolvedPressedBg = pressedBackgroundColor ?? colors.bgHighlight;
  const resolvedDividerColor = dividerColor ?? colors.divider;

  const content = (
    <>
      <XStack
        alignItems="center"
        paddingVertical={resolvedPaddingV}
        paddingHorizontal={resolvedPaddingH}
        style={style}
      >
        {left && <YStack marginRight={resolvedLeftGap}>{left}</YStack>}
        <YStack flex={1}>
          <Text
            style={[
              {
                fontSize: titleFontSize,
                color: resolvedTitleColor,
                ...(titleFontFamily ? { fontFamily: titleFontFamily } : undefined),
              },
              titleStyle,
            ]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={[
                {
                  fontSize: subtitleFontSize,
                  color: resolvedSubtitleColor,
                  marginTop: 2,
                  ...(subtitleFontFamily ? { fontFamily: subtitleFontFamily } : undefined),
                },
                subtitleStyle,
              ]}
            >
              {subtitle}
            </Text>
          ) : null}
        </YStack>
        {right && <YStack marginLeft={resolvedRightGap}>{right}</YStack>}
      </XStack>

      {showDivider && (
        <YStack
          height={dividerHeight}
          backgroundColor={resolvedDividerColor}
          marginLeft={dividerInset}
        />
      )}
    </>
  );

  if (onPress || onLongPress) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        disabled={disabled}
        style={({ pressed }) => ({
          backgroundColor: pressed ? resolvedPressedBg : backgroundColor,
          opacity: disabled ? disabledOpacity : 1,
        })}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <YStack
      backgroundColor={backgroundColor}
      opacity={disabled ? disabledOpacity : 1}
    >
      {content}
    </YStack>
  );
});
