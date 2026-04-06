/*
 * SearchBar
 *
 * Text input styled as a search bar with optional left icon, clear button, and cancel action.
 * Fully decoupled — height, colors, border, icon, fonts are all injectable.
 *
 * Usage:
 *   <SearchBar value={query} onChangeText={setQuery} placeholder="Search contracts..." />
 *   <SearchBar
 *     value={query}
 *     onChangeText={setQuery}
 *     showCancel
 *     onCancel={() => { setQuery(''); Keyboard.dismiss(); }}
 *   />
 */

import React, { useRef } from 'react';
import {
  Pressable,
  TextInput,
  TextInputProps,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { XStack, YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface SearchBarProps extends Omit<TextInputProps, 'style'> {
  /** Current search value */
  value: string;
  /** Called when the text changes */
  onChangeText: (text: string) => void;
  /** Height of the search bar. Default: 42 */
  height?: number;
  /** Background color. Default: colors.bgInput */
  backgroundColor?: string;
  /** Border width. Default: 1 */
  borderWidth?: number;
  /** Border color. Default: colors.inputBorder */
  borderColor?: string;
  /** Border radius. Default: radius.md */
  borderRadius?: number;
  /** Horizontal padding. Default: spacing.md */
  paddingHorizontal?: number;
  /** Search icon character. Default: '🔍' (set to empty string to hide) */
  searchIcon?: string;
  /** Search icon font size. Default: 16 */
  searchIconSize?: number;
  /** Gap between icon and input. Default: spacing.sm */
  iconGap?: number;
  /** Input font size. Default: 15 */
  fontSize?: number;
  /** Input font family */
  fontFamily?: string;
  /** Input text color. Default: colors.textPrimary */
  textColor?: string;
  /** Placeholder text color. Default: colors.textPlaceholder */
  placeholderColor?: string;
  /** Show clear button when value is non-empty. Default: true */
  showClear?: boolean;
  /** Clear button character. Default: '✕' */
  clearChar?: string;
  /** Clear button font size. Default: 14 */
  clearFontSize?: number;
  /** Clear button color. Default: colors.iconSubtle */
  clearColor?: string;
  /** Show cancel text button. Default: false */
  showCancel?: boolean;
  /** Cancel button label. Default: 'Cancel' */
  cancelLabel?: string;
  /** Cancel button color. Default: colors.primary */
  cancelColor?: string;
  /** Cancel button font size. Default: 14 */
  cancelFontSize?: number;
  /** Cancel button font family */
  cancelFontFamily?: string;
  /** Called when cancel is pressed */
  onCancel?: () => void;
  /** Width. Default: '100%' */
  width?: StyleProp<ViewStyle> extends { width?: infer W } ? W : any;
  /** Additional style for the outer container */
  style?: StyleProp<ViewStyle>;
  /** Additional style for the text input */
  inputStyle?: StyleProp<TextStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export const SearchBar = React.memo<SearchBarProps>(function SearchBar({
  value,
  onChangeText,
  height = 42,
  backgroundColor,
  borderWidth = 1,
  borderColor,
  borderRadius,
  paddingHorizontal,
  searchIcon = '🔍',
  searchIconSize = 16,
  iconGap,
  fontSize = 15,
  fontFamily,
  textColor,
  placeholderColor,
  showClear = true,
  clearChar = '✕',
  clearFontSize = 14,
  clearColor,
  showCancel = false,
  cancelLabel = 'Cancel',
  cancelColor,
  cancelFontSize = 14,
  cancelFontFamily,
  onCancel,
  style,
  inputStyle,
  ...textInputProps
}) {
  const { colors, radius, spacing } = useTheme();
  const inputRef = useRef<TextInput>(null);

  const resolvedBg = backgroundColor ?? colors.bgInput;
  const resolvedBorderColor = borderColor ?? colors.inputBorder;
  const resolvedRadius = borderRadius ?? radius.md;
  const resolvedPaddingH = paddingHorizontal ?? spacing.md;
  const resolvedGap = iconGap ?? spacing.sm;
  const resolvedTextColor = textColor ?? colors.textPrimary;
  const resolvedPlaceholderColor = placeholderColor ?? colors.textPlaceholder;
  const resolvedClearColor = clearColor ?? colors.iconSubtle;
  const resolvedCancelColor = cancelColor ?? colors.primary;

  return (
    <XStack alignItems="center" gap={spacing.sm} style={style}>
      <XStack
        flex={1}
        height={height}
        backgroundColor={resolvedBg}
        borderWidth={borderWidth}
        borderColor={resolvedBorderColor}
        borderRadius={resolvedRadius}
        alignItems="center"
        paddingHorizontal={resolvedPaddingH}
        gap={resolvedGap}
      >
        {searchIcon ? (
          <Text style={{ fontSize: searchIconSize }}>{searchIcon}</Text>
        ) : null}

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor={resolvedPlaceholderColor}
          style={[
            {
              flex: 1,
              fontSize,
              color: resolvedTextColor,
              padding: 0,
              ...(fontFamily ? { fontFamily } : undefined),
            },
            inputStyle,
          ]}
          returnKeyType="search"
          autoCorrect={false}
          {...textInputProps}
        />

        {showClear && value.length > 0 && (
          <Pressable
            onPress={() => {
              onChangeText('');
              inputRef.current?.focus();
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={{ fontSize: clearFontSize, color: resolvedClearColor, fontWeight: '700' }}>
              {clearChar}
            </Text>
          </Pressable>
        )}
      </XStack>

      {showCancel && (
        <Pressable onPress={onCancel}>
          <Text
            style={{
              fontSize: cancelFontSize,
              color: resolvedCancelColor,
              ...(cancelFontFamily ? { fontFamily: cancelFontFamily } : undefined),
            }}
          >
            {cancelLabel}
          </Text>
        </Pressable>
      )}
    </XStack>
  );
});
