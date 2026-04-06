/*
 * OTPInput
 *
 * A row of individual digit boxes for entering one-time passcodes.
 * Supports 4 or 6 digit lengths. Focus automatically advances to the next box
 * on input and moves back on Backspace. Each box changes border color to reflect
 * its current state: empty, focused, or filled.
 *
 * Usage — 4-digit OTP:
 *
 * const [otp, setOtp] = useState("");
 *
 * <OTPInput
 *   length={4}
 *   value={otp}
 *   onChangeText={setOtp}
 *   boxBorderColor={colors.border}
 *   boxBorderColorFocused={colors.borderFocus}
 *   boxBorderColorFilled={colors.primary}
 *   textColor={colors.textPrimary}
 *   boxBackgroundColor={colors.bgInput}
 * />
 *
 * Usage — 6-digit OTP (all color props are optional, fall back to theme):
 *
 * <OTPInput
 *   length={6}
 *   value={otp}
 *   onChangeText={setOtp}
 * />
 */

import React, { useRef, useState, useCallback } from "react";
import {
  TextInput,
  StyleProp,
  ViewStyle,
} from "react-native";
import { XStack } from "tamagui";
import { useTheme } from "@/theme/ThemeContext";

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface OTPInputProps {
  // Number of digit boxes to render — only 4 or 6 are supported
  length?: 4 | 6;
  value: string;
  // Called with the updated OTP string on every digit change
  onChangeText: (otp: string) => void;
  style?: StyleProp<ViewStyle>;

  // Color overrides — each falls back to the corresponding theme color if omitted
  boxBorderColor?: string;         // border color when a box is empty and unfocused
  boxBackgroundColor?: string;     // background color of every box
  boxBorderColorFocused?: string;  // border color of the currently focused box
  textColor?: string;
  boxBorderColorFilled?: string;   // border color of a box that has a digit in it

  // Layout overrides
  /** Max size (width & height) of each box. Default 60. */
  boxSize?: number;
  /** Gap between boxes. Default 12. */
  gap?: number;
  /** Border radius of each box. Default 8. */
  borderRadius?: number;
  /** Font size of the digit. Default 24. */
  fontSize?: number;
  /** Font weight of the digit. Default "600". */
  fontWeight?: import('react-native').TextStyle['fontWeight'];
  /** Font family of the digit. Falls back to system default. */
  fontFamily?: string;
  /** Width of the wrapper row. Default "90%". */
  width?: import('react-native').DimensionValue;
  /** Vertical margin. Default 10. */
  marginVertical?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

function OTPInput({
  length = 4,
  value,
  onChangeText,
  style,
  boxBorderColor,
  boxBackgroundColor,
  boxBorderColorFocused,
  textColor,
  boxBorderColorFilled,
  boxSize = 60,
  gap: gapProp = 12,
  borderRadius: borderRadiusProp = 8,
  fontSize = 24,
  fontWeight = '600',
  fontFamily,
  width = '90%',
  marginVertical = 10,
}: OTPInputProps) {

  const { colors } = useTheme();

  // Use caller-supplied colors first; fall back to theme values if not provided
  const resolvedBorderColor        = boxBorderColor        ?? colors.inputBorder;
  const resolvedBg                 = boxBackgroundColor    ?? colors.bgInput;
  const resolvedBorderColorFocused = boxBorderColorFocused ?? colors.inputBorderFocus;
  const resolvedTextColor          = textColor             ?? colors.textPrimary;
  const resolvedBorderColorFilled  = boxBorderColorFilled  ?? colors.primary;

  // focusedIndex — tracks which box is currently active so we can apply the focused border color
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // Array of refs, one per box, used to programmatically move focus between inputs
  const inputRefs = useRef<Array<TextInput | null>>([]);

  // Pad the value string to `length` with spaces so every box always has a defined character,
  // then split into an array — each element drives one box's value
  const digits = value.padEnd(length, " ").split("").slice(0, length);

  // Handles input for a single box.
  // On entry: strips non-digits, fills the box, and advances focus to the next box.
  // On delete (empty string): clears the box and moves focus back to the previous box.
  const handleChangeText = useCallback(
    (text: string, index: number) => {
      const digit = text.replace(/[^0-9]/g, "");
      if (digit.length === 0) {
        // User deleted — clear this box and go back one
        const newValue = digits.map((d, i) => (i === index ? "" : d)).join("");
        onChangeText(newValue.trim());
        if (index > 0) inputRefs.current[index - 1]?.focus();
        return;
      }
      // User typed a digit — fill this box and advance to the next
      const newDigits  = [...digits];
      newDigits[index] = digit[0]; // only take the first character in case of paste
      const newValue   = newDigits.join("").trim();
      onChangeText(newValue);
      if (index < length - 1 && digit.length > 0) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [digits, length, onChangeText]
  );

  // Handles the Backspace key specifically — when the current box is already empty,
  // Backspace should move focus back to the previous box so the user can delete from there
  const handleKeyPress = useCallback(
    (e: any, index: number) => {
      if (e.nativeEvent.key === "Backspace" && !digits[index].trim()) {
        if (index > 0) inputRefs.current[index - 1]?.focus();
      }
    },
    [digits]
  );

  return (
    <XStack
      justifyContent="center"
      alignItems="center"
      gap={gapProp}
      width={width}
      alignSelf="center"
      marginVertical={marginVertical}
      style={style}
    >
      {digits.map((digit, index) => {
        const isFocused = focusedIndex === index;
        const isFilled  = !!digit.trim(); // true if this box contains a digit

        // Box border color priority: focused → filled → empty/default
        const boxBorder = isFocused
          ? resolvedBorderColorFocused
          : isFilled
          ? resolvedBorderColorFilled
          : resolvedBorderColor;

        return (
          <TextInput
            key={index}
            ref={(ref) => { inputRefs.current[index] = ref; }}
            value={digit.trim()} // trim to hide the space placeholder from the UI
            onChangeText={(text) => handleChangeText(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(null)}
            keyboardType="number-pad" // shows numeric keyboard, no symbols
            maxLength={1}
            selectTextOnFocus // highlights existing digit so next keystroke replaces it
            style={{
              flex: 1,
              aspectRatio: 1,
              maxWidth: boxSize,
              maxHeight: boxSize,
              borderRadius: borderRadiusProp,
              fontSize,
              fontWeight,
              fontFamily,
              textAlign: "center",
              borderColor:     boxBorder,
              borderWidth:     isFocused ? 2 : 1,
              backgroundColor: resolvedBg,
              color:           resolvedTextColor,
            }}
          />
        );
      })}
    </XStack>
  );
}

export default OTPInput;
