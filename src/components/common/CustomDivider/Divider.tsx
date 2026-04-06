/*
 * Divider
 *
 * A horizontal rule that optionally splits around a centered label.
 * All colors fall back to theme tokens — no props are required.
 *
 * Usage — plain line (no text):
 *
 * <Divider />
 *
 * Usage — with a centered label (e.g. login screen "OR" separator):
 *
 * <Divider text="OR" />
 *
 * Usage — custom color, text color, and font size:
 *
 * <Divider
 *   text="Continue with"
 *   color={colors.divider}
 *   textColor={colors.dividerText}
 *   textSize={13}
 * />
 *
 * Usage — custom text style via textStyle prop:
 *
 * <Divider
 *   text="Section Title"
 *   textStyle={[textStyles.label, { color: colors.dividerText }]}
 * />
 */

import React from "react";
import {
  StyleProp,
  ViewStyle,
  TextStyle,
} from "react-native";
import { XStack, YStack, Text } from "tamagui";
import { useTheme } from "@/theme/ThemeContext";

// ─────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────

interface DividerProps {
  // When provided, the line splits and this text is centered between the two halves.
  // When omitted, a single plain line is rendered.
  text?: string;
  // Line color — falls back to theme divider color if not provided
  color?: string;
  // Line thickness in pixels — defaults to 1
  thickness?: number;
  // Label text color — falls back to theme dividerText color if not provided
  textColor?: string;
  // Label font size — defaults to 13
  textSize?: number;
  // Fully overrides the label text style — useful when you need a specific font or weight
  textStyle?: StyleProp<TextStyle>;
  // Applied to the outermost container — use to adjust margin, width, or alignment
  style?: StyleProp<ViewStyle>;
  // Width of the divider — defaults to "90%"
  width?: import('react-native').DimensionValue;
  // Vertical margin — defaults to 8
  marginVertical?: number;
  // Horizontal spacing between line halves and text — defaults to 10
  textSpacing?: number;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

function Divider({
  text,
  color,
  thickness = 1,
  textColor,
  textSize = 13,
  textStyle,
  style,
  width = '90%',
  marginVertical = 8,
  textSpacing = 10,
}: DividerProps) {

  const { colors } = useTheme();

  // Use caller-supplied colors first; fall back to theme divider tokens if not provided
  const resolvedColor     = color     ?? colors.divider;
  const resolvedTextColor = textColor ?? colors.dividerText;

  // Shared line style built once and reused for both halves (or the single plain line)
  const lineStyle = { borderBottomColor: resolvedColor, borderBottomWidth: thickness };

  // Plain divider — no text, renders as a single horizontal rule
  if (!text) {
    return (
      <YStack
        width={width}
        alignSelf="center"
        marginVertical={marginVertical}
        style={[lineStyle, style]}
        accessible={false} // decorative element — hidden from screen readers
      />
    );
  }

  // Text divider — two flex lines that grow equally on each side of the centered label
  return (
    <XStack
      width={width}
      alignSelf="center"
      marginVertical={marginVertical}
      alignItems="center"
      style={style}
    >
      <YStack flex={1} style={lineStyle} />
      <Text
        style={[
          { marginHorizontal: textSpacing, fontWeight: "500" },
          { color: resolvedTextColor, fontSize: textSize },
          textStyle, // textStyle is applied last so it can override color and fontSize if needed
        ]}
      >
        {text}
      </Text>
      <YStack flex={1} style={lineStyle} />
    </XStack>
  );
}

export default Divider;