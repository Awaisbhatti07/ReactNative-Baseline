/*
 * CustomDropdown
 *
 * A fully themed dropdown supporting single-select, multi-select, search, row icons,
 * and a clearable trigger. The list renders inside a Modal so it always floats above
 * other content, and it auto-flips above the trigger when there isn't enough space below.
 *
 * Usage — Single select:
 *
 * const [selected, setSelected] = useState<DropdownItem | null>(null);
 *
 * <CustomDropdown
 *   placeholder="Select country"
 *   items={COUNTRIES}
 *   selectedItem={selected}
 *   onSelectItem={(item) => setSelected(item)}
 *   onClear={() => setSelected(null)}
 *   clearable
 * />
 *
 * Usage — Multi-select (checkboxes + Done button):
 *
 * const [selected, setSelected] = useState<DropdownItem[]>([]);
 *
 * <CustomDropdown
 *   placeholder="Select skills"
 *   items={SKILLS}
 *   multiSelect
 *   selectedItems={selected}
 *   onSelectItems={(items) => setSelected(items)}
 *   clearable
 *   dropdownMaxHeight={320}
 * />
 *
 * Usage — With trigger icon and search disabled:
 *
 * <CustomDropdown
 *   placeholder="Select country"
 *   items={COUNTRIES}
 *   selectedItem={selected}
 *   onSelectItem={(item) => setSelected(item)}
 *   icon={Icons.globe}
 *   iconPosition="left"
 *   searchable={false}
 * />
 */

import React, { useState, useCallback, useRef } from "react";
import {
  View,
  TouchableOpacity,
  Pressable,
  Image,
  Modal,
  FlatList,
  TextInput,
  Dimensions,
  StyleProp,
  ViewStyle,
  ImageSourcePropType,
  Animated,
  ListRenderItemInfo,
} from "react-native";
import { YStack, XStack, Text } from "tamagui";
import { useTheme } from "@/theme/ThemeContext";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

// Base shape every item must have. Extend it with extra fields using an interface
// that intersects DropdownItem — see DropdownExample for the Country/Skill pattern.
export interface DropdownItem {
  id: string | number;
  text: string;
  [key: string]: unknown; // allows caller to attach domain-specific fields (e.g. code, level)
}

// Controls whether the trigger icon or the row icon sits on the left or right side
export type IconPosition = "left" | "right";

export interface CustomDropdownProps {
  placeholder?: string;
  items: DropdownItem[]; // full unfiltered list — search filtering is handled internally

  // ── Single-select ──────────────────────────────────────────────────────────
  // Controlled value for single-select mode. Pass null to show the placeholder.
  selectedItem?: DropdownItem | null;
  // Called immediately when the user taps a row; the dropdown closes automatically after.
  onSelectItem?: (item: DropdownItem) => void;

  // ── Multi-select ───────────────────────────────────────────────────────────
  // When true, rows show checkboxes and a Done button appears at the bottom of the list.
  multiSelect?: boolean;
  // Controlled array for multi-select mode. Pass [] to clear all selections.
  selectedItems?: DropdownItem[];
  // Called on every checkbox toggle with the full updated selection array.
  onSelectItems?: (items: DropdownItem[]) => void;

  // ── Clear button ───────────────────────────────────────────────────────────
  // Called when the user taps ✕ — you are responsible for resetting your state here.
  onClear?: () => void;
  // When true, an ✕ button appears in the trigger field whenever something is selected.
  clearable?: boolean;

  // ── Trigger icon (shown inside the input field) ────────────────────────────
  icon?: ImageSourcePropType;
  iconPosition?: IconPosition; // defaults to "left"

  // ── Row icon (shown on every item row inside the open list) ───────────────
  rowIcon?: ImageSourcePropType;
  rowIconPosition?: IconPosition; // defaults to "left"

  // ── Search ─────────────────────────────────────────────────────────────────
  // Filters the list in real time as the user types. Enabled by default.
  searchable?: boolean;
  searchPlaceholder?: string;

