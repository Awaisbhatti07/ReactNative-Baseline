/*
 * Accordion
 *
 * Expandable/collapsible section with animated height transition.
 * Fully decoupled — header, content, colors, animation, icon are all injectable.
 *
 * Usage:
 *   <Accordion title="FAQ Question">
 *     <Text>Answer content here</Text>
 *   </Accordion>
 *
 *   <Accordion
 *     title="Details"
 *     defaultExpanded
 *     headerBackgroundColor="#F1F5F9"
 *     animationDuration={250}
 *   >
 *     <Text>Expanded by default</Text>
 *   </Accordion>
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  UIManager,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { XStack, YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface AccordionProps {
  /** Header title text */
  title: string;
  /** Expandable content */
  children: React.ReactNode;
  /** Controlled expanded state — when provided, component becomes controlled */
  expanded?: boolean;
  /** Called when the header is pressed (for controlled usage) */
  onToggle?: (expanded: boolean) => void;
  /** Whether to start expanded in uncontrolled mode. Default: false */
  defaultExpanded?: boolean;
  /** Custom header element — replaces the default title + chevron header */
  renderHeader?: (expanded: boolean) => React.ReactNode;
  /** Header vertical padding. Default: spacing.md */
  headerPaddingVertical?: number;
  /** Header horizontal padding. Default: spacing.md */
  headerPaddingHorizontal?: number;
  /** Header background color. Default: transparent */
  headerBackgroundColor?: string;
  /** Title text color. Default: colors.textPrimary */
  titleColor?: string;
  /** Title font size. Default: 16 */
  titleFontSize?: number;
  /** Title font family */
  titleFontFamily?: string;
  /** Title font weight. Default: '600' */
  titleFontWeight?: TextStyle['fontWeight'];
  /** Chevron character for collapsed state. Default: '▸' */
  chevronCollapsed?: string;
  /** Chevron character for expanded state. Default: '▾' */
  chevronExpanded?: string;
  /** Chevron font size. Default: 16 */
  chevronFontSize?: number;
  /** Chevron color. Default: colors.iconSubtle */
  chevronColor?: string;
  /** Content padding horizontal. Default: spacing.md */
  contentPaddingHorizontal?: number;
  /** Content padding bottom. Default: spacing.md */
  contentPaddingBottom?: number;
  /** Content background color. Default: transparent */
  contentBackgroundColor?: string;
  /** Animation duration in ms. Default: 200 */
  animationDuration?: number;
  /** Show bottom border. Default: true */
  showBorder?: boolean;
  /** Border color. Default: colors.border */
  borderColor?: string;
  /** Border width. Default: 1 */
  borderWidth?: number;
  /** Additional style for the outer container */
  style?: StyleProp<ViewStyle>;
  /** Additional style for the title text */
  titleStyle?: StyleProp<TextStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const Accordion: React.FC<AccordionProps> = ({
  title,
  children,
  expanded: controlledExpanded,
  onToggle,
  defaultExpanded = false,
  renderHeader,
  headerPaddingVertical,
  headerPaddingHorizontal,
  headerBackgroundColor = 'transparent',
  titleColor,
  titleFontSize = 16,
  titleFontFamily,
  titleFontWeight = '600',
  chevronCollapsed = '▸',
  chevronExpanded = '▾',
  chevronFontSize = 16,
  chevronColor,
  contentPaddingHorizontal,
  contentPaddingBottom,
  contentBackgroundColor = 'transparent',
  animationDuration = 200,
  showBorder = true,
  borderColor,
  borderWidth = 1,
  style,
  titleStyle,
}) => {
  const { colors, spacing } = useTheme();

  // Support both controlled and uncontrolled usage
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isControlled = controlledExpanded !== undefined;
  const isExpanded = isControlled ? controlledExpanded : internalExpanded;

  const resolvedHeaderPaddingV = headerPaddingVertical ?? spacing.md;
  const resolvedHeaderPaddingH = headerPaddingHorizontal ?? spacing.md;
  const resolvedTitleColor = titleColor ?? colors.textPrimary;
  const resolvedChevronColor = chevronColor ?? colors.iconSubtle;
  const resolvedContentPaddingH = contentPaddingHorizontal ?? spacing.md;
  const resolvedContentPaddingB = contentPaddingBottom ?? spacing.md;
  const resolvedBorderColor = borderColor ?? colors.border;

  const rotateAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  const toggle = useCallback(() => {
    const nextExpanded = !isExpanded;

    LayoutAnimation.configureNext(
      LayoutAnimation.create(animationDuration, 'easeInEaseOut', 'opacity'),
    );

    Animated.timing(rotateAnim, {
      toValue: nextExpanded ? 1 : 0,
      duration: animationDuration,
      useNativeDriver: true,
    }).start();

    if (isControlled) {
      onToggle?.(nextExpanded);
    } else {
      setInternalExpanded(nextExpanded);
      onToggle?.(nextExpanded);
    }
  }, [isExpanded, isControlled, onToggle, animationDuration, rotateAnim]);

  return (
    <YStack
      borderBottomWidth={showBorder ? borderWidth : 0}
      borderBottomColor={resolvedBorderColor}
      style={style}
    >
      <Pressable onPress={toggle}>
        {renderHeader ? (
          renderHeader(isExpanded)
        ) : (
          <XStack
            alignItems="center"
            justifyContent="space-between"
            paddingVertical={resolvedHeaderPaddingV}
            paddingHorizontal={resolvedHeaderPaddingH}
            backgroundColor={headerBackgroundColor}
          >
            <Text
              style={[
                {
                  flex: 1,
                  fontSize: titleFontSize,
                  color: resolvedTitleColor,
                  fontWeight: titleFontWeight,
                  ...(titleFontFamily ? { fontFamily: titleFontFamily } : undefined),
                },
                titleStyle,
              ]}
            >
              {title}
            </Text>
            <Text
              style={{
                fontSize: chevronFontSize,
                color: resolvedChevronColor,
                marginLeft: spacing.sm,
              }}
            >
              {isExpanded ? chevronExpanded : chevronCollapsed}
            </Text>
          </XStack>
        )}
      </Pressable>

      {isExpanded && (
        <YStack
          paddingHorizontal={resolvedContentPaddingH}
          paddingBottom={resolvedContentPaddingB}
          backgroundColor={contentBackgroundColor}
        >
          {children}
        </YStack>
      )}
    </YStack>
  );
};
