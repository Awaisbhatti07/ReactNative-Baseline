/*
 * CustomTextArea
 *
 * A multi-line text input with two visual variants (default and outlined),
 * an optional character counter, supporting/error text, and disabled state.
 * Both variants pull colors from the theme by default — all color props are optional overrides.
 *
 * Usage — Default variant:
 *
 * <CustomTextArea
 *   placeholder="Write your bio..."
 *   value={bio}
 *   onChangeText={setBio}
 *   numberOfLines={4}
 *   maxLength={200}
 * />
 *
 * Usage — Outlined variant with floating label and supporting text:
 *
 * <CustomTextArea
 *   variant="outlined"
 *   label="Additional Notes"
 *   value={notes}
 *   onChangeText={setNotes}
 *   numberOfLines={5}
 *   maxLength={300}
 *   supportingText="Optional — add any extra details"
 * />
 *
 * Usage — Outlined variant with validation error:
 *
 * <CustomTextArea
 *   variant="outlined"
 *   label="Feedback"
 *   value={feedback}
 *   onChangeText={setFeedback}
 *   numberOfLines={6}
 *   maxLength={500}
 *   error={feedback.length > 0 && feedback.length < 20}
 *   errorText="Please provide at least 20 characters"
 *   supportingText="Tell us what you think"
 * />
 */

