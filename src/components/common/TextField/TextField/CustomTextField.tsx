/*
 * CustomTextField
 *
 * A single-line text input with two visual variants (default and outlined),
 * optional left/right icons, password toggle, date picker trigger,
 * and a built-in input filter system that strips disallowed characters on every keystroke.
 *
 * Usage — Default variant (underline-style input):
 *
 * <CustomTextField
 *   placeholder="Username"
 *   value={username}
 *   onChangeText={setUsername}
 *   leftIcon={Images.userSolid}
 * />
 *
 * Usage — Outlined variant with floating label:
 *
 * <CustomTextField
 *   variant="outlined"
 *   label="Email Address"
 *   value={email}
 *   onChangeText={setEmail}
 *   keyboardType="email-address"
 *   autoCapitalize="none"
 *   leftIcon={Images.userSolid}
 *   iconTintColor={colors.primary}
 *   supportingText="We'll never share your email"
 * />
 *
 * Usage — Password field (toggle eye icon added automatically):
 *
 * <CustomTextField
 *   variant="outlined"
 *   label="Password"
 *   value={password}
 *   onChangeText={setPassword}
 *   secureTextEntry
 *   supportingText="Min 8 characters"
 * />
 *
 * Usage — Date picker trigger (calendar icon added automatically):
 *
 * <CustomTextField
 *   variant="outlined"
 *   label="Date of Birth"
 *   value={dateString}
 *   onDateChange={(date) => setDateString(date.toLocaleDateString())}
 *   showCalendar
 *   supportingText="DD/MM/YYYY"
 * />
 *
 * Usage — Input filter (only allows hex characters):
 *
 * <CustomTextField
 *   variant="outlined"
 *   label="Hex Color Code"
 *   value={hex}
 *   onChangeText={setHex}
 *   inputFilter="custom"
 *   customFilterRegex={/[0-9a-fA-F]/}
 * />
 *
 * Usage — Validation error state:
 *
 * <CustomTextField
 *   variant="outlined"
 *   label="Phone Number"
 *   value={phone}
 *   onChangeText={setPhone}
 *   keyboardType="phone-pad"
 *   error={phone.length > 0 && phone.length < 10}
 *   errorText="Enter a valid 10-digit number"
 *   supportingText="Include country code"
 * />
 */

import React, { useState, useCallback, useRef } from "react";
import {
  TextInput,
  TouchableOpacity,
  Pressable,
  Platform,
  Image,
  Animated,
  StyleProp,
  ViewStyle,
  ImageSourcePropType,
} from "react-native";
import { YStack, XStack, Text } from "tamagui";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Icons, Images, Fonts, Animations } from '@/assets';
import { useTheme } from "@/theme/ThemeContext";

// ─────────────────────────────────────────────────────────────────────────────
// Input Filter
// ─────────────────────────────────────────────────────────────────────────────

// Defines which preset filter mode to apply on every keystroke.
// Use "allowedChars" to pass a whitelist string, or "custom" to pass your own regex.
export type InputFilterMode =
  | "alphabetsOnly"           // A-Z and a-z only
  | "digitsOnly"              // 0-9 only
  | "alphanumeric"            // letters and digits, no symbols or spaces
  | "alphanumericWithSpaces"  // letters, digits, and single spaces (collapses multiple spaces)
  | "noSpaces"                // any character except whitespace — useful for passwords/tokens
  | "emailChars"              // letters, digits, and @ . _ + - %
  | "phoneChars"              // digits and + - ( ) space
  | "allowedChars"            // whitelist: pass a string of permitted characters via allowedChars prop
  | "custom";                 // pass your own per-character test regex via customFilterRegex prop