  // ── Layout / behaviour ────────────────────────────────────────────────────
  style?: StyleProp<ViewStyle>; // applied to the outer container, not the floating list
  // Caps the pixel height of the floating list. Defaults to 240.
  dropdownMaxHeight?: number;
  // When true the trigger is non-interactive and visually dimmed.
  disabled?: boolean;

  // ── Icon tint overrides ────────────────────────────────────────────────────
  iconTintColor?: string;    // overrides theme color for the trigger icon
  rowIconTintColor?: string; // overrides theme color for every row icon
}

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

const { height: SCREEN_H } = Dimensions.get("window");

// A pure CSS chevron drawn with two rotated borders — no image asset needed.
// The chevronUp style rotates it 180° when the dropdown is open.
function ChevronIcon({ open, color }: { open: boolean; color: string }): React.ReactElement {
  return (
    <YStack
      width={9}
      height={9}
      borderRightWidth={2}
      borderBottomWidth={2}
      borderColor={color}
      transform={open ? [{ rotate: "-135deg" }] : [{ rotate: "45deg" }]}
      marginBottom={open ? -3 : 3}
    />
  );
}

// Square checkbox used inside each multi-select row.
// Switches border and background between checked/unchecked states.
// The checkmark is drawn with two borders rotated into an L-shape.
function Checkbox({
  checked,
  borderColor,
  checkedBg,
  checkmarkColor,
  uncheckedBg,
}: {
  checked: boolean;
  borderColor: string;   // border color when unchecked
  checkedBg: string;     // background + border color when checked
  checkmarkColor: string;
  uncheckedBg: string;
}): React.ReactElement {
  return (
    <YStack
      width={20}
      height={20}
      borderRadius={5}
      borderWidth={2}
      alignItems="center"
      justifyContent="center"
      marginLeft={10}
      borderColor={checked ? checkedBg : borderColor}
      backgroundColor={checked ? checkedBg : uncheckedBg}
    >
      {checked ? (
        <YStack
          width={10}
          height={5}
          borderLeftWidth={2}
          borderBottomWidth={2}
          borderColor={checkmarkColor}
          transform={[{ rotate: "-45deg" }, { translateY: -1 }]}
        />
      ) : null}
    </YStack>
  );
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────

function CustomDropdown(props: CustomDropdownProps): React.ReactElement {
  const {
    placeholder = "Select…",
    items,
    selectedItem,
    onSelectItem,
    multiSelect = false,
    selectedItems = [],
    onSelectItems,
    onClear,
    clearable = false,
    icon,
    iconPosition = "left",
    rowIcon,
    rowIconPosition = "left",
    searchable = true,
    searchPlaceholder = "Search…",
    style,
    dropdownMaxHeight = 240,
    disabled = false,
    iconTintColor,
    rowIconTintColor,
  } = props;

  const { colors } = useTheme();

  // Use caller-supplied tints first; fall back to the theme icon color if not provided
  const resolvedIconTint    = iconTintColor    ?? colors.icon;
  const resolvedRowIconTint = rowIconTintColor ?? colors.icon;

  // open        — controls Modal visibility and chevron direction
  // searchQuery — live filter string typed by the user inside the search bar
  // dropPos     — absolute pixel coordinates of the floating list (measured from the trigger)
  const [open, setOpen]               = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dropPos, setDropPos]         = useState<{ top: number; left: number; width: number } | null>(null);

  // Used to measure the trigger field's on-screen position before opening the list
  const triggerRef = useRef<View>(null);
  // Drives both the opacity fade and the subtle scaleY entrance animation
  const fadeAnim   = useRef(new Animated.Value(0)).current;

  // Only run the filter when the query is non-empty to avoid unnecessary work
  const filteredItems: DropdownItem[] = searchQuery.trim() === ""
    ? items
    : items.filter((item) =>
        item.text.toLowerCase().includes(searchQuery.toLowerCase())
      );

  // Single-select: show the item's text. Multi-select: join all selected labels with a comma.
  const displayValue: string = multiSelect
    ? selectedItems.length === 0 ? "" : selectedItems.map((i) => i.text).join(", ")
    : selectedItem?.text ?? "";

  // Determines whether the ✕ clear button should be visible in the trigger field
  const hasSelection: boolean = multiSelect
    ? selectedItems.length > 0
    : selectedItem != null;

  // Measures the trigger to position the floating list directly below (or above) it.
  // Decides whether to flip above the trigger when there isn't enough screen space below.
  const openDropdown = useCallback(() => {
    if (disabled) return;
    triggerRef.current?.measure((_fx, _fy, w, _h, px, py) => {
      // Estimate total list height including optional search bar and Done button
      const SEARCH_BAR_H = searchable  ? 52 : 0;
      const DONE_BTN_H   = multiSelect ? 48 : 0;
      const listH = Math.min(items.length * 52 + SEARCH_BAR_H + DONE_BTN_H, dropdownMaxHeight);
      const spaceBelow = SCREEN_H - (py + _h);

      // Flip the list above the trigger if there isn't enough room below
      const goAbove = spaceBelow < listH + 16;
      setDropPos({
        top:   goAbove ? py - listH - 4 : py + _h + 4,
        left:  px,
        width: w,
      });
      setSearchQuery("");
      setOpen(true);
      Animated.timing(fadeAnim, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    });
  }, [disabled, items.length, dropdownMaxHeight, searchable, multiSelect, fadeAnim]);

  // Fades the list out before unmounting it so the close transition feels smooth
  const closeDropdown = useCallback(() => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      setOpen(false);
      setSearchQuery("");
    });
  }, [fadeAnim]);

  // In single-select mode, selecting an item immediately closes the dropdown
  const handleSingleSelect = useCallback(
    (item: DropdownItem) => { onSelectItem?.(item); closeDropdown(); },
    [onSelectItem, closeDropdown]
  );

  // In multi-select mode the dropdown stays open; items are toggled in/out of the selection array
  const handleMultiToggle = useCallback(
    (item: DropdownItem) => {
      const exists = selectedItems.some((s) => s.id === item.id);
      const next: DropdownItem[] = exists
        ? selectedItems.filter((s) => s.id !== item.id) // deselect: remove from array
        : [...selectedItems, item];                      // select: append to array
      onSelectItems?.(next);
    },
    [selectedItems, onSelectItems]
  );

  // Resets both single and multi-select state, then calls the caller's onClear handler
  const handleClear = useCallback(() => {
    if (multiSelect) onSelectItems?.([]);
    onClear?.();
  }, [multiSelect, onSelectItems, onClear]);

  // Renders a single row in the FlatList.
  // Highlights the background when selected and conditionally shows icon, label, and checkbox.
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<DropdownItem>): React.ReactElement => {
      const isSelected: boolean = multiSelect
        ? selectedItems.some((s) => s.id === item.id)
        : selectedItem?.id === item.id;

      return (
        <TouchableOpacity
          style={[
            {
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderBottomWidth: 0.5,
              borderBottomColor: colors.dropdownDivider,
            },
            isSelected ? { backgroundColor: colors.dropdownSelectedBg } : undefined,
          ]}
          onPress={() => multiSelect ? handleMultiToggle(item) : handleSingleSelect(item)}
          accessibilityRole="menuitem"
          accessibilityState={{ selected: isSelected }}
        >
          {/* Left row icon — only rendered when rowIconPosition is "left" */}
          {rowIcon && rowIconPosition === "left" ? (
            <Image
              source={rowIcon}
              style={{ width: 20, height: 20, resizeMode: "contain", marginRight: 4, tintColor: resolvedRowIconTint }}
              accessibilityElementsHidden
            />
          ) : null}

          {/* Row label — bolds and changes color to indicate the selected state */}
          <Text
            flex={1}
            fontSize={15}
            color={isSelected ? colors.dropdownSelectedText : colors.textPrimary}
            fontWeight={isSelected ? "600" : undefined}
            paddingLeft={rowIcon && rowIconPosition === "left" ? 6 : undefined}
            numberOfLines={1}
          >
            {item.text}
          </Text>

          {/* Right row icon — only rendered when rowIconPosition is "right" */}
          {rowIcon && rowIconPosition === "right" ? (
            <Image
              source={rowIcon}
              style={{ width: 20, height: 20, resizeMode: "contain", marginRight: 4, tintColor: resolvedRowIconTint }}
              accessibilityElementsHidden
            />
          ) : null}

          {/* Checkbox is only present in multi-select mode */}
          {multiSelect ? (
            <Checkbox
              checked={isSelected}
              borderColor={colors.border}
              checkedBg={colors.primary}
              checkmarkColor={colors.textOnPrimary}
              uncheckedBg={colors.dropdownCheckboxBg}
            />
          ) : null}
        </TouchableOpacity>
      );
    },
    [
      multiSelect, selectedItems, selectedItem,
      handleMultiToggle, handleSingleSelect,
      rowIcon, rowIconPosition, resolvedRowIconTint, colors,
    ]
  );

  // Stable string key extractor — avoids unnecessary row re-renders on list updates
  const keyExtractor = useCallback(
    (item: DropdownItem): string => String(item.id),
    []
  );

  return (
    <>
      {/* ── Trigger field ─────────────────────────────────────────────────────
          Always visible. Tapping it opens or closes the floating list. */}
      <YStack marginVertical={10} width="90%" alignSelf="center" style={style}>
        <Pressable onPress={open ? closeDropdown : openDropdown} disabled={disabled}>
          <XStack
            ref={triggerRef as any}
            alignItems="center"
            borderWidth={1}
            borderRadius={8}
            paddingHorizontal={10}
            paddingVertical={12}
            borderColor={open ? colors.borderFocus : colors.border}
            backgroundColor={disabled ? colors.bgNormal : colors.bgInput}
            {...(open ? {
              shadowColor:   colors.borderFocus,
              shadowOffset:  { width: 0, height: 0 },
              shadowOpacity: 0.18,
              shadowRadius:  4,
              elevation:     2,
            } : {})}
          >
            {/* Trigger icon on the left side */}
            {icon && iconPosition === "left" ? (
              <Image
                source={icon}
                style={{ width: 24, height: 24, resizeMode: "contain", tintColor: resolvedIconTint }}
                accessibilityElementsHidden
              />
            ) : null}

            {/* Display area — shows selected value or placeholder.
                pointerEvents="none" lets the Pressable behind it receive the tap. */}
            <YStack
              flex={1}
              pointerEvents="none"
              accessible
              accessibilityLabel={displayValue || placeholder}
              accessibilityRole="combobox"
              accessibilityState={{ expanded: open }}
            >
              <Text
                fontSize={16}
                color={displayValue ? colors.textPrimary : colors.textPlaceholder}
                paddingLeft={icon && iconPosition === "left" ? 8 : undefined}
                numberOfLines={1}
              >
                {displayValue || placeholder}
              </Text>
            </YStack>

            {/* Trigger icon on the right side */}
            {icon && iconPosition === "right" ? (
              <Image
                source={icon}
                style={{ width: 24, height: 24, resizeMode: "contain", marginHorizontal: 6, tintColor: resolvedIconTint }}
                accessibilityElementsHidden
              />
            ) : null}

            {/* Right-side controls: ✕ clear button (when applicable) + chevron */}
            <XStack alignItems="center" gap={8} paddingLeft={6}>
              {clearable && hasSelection ? (
                <TouchableOpacity
                  onPress={handleClear}
                  style={{ padding: 2 }}
                  accessibilityLabel="Clear selection"
                  accessibilityRole="button"
                  hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                >
                  <Text fontSize={14} fontWeight="600" color={colors.iconSubtle}>{"✕"}</Text>
                </TouchableOpacity>
              ) : null}
              <ChevronIcon open={open} color={colors.icon} />
            </XStack>
          </XStack>
        </Pressable>
      </YStack>

      {/* ── Floating list ─────────────────────────────────────────────────────
          Rendered in a Modal so it overlays sibling and parent views regardless
          of z-index or overflow settings on the parent screen. */}
      {open && dropPos ? (
        <Modal
          transparent
          animationType="none" // animation is handled manually via fadeAnim
          visible={open}
          onRequestClose={closeDropdown}
          statusBarTranslucent // list covers the status bar area on Android
        >
          {/* Full-screen invisible backdrop — tapping anywhere outside closes the list */}
          <Pressable
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "transparent" }}
            onPress={closeDropdown}
          />

          {/* List container: fades in and scales up slightly (0.92 → 1) on open */}
          <Animated.View
            style={[
              {
                position: "absolute",
                borderRadius: 10,
                borderWidth: 1,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.12,
                shadowRadius: 12,
                elevation: 8,
                overflow: "hidden",
              },
              {
                top:             dropPos.top,
                left:            dropPos.left,
                width:           dropPos.width,
                maxHeight:       dropdownMaxHeight,
                backgroundColor: colors.bgCard,
                borderColor:     colors.dropdownBorder,
                opacity:         fadeAnim,
                transform: [{
                  scaleY: fadeAnim.interpolate({
                    inputRange:  [0, 1],
                    outputRange: [0.92, 1],
                  }),
                }],
              },
            ]}
          >
            {/* Search bar — hidden when searchable={false} */}
            {searchable ? (
              <XStack
                alignItems="center"
                paddingHorizontal={12}
                paddingVertical={8}
                borderBottomWidth={0.5}
                backgroundColor={colors.dropdownSearchBg}
                borderBottomColor={colors.dropdownSearchBorder}
              >
                {/* Magnifying glass icon drawn with CSS shapes — no image asset needed */}
                <YStack
                  width={18}
                  height={18}
                  marginRight={8}
                  justifyContent="center"
                  alignItems="center"
                >
                  <YStack
                    width={11}
                    height={11}
                    borderRadius={6}
                    borderWidth={2}
                    position="absolute"
                    top={0}
                    left={0}
                    borderColor={colors.iconSubtle}
                  />
                  <YStack
                    width={2}
                    height={5}
                    borderRadius={1}
                    position="absolute"
                    bottom={0}
                    right={1}
                    transform={[{ rotate: "-45deg" }]}
                    backgroundColor={colors.iconSubtle}
                  />
                </YStack>

                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={colors.textPlaceholder}
                  style={{ flex: 1, fontSize: 15, paddingVertical: 4, color: colors.textPrimary }}
                  autoCorrect={false}
                  autoCapitalize="none"
                  clearButtonMode="while-editing" // iOS: shows a native ✕ inside the input
                />
              </XStack>
            ) : null}

            {/* bounces={false} keeps it feeling like a dropdown rather than a scroll view.
                keyboardShouldPersistTaps="handled" lets the user tap a row without
                first needing to dismiss the keyboard. */}
            <FlatList<DropdownItem>
              data={filteredItems}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <YStack paddingVertical={20} alignItems="center">
                  <Text fontSize={14} color={colors.textPlaceholder}>
                    No results found
                  </Text>
                </YStack>
              }
            />

            {/* Done button — only shown in multi-select mode.
                Displays the count of currently selected items next to the label. */}
            {multiSelect ? (
              <TouchableOpacity
                style={{ paddingVertical: 12, alignItems: "center", backgroundColor: colors.primary }}
                onPress={closeDropdown}
                accessibilityRole="button"
                accessibilityLabel="Done"
              >
                <Text fontSize={15} fontWeight="700" letterSpacing={0.3} color={colors.textOnPrimary}>
                  {selectedItems.length > 0 ? `Done (${selectedItems.length})` : "Done"}
                </Text>
              </TouchableOpacity>
            ) : null}
          </Animated.View>
        </Modal>
      ) : null}
    </>
  );
}

export default CustomDropdown;