import React, { useState, useCallback, useRef } from "react";
import {
  TextInput,
  Animated,
  StyleProp,
  ViewStyle,
} from "react-native";
import { YStack, XStack, Text } from "tamagui";
import { useTheme } from "@/theme/ThemeContext";

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface CustomTextAreaProps {
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  // Controls the minimum visible height of the text area (rows × ~20px per line)
  numberOfLines?: number;
  // When provided, a live character counter is shown below the field (e.g. "42/200")
  maxLength?: number;

  // Color overrides — each falls back to the corresponding theme color if omitted
  textColor?: string;
  placeholderColor?: string;
  borderColor?: string;
  backgroundColor?: string;

  // ── Layout props ───────────────────────────────────────────────────────────
  // Width of the wrapper. Default "90%".
  width?: import('react-native').DimensionValue;
  // Vertical margin of the wrapper. Default 10.
  marginVertical?: number;
  // Font size of the input text. Default 16.
  fontSize?: number;
  // Font family of the input text. Falls back to system default.
  fontFamily?: string;
  // Border radius of the input container. Default 6 for outlined, 8 for default.
  borderRadius?: number;

  // ── Outlined variant props ─────────────────────────────────────────────────
  // Switch to "outlined" to get a bordered box with a floating animated label
  variant?: "default" | "outlined";
  // The floating label text — animates above the input when focused or filled
  label?: string;
  labelColor?: string;
  // Overrides the focus border and label color — useful for branded inputs
  activeColor?: string;
  // Text shown below the field for hints or instructions
  supportingText?: string;
  supportingTextColor?: string;
  // Dims the field and disables all interaction
  disabled?: boolean;
  // When true, border and label switch to error colors and errorText replaces supportingText
  error?: boolean;
  errorText?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

function CustomTextArea({
  value,
  onChangeText,
  placeholder,
  style,
  numberOfLines = 4,
  maxLength,
  textColor,
  placeholderColor,
  borderColor: borderColorProp,
  backgroundColor: backgroundColorProp,
  width = '90%',
  marginVertical = 10,
  fontSize = 16,
  fontFamily,
  borderRadius: borderRadiusProp,
  variant = "default",
  label,
  labelColor,
  activeColor,
  supportingText,
  supportingTextColor,
  disabled = false,
  error = false,
  errorText,
}: CustomTextAreaProps) {

  const { colors } = useTheme();

  // isFocused — drives border highlight and floating label animation in the outlined variant
  // labelAnim — Animated.Value that interpolates label position and font size (0 = sunk, 1 = floated)
  const [isFocused, setIsFocused] = useState(false);
  const labelAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const inputRef  = useRef<TextInput>(null);

  // Animates the label up and shrinks its font size when the field becomes active or filled
  const floatLabel = useCallback(() => {
    Animated.timing(labelAnim, { toValue: 1, duration: 140, useNativeDriver: false }).start();
  }, [labelAnim]);

  // Animates the label back down to placeholder position when the field is blurred and empty
  const sinkLabel = useCallback(() => {
    Animated.timing(labelAnim, { toValue: 0, duration: 140, useNativeDriver: false }).start();
  }, [labelAnim]);

  const handleFocus = useCallback(() => { setIsFocused(true);  floatLabel(); }, [floatLabel]);
  // Only sink the label on blur when the field is empty — keeps it floated when there's a value
  const handleBlur  = useCallback(() => { setIsFocused(false); if (!value) sinkLabel(); }, [sinkLabel, value]);

  // Sync label position when value changes programmatically (e.g. form pre-fill or external clear)
  React.useEffect(() => {
    if (value) floatLabel();
    else if (!isFocused) sinkLabel();
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Outlined variant ───────────────────────────────────────────────────────
  // Renders a bordered box with a floating animated label, supporting/error text,
  // and a character counter. Color priority: disabled > error > focused > caller override > theme.
  if (variant === "outlined") {
    const isFloated = isFocused || !!value;

    // Border color priority: disabled → error → focused → caller override → theme default
    const resolvedBorderColor = disabled
      ? colors.inputBorderDisabled
      : error
      ? colors.inputBorderError
      : isFocused
      ? (activeColor ?? colors.inputBorderFocus)
      : (borderColorProp ?? colors.inputBorder);

    // Label color follows the same priority as the border
    const resolvedLabelColor = disabled
      ? colors.textDisabled
      : error
      ? colors.inputLabelError
      : isFocused
      ? (activeColor ?? colors.inputLabelFocus)
      : (labelColor ?? colors.inputLabelDefault);

    const resolvedBg               = disabled ? colors.inputBgDisabled : (backgroundColorProp ?? colors.bgInput);
    const resolvedTextColor        = textColor        ?? colors.textPrimary;
    const resolvedPlaceholderColor = placeholderColor ?? colors.textPlaceholder;
    const resolvedSupportingColor  = supportingTextColor ?? colors.inputSupportingText;

    // When in error state, errorText replaces supportingText; errorText falls back to supportingText if not set
    const bottomText  = error ? errorText ?? supportingText : supportingText;
    const bottomColor = error ? colors.inputErrorText : resolvedSupportingColor;

    // labelTopAnim  — moves the label from inside the field (20) to above the border (-9)
    // labelSizeAnim — shrinks font from 16 (placeholder size) to 12 (floated label size)
    const labelTopAnim  = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [20, -9]  });
    const labelSizeAnim = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 12]  });

    // Live character counter string — only calculated when maxLength is provided
    const charCount = maxLength ? `${value.length}/${maxLength}` : null;

    return (
      <YStack marginVertical={marginVertical} width={width} alignSelf="center" style={style}>
        <YStack
          borderRadius={borderRadiusProp ?? 6}
          paddingHorizontal={12}
          paddingTop={20}
          paddingBottom={12}
          width="100%"
          position="relative"
          overflow="visible"
          borderColor={resolvedBorderColor}
          borderWidth={isFocused ? 2 : 1}
          backgroundColor={resolvedBg}
          minHeight={numberOfLines * 20 + 32}
        >
          {/* Floating label — animates position and size based on focus/filled state.
              backgroundColor matches the field so it visually cuts through the border when floated. */}
          {label ? (
            <Animated.Text
              numberOfLines={1}
              pointerEvents="none"
              style={[
                { position: "absolute" as const, left: 12, backgroundColor: "transparent" },
                { top: labelTopAnim, fontSize: labelSizeAnim },
                {
                  color:             resolvedLabelColor,
                  backgroundColor:   isFloated ? resolvedBg : "transparent",
                  paddingHorizontal: isFloated ? 3 : 0,
                },
              ]}
            >
              {label}
            </Animated.Text>
          ) : null}

          {/* textAlignVertical="top" ensures text starts at the top-left, not vertically centered */}
          <TextInput
            ref={inputRef}
            value={value}
            onChangeText={onChangeText}
            // Suppress placeholder when a floating label is present to avoid visual overlap
            placeholder={label ? undefined : placeholder}
            placeholderTextColor={resolvedPlaceholderColor}
            editable={!disabled}
            multiline
            numberOfLines={numberOfLines}
            maxLength={maxLength}
            textAlignVertical="top"
            onFocus={handleFocus}
            onBlur={handleBlur}
            style={[
              { fontSize, padding: 0 },
              { color: resolvedTextColor, minHeight: numberOfLines * 20 },
              fontFamily ? { fontFamily } : undefined,
              disabled ? { opacity: 0.5 } : undefined,
            ]}
          />
        </YStack>

        {/* Footer row: supporting/error text on the left, character counter on the right */}
        <XStack justifyContent="space-between" alignItems="center" marginTop={4} paddingHorizontal={4}>
          {bottomText ? (
            <Text fontSize={12} lineHeight={16} flex={1} marginLeft={10} color={bottomColor}>
              {bottomText}
            </Text>
          ) : <YStack />}
          {charCount ? (
            <Text fontSize={12} marginLeft={8} color={colors.textSecondary}>
              {charCount}
            </Text>
          ) : null}
        </XStack>
      </YStack>
    );
  }

  // ── Default variant ────────────────────────────────────────────────────────
  // Simpler bordered text area with no label, no supporting text, and a bottom-right counter.
  // Colors resolve in the same order: caller override → theme fallback.
  const resolvedTextColor        = textColor        ?? colors.textPrimary;
  const resolvedPlaceholderColor = placeholderColor ?? colors.textPlaceholder;
  const resolvedBorderColor      = borderColorProp  ?? colors.inputBorder;
  const resolvedBg               = backgroundColorProp ?? colors.bgInput;

  const charCount = maxLength ? `${value.length}/${maxLength}` : null;

  return (
    <YStack marginVertical={marginVertical} width={width} alignSelf="center" style={style}>
      <YStack
        borderWidth={1}
        borderRadius={borderRadiusProp ?? 8}
        paddingHorizontal={12}
        paddingVertical={12}
        width="100%"
        backgroundColor={disabled ? colors.inputBgDisabled : resolvedBg}
        borderColor={disabled ? colors.inputBorderDisabled : resolvedBorderColor}
        minHeight={numberOfLines * 20 + 24}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={resolvedPlaceholderColor}
          editable={!disabled}
          multiline
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          textAlignVertical="top"
          style={[
            { fontSize, padding: 0 },
            { color: resolvedTextColor, minHeight: numberOfLines * 20 },
            fontFamily ? { fontFamily } : undefined,
            disabled ? { opacity: 0.5 } : undefined,
          ]}
        />
      </YStack>

      {/* Character counter — only shown when maxLength is provided */}
      {charCount ? (
        <Text fontSize={12} textAlign="right" marginTop={4} marginRight={4} color={colors.textSecondary}>
          {charCount}
        </Text>
      ) : null}
    </YStack>
  );
}

export default CustomTextArea;