// Strips disallowed characters from the input string based on the selected filter mode.
// Called on every onChangeText event before the value reaches the parent.
function applyFilter(
  text: string,
  mode: InputFilterMode,
  allowedChars?: string,
  customFilterRegex?: RegExp
): string {
  switch (mode) {
    case "alphabetsOnly":          return text.replace(/[^a-zA-Z]/g, "");
    case "digitsOnly":             return text.replace(/[^0-9]/g, "");
    case "alphanumeric":           return text.replace(/[^a-zA-Z0-9]/g, "");
    // Collapses consecutive spaces into one to prevent extra whitespace
    case "alphanumericWithSpaces": return text.replace(/[^a-zA-Z0-9 ]/g, "").replace(/ {2,}/g, " ");
    case "noSpaces":               return text.replace(/\s/g, "");
    case "emailChars":             return text.replace(/[^a-zA-Z0-9@._+\-%]/g, "");
    case "phoneChars":             return text.replace(/[^0-9 +\-()]/g, "");
    case "allowedChars": {
      if (!allowedChars) return text;
      // Escape special regex characters in the whitelist string before building the pattern
      const escaped = allowedChars.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      return text.replace(new RegExp(`[^${escaped}]`, "g"), "");
    }
    case "custom": {
      if (!customFilterRegex) return text;
      // Test each character individually against the regex and keep only matches
      return text.split("").filter((ch) => customFilterRegex.test(ch)).join("");
    }
    default: return text;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────

interface CustomTextFieldProps {
  value: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;

  // When true, the text is hidden and a show/hide eye icon appears on the right automatically
  secureTextEntry?: boolean;

  // Icons rendered inside the field on the left or right side
  leftIcon?: ImageSourcePropType;
  rightIcon?: ImageSourcePropType;

  // When true, the field becomes read-only and a calendar icon appears on the right.
  // Tapping anywhere on the field opens the date picker modal.
  showCalendar?: boolean;
  // Called when the user confirms a date in the picker
  onDateChange?: (date: Date) => void;

  style?: StyleProp<ViewStyle>;
  keyboardType?: React.ComponentProps<typeof TextInput>["keyboardType"];
  autoCapitalize?: React.ComponentProps<typeof TextInput>["autoCapitalize"];

  // Color overrides — each falls back to the corresponding theme color if omitted
  textColor?: string;
  placeholderColor?: string;
  borderColor?: string;
  backgroundColor?: string;
  // Tint applied to both left and right icons — defaults to colors.icon from theme
  iconTintColor?: string;

  // ── Layout props ───────────────────────────────────────────────────────────
  // Width of the wrapper. Default "90%".
  width?: import('react-native').DimensionValue;
  // Vertical margin of the wrapper. Default 10.
  marginVertical?: number;
  // Font size of the input text. Default 16.
  fontSize?: number;
  // Font family of the input text. Falls back to system default.
  fontFamily?: string;
  // Size (width & height) of left/right icons. Default 22 for outlined, 24 for default.
  iconSize?: number;
  // Border radius of the input container. Default 6 for outlined, 8 for default.
  borderRadius?: number;

  // ── Outlined variant props ─────────────────────────────────────────────────
  // Switch to "outlined" to get a bordered box with a floating animated label
  variant?: "default" | "outlined";
  // The floating label text — animates above the input when focused or filled
  label?: string;
  labelColor?: string;
  // Text shown below the field for hints or instructions
  supportingText?: string;
  supportingTextColor?: string;
  // When true, the border and label turn to error colors and errorText is shown instead of supportingText
  error?: boolean;
  errorText?: string;
  // Dims the field and disables all interaction including the date picker
  disabled?: boolean;
  // Overrides the focus border and label color — useful for branded inputs
  activeColor?: string;

  // ── Input filter props ─────────────────────────────────────────────────────
  // Activates character-level filtering on every keystroke
  inputFilter?: InputFilterMode;
  // Required when inputFilter="allowedChars" — string of permitted characters
  allowedChars?: string;
  // Required when inputFilter="custom" — regex tested against each individual character
  customFilterRegex?: RegExp;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

function CustomTextField({
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  leftIcon,
  rightIcon,
  showCalendar = false,
  onDateChange,
  style,
  keyboardType,
  autoCapitalize,
  textColor,
  placeholderColor,
  borderColor: borderColorProp,
  backgroundColor: backgroundColorProp,
  iconTintColor,
  width = '90%',
  marginVertical = 10,
  fontSize = 16,
  fontFamily,
  iconSize,
  borderRadius: borderRadiusProp,
  variant = "default",
  label,
  labelColor,
  supportingText,
  supportingTextColor,
  error = false,
  errorText,
  disabled = false,
  activeColor,
  inputFilter,
  allowedChars,
  customFilterRegex,
}: CustomTextFieldProps) {

  const { colors } = useTheme();

  // Use caller-supplied tint first; fall back to theme icon color if not provided
  const resolvedIconTint = iconTintColor ?? colors.icon;

  // isPasswordVisible — toggled by the eye icon; controls secureTextEntry on the input
  // isDatePickerVisible — controls the DateTimePickerModal visibility
  // isFocused — drives border highlight and floating label animation
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // labelAnim drives both the vertical position and font size of the floating label.
  // Initialized to 1 (floated) if the field already has a value on mount.
  const labelAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const inputRef  = useRef<TextInput>(null);

  // Runs the selected filter before passing the text up to the parent's onChangeText.
  // If no filter is set, the raw text is forwarded unchanged.
  const handleChangeText = useCallback(
    (text: string) => {
      if (!onChangeText) return;
      const filtered = inputFilter
        ? applyFilter(text, inputFilter, allowedChars, customFilterRegex)
        : text;
      onChangeText(filtered);
    },
    [onChangeText, inputFilter, allowedChars, customFilterRegex]
  );

  // Animates the label up and shrinks its font size when the field becomes active or filled
  const floatLabel = useCallback(() => {
    Animated.timing(labelAnim, { toValue: 1, duration: 140, useNativeDriver: false }).start();
  }, [labelAnim]);

  // Animates the label back down to placeholder position when the field is blurred and empty
  const sinkLabel = useCallback(() => {
    Animated.timing(labelAnim, { toValue: 0, duration: 140, useNativeDriver: false }).start();
  }, [labelAnim]);

  const handleFocus = useCallback(() => { setIsFocused(true);  floatLabel(); }, [floatLabel]);
  // Only sink the label on blur if the field is empty — keeps it floated when there's a value
  const handleBlur  = useCallback(() => { setIsFocused(false); if (!value) sinkLabel(); }, [sinkLabel, value]);

  // Sync label position when value changes programmatically (e.g. form pre-fill or clear)
  React.useEffect(() => {
    if (value) floatLabel();
    else if (!isFocused) sinkLabel();
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePasswordVisibility = useCallback(() => setIsPasswordVisible((p) => !p), []);
  const openDatePicker  = useCallback(() => setDatePickerVisible(true),  []);
  const closeDatePicker = useCallback(() => setDatePickerVisible(false), []);
  const handleDateConfirm = useCallback(
    (date: Date) => { closeDatePicker(); onDateChange?.(date); },
    [closeDatePicker, onDateChange]
  );

  // Determines which icon to show on the right side and in what priority order:
  // 1. secureTextEntry → eye / eye-off toggle
  // 2. showCalendar    → calendar icon
  // 3. rightIcon prop  → caller-supplied icon
  // 4. null            → no right icon
  const resolvedRightIcon: ImageSourcePropType | null = secureTextEntry
    ? isPasswordVisible ? Images.eyeOff : Images.eye
    : showCalendar
    ? Images.calendar
    : rightIcon ?? null;

  // Maps the right icon to its tap handler based on the same priority order
  const handleRightIconPress = secureTextEntry
    ? togglePasswordVisibility
    : showCalendar
    ? openDatePicker
    : undefined;

  // ── Outlined variant ───────────────────────────────────────────────────────
  // Renders a fully bordered box with an animated floating label, supporting text,
  // and error state. All colors are resolved with a clear priority: disabled > error > focused > default.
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

    // Label color follows the same priority as the border color
    const resolvedLabelColor = disabled
      ? colors.textDisabled
      : error
      ? colors.inputLabelError
      : isFocused
      ? (activeColor ?? colors.inputLabelFocus)
      : (labelColor ?? colors.inputLabelDefault);

    const resolvedBg               = disabled ? colors.inputBgDisabled : (backgroundColorProp ?? colors.bgInput);
    const resolvedSupportingColor  = supportingTextColor ?? colors.inputSupportingText;
    const resolvedTextColor        = textColor           ?? colors.textPrimary;
    const resolvedPlaceholderColor = placeholderColor    ?? colors.textPlaceholder;

    // When in error state, errorText replaces supportingText below the field
    const bottomText  = error ? errorText ?? supportingText : supportingText;
    const bottomColor = error ? colors.inputErrorText : resolvedSupportingColor;

    // Animated interpolations for the floating label:
    // labelTopAnim  — moves the label from inside the field (15) to above the border (-9)
    // labelSizeAnim — shrinks font from 16 (placeholder size) to 12 (floated size)
    // labelLeftAnim — shifts left offset to account for the left icon when present
    const labelTopAnim  = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [15, -9]  });
    const labelSizeAnim = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [16, 12]  });
    const labelLeftAnim = labelAnim.interpolate({ inputRange: [0, 1], outputRange: [leftIcon ? 42 : 12, 12] });

    // Tapping the wrapper focuses the TextInput or opens the date picker depending on mode.
    // The Pressable wraps the whole field so the user doesn't have to tap precisely on the input.
    const handleWrapperPress = () => {
      if (!disabled && !showCalendar) inputRef.current?.focus();
      else if (showCalendar && !disabled) openDatePicker();
    };

    const resolvedIconSize = iconSize ?? 22;

    return (
      <YStack marginVertical={marginVertical} width={width} alignSelf="center" style={style}>
        <Pressable onPress={handleWrapperPress} accessible={false}>
          <XStack
            alignItems="center"
            borderRadius={borderRadiusProp ?? 6}
            paddingHorizontal={12}
            paddingTop={16}
            paddingBottom={14}
            width="100%"
            position="relative"
            overflow="visible"
            borderColor={resolvedBorderColor}
            borderWidth={isFocused ? 2 : 1}
            backgroundColor={resolvedBg}
          >
            {/* Floating label — animates position and size based on focus/filled state.
                backgroundColor matches the field so it visually cuts through the border when floated. */}
            {label ? (
              <Animated.Text
                numberOfLines={1}
                pointerEvents="none"
                style={[
                  { position: "absolute" as const, backgroundColor: "transparent" },
                  { top: labelTopAnim, fontSize: labelSizeAnim, left: labelLeftAnim },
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

            {/* Left icon — hidden by accessibility since it's decorative */}
            {leftIcon ? (
              <Image
                source={leftIcon}
                style={[
                  { width: resolvedIconSize, height: resolvedIconSize, resizeMode: "contain" as const },
                  { tintColor: resolvedIconTint },
                  disabled ? { opacity: 0.4 } : undefined,
                ]}
                accessibilityElementsHidden
              />
            ) : null}

            {/* pointerEvents="none" on the wrapper when showCalendar or disabled,
                so taps fall through to the Pressable above instead of focusing the input */}
            <YStack
              pointerEvents={showCalendar || disabled ? "none" : "box-none"}
              flex={1}
            >
              <TextInput
                ref={inputRef}
                value={value}
                onChangeText={handleChangeText}
                // When a floating label is present, suppress the placeholder to avoid overlap
                placeholder={label ? undefined : placeholder}
                placeholderTextColor={resolvedPlaceholderColor}
                secureTextEntry={secureTextEntry && !isPasswordVisible}
                editable={!showCalendar && !disabled}
                keyboardType={keyboardType}
                autoCapitalize={autoCapitalize}
                onFocus={handleFocus}
                onBlur={handleBlur}
                style={[
                  { fontSize, paddingVertical: 0, margin: 0 },
                  { color: resolvedTextColor },
                  fontFamily        ? { fontFamily }       : undefined,
                  leftIcon          ? { paddingLeft: 8 }   : undefined,
                  resolvedRightIcon ? { paddingRight: 32 }  : undefined,
                  disabled          ? { opacity: 0.5 }      : undefined,
                ]}
              />
            </YStack>

            {/* Right icon button — handles password toggle, calendar open, or custom action */}
            {resolvedRightIcon ? (
              <TouchableOpacity
                onPress={disabled ? undefined : handleRightIconPress}
                style={{ position: "absolute" as const, right: 10, padding: 4 }}
                disabled={!handleRightIconPress || disabled}
                accessibilityLabel={
                  secureTextEntry
                    ? isPasswordVisible ? "Hide password" : "Show password"
                    : showCalendar ? "Open date picker" : undefined
                }
                accessibilityRole="button"
              >
                <Image
                  source={resolvedRightIcon}
                  style={[
                    { width: resolvedIconSize, height: resolvedIconSize, resizeMode: "contain" as const },
                    { tintColor: resolvedIconTint },
                    disabled ? { opacity: 0.4 } : undefined,
                  ]}
                />
              </TouchableOpacity>
            ) : null}
          </XStack>
        </Pressable>

        {/* Supporting text / error text row — only rendered when text is available */}
        {bottomText ? (
          <Text fontSize={12} lineHeight={16} marginTop={4} marginLeft={14} color={bottomColor}>
            {bottomText}
          </Text>
        ) : null}

        {/* Date picker modal — only mounted in outlined variant when showCalendar is true */}
        {showCalendar ? (
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="date"
            onConfirm={handleDateConfirm}
            onCancel={closeDatePicker}
            display={Platform.OS === "ios" ? "inline" : "default"}
          />
        ) : null}
      </YStack>
    );
  }

  // ── Default variant ────────────────────────────────────────────────────────
  // Simpler underline-style input with no label or supporting text.
  // Colors follow the same resolution pattern: caller override → theme fallback.
  const resolvedTextColor        = textColor        ?? colors.textPrimary;
  const resolvedPlaceholderColor = placeholderColor ?? colors.textPlaceholder;
  const resolvedBorderColor      = borderColorProp  ?? colors.inputBorder;
  const resolvedBg               = backgroundColorProp ?? colors.bgInput;
  const defaultIconSize          = iconSize ?? 24;

  return (
    <YStack marginVertical={marginVertical} width={width} alignSelf="center" style={style}>
      {/* Pressable wraps the whole field so tapping anywhere opens the date picker */}
      <Pressable
        onPress={showCalendar && !disabled ? openDatePicker : undefined}
        accessible={false}
      >
        <XStack
          alignItems="center"
          borderWidth={1}
          borderRadius={borderRadiusProp ?? 8}
          paddingHorizontal={10}
          paddingVertical={12}
          width="100%"
          backgroundColor={disabled ? colors.inputBgDisabled : resolvedBg}
          borderColor={disabled ? colors.inputBorderDisabled : resolvedBorderColor}
        >
          {/* Left icon — decorative, hidden from accessibility tree */}
          {leftIcon ? (
            <Image
              source={leftIcon}
              style={[
                { width: defaultIconSize, height: defaultIconSize, resizeMode: "contain" as const },
                { tintColor: resolvedIconTint },
                disabled ? { opacity: 0.4 } : undefined,
              ]}
              accessibilityElementsHidden
            />
          ) : null}

          {/* pointerEvents="none" when showCalendar or disabled so taps reach the Pressable wrapper */}
          <YStack
            pointerEvents={showCalendar || disabled ? "none" : "box-none"}
            flex={1}
          >
            <TextInput
              value={value}
              onChangeText={handleChangeText}
              placeholder={placeholder}
              secureTextEntry={secureTextEntry && !isPasswordVisible}
              editable={!showCalendar && !disabled}
              style={[
                { fontSize },
                { color: resolvedTextColor },
                fontFamily        ? { fontFamily }       : null,
                leftIcon          ? { paddingLeft: 8 }   : null,
                resolvedRightIcon ? { paddingRight: 36 }  : null,
                disabled          ? { opacity: 0.5 }      : null,
              ]}
              keyboardType={keyboardType}
              autoCapitalize={autoCapitalize}
              placeholderTextColor={resolvedPlaceholderColor}
            />
          </YStack>

          {/* Right icon button — password toggle, calendar, or custom icon */}
          {resolvedRightIcon ? (
            <TouchableOpacity
              onPress={disabled ? undefined : handleRightIconPress}
              style={{ position: "absolute" as const, right: 10 }}
              disabled={!handleRightIconPress || disabled}
              accessibilityLabel={
                secureTextEntry
                  ? isPasswordVisible ? "Hide password" : "Show password"
                  : showCalendar ? "Open date picker" : undefined
              }
              accessibilityRole="button"
            >
              <Image
                source={resolvedRightIcon}
                style={[
                  { width: defaultIconSize, height: defaultIconSize, resizeMode: "contain" as const },
                  { tintColor: resolvedIconTint },
                  disabled ? { opacity: 0.4 } : undefined,
                ]}
              />
            </TouchableOpacity>
          ) : null}
        </XStack>
      </Pressable>

      {/* Date picker modal — only mounted in default variant when showCalendar is true */}
      {showCalendar && !disabled ? (
        <DateTimePickerModal
          isVisible={isDatePickerVisible}
          mode="date"
          onConfirm={handleDateConfirm}
          onCancel={closeDatePicker}
          display={Platform.OS === "ios" ? "inline" : "default"}
        />
      ) : null}
    </YStack>
  );
}

export default CustomTextField;
