/**
 * DataRow.tsx
 * Reusable label–value row for detail cards.
 *
 * Usage:
 *   <DataRow label="Status" value="Active" />
 *   <DataRow label="Overdue" value="30 days" highlight isLast />
 */

import React from 'react';
import { XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

interface DataRowProps {
  label:      string;
  value:      string;
  /** Render the value in the error color (e.g. overdue amounts). */
  highlight?: boolean;
  /** Suppress the bottom border on the last row in a group. */
  isLast?:    boolean;
  /** Override label text color. Falls back to textSecondary. */
  labelColor?: string;
  /** Override value text color. Falls back to textPrimary (or error when highlighted). */
  valueColor?: string;
  /** Override bottom border color. Falls back to divider. */
  borderColor?: string;
  /** Override vertical padding. Default spacing.xs + 2. */
  paddingVertical?: number;
  /** Override bottom border width. Default 1. */
  borderBottomWidth?: number;
  /** Extra styles for the label Text. */
  labelStyle?: import('react-native').TextStyle;
  /** Extra styles for the value Text. */
  valueStyle?: import('react-native').TextStyle;
  /** Extra styles for the row container. */
  style?: import('react-native').StyleProp<import('react-native').ViewStyle>;
}

function DataRowInner({
  label,
  value,
  highlight = false,
  isLast = false,
  labelColor,
  valueColor,
  borderColor,
  paddingVertical: paddingVerticalProp,
  borderBottomWidth = 1,
  labelStyle,
  valueStyle,
  style,
}: DataRowProps) {
  const { colors, spacing, textStyles } = useTheme();

  const resolvedPaddingVertical = paddingVerticalProp ?? (spacing.xs + 2);

  return (
    <XStack
      justifyContent="space-between"
      alignItems="center"
      paddingVertical={resolvedPaddingVertical}
      borderBottomWidth={isLast ? 0 : borderBottomWidth}
      borderBottomColor={isLast ? undefined : (borderColor ?? colors.divider)}
      style={style}
    >
      <Text style={[textStyles.small, { color: labelColor ?? colors.textSecondary, flex: 1 }, labelStyle]}>
        {label}
      </Text>
      <Text style={[
        textStyles.smallMd,
        { color: valueColor ?? (highlight ? colors.error : colors.textPrimary), flex: 1, textAlign: 'right' },
        valueStyle,
      ]}>
        {value}
      </Text>
    </XStack>
  );
}

export const DataRow = React.memo(DataRowInner);
