/*
 * GenericSegmentedControl
 *
 * A fully animated segmented control. The active segment slides smoothly
 * using an Animated.View — no native driver required.
 * Width can be fixed or dynamic (auto-measured from layout).
 *
 * Usage:
 *
 * <GenericSegmentedControl
 *   data={[
 *     { label: "All",    value: "all"    },
 *     { label: "Active", value: "active" },
 *     { label: "Done",   value: "done"   },
 *   ]}
 *   initialIndex={0}
 *   onChange={(item, index) => console.log(item.value, index)}
 *   width={320}                            // omit to auto-size from parent width
 *   backgroundColor={colors.bgNormal}
 *   activeBackgroundColor={colors.primaryLight}
 *   activeTextColor={colors.segmentActiveText}
 *   inactiveTextColor={colors.segmentInactiveText}
 *   borderRadius={8}
 *   padding={3}
 * />
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  TouchableOpacity,
  Animated,
  LayoutChangeEvent,
  ViewStyle,
  TextStyle,
} from "react-native";
import { XStack, Text } from "tamagui";
import { useTheme } from '@/theme/ThemeContext';

export interface SegmentItem {
  label?: string;
  value?: any;
}

interface GenericSegmentedControlProps {
  data: SegmentItem[];
  onChange?: (item: SegmentItem, index: number) => void;
  initialIndex?: number;

  containerStyle?: ViewStyle;
  width?: number; // omit to measure width automatically from layout
  backgroundColor?: string;
  borderRadius?: number;
  padding?: number;

  activeBackgroundColor?: string;
  activeTextColor?: string;
  inactiveTextColor?: string;

  textStyle?: TextStyle;
  activeTextStyle?: TextStyle;
  inactiveTextStyle?: TextStyle;

  animationDuration?: number;
}

const GenericSegmentedControl: React.FC<GenericSegmentedControlProps> = ({
  data = [],
  onChange = () => { },
  initialIndex = 0,

  containerStyle,
  width,
  backgroundColor: backgroundColorProp,
  borderRadius = 12,
  padding = 4,

  activeBackgroundColor: activeBackgroundColorProp,
  activeTextColor: activeTextColorProp,
  inactiveTextColor: inactiveTextColorProp,

  textStyle,
  activeTextStyle,
  inactiveTextStyle,

  animationDuration = 250,
}) => {
  const { colors } = useTheme();

  const backgroundColor = backgroundColorProp ?? colors.bgNormal;
  const activeBackgroundColor = activeBackgroundColorProp ?? colors.bgCard;
  const activeTextColor = activeTextColorProp ?? colors.textPrimary;
  const inactiveTextColor = inactiveTextColorProp ?? colors.textSecondary;

  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const [containerWidth, setContainerWidth] = useState(width || 0);

  const animatedValue = useRef(new Animated.Value(initialIndex)).current;

  // Each segment gets an equal share of the inner width (total minus padding on both sides)
  const segmentWidth =
    data.length > 0 && containerWidth > 0
      ? (containerWidth - padding * 2) / data.length
      : 0;

  // Slide the active indicator whenever the selected index changes
  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: selectedIndex,
      duration: animationDuration,
      useNativeDriver: false,
    }).start();
  }, [selectedIndex, animatedValue, animationDuration]);

  // Map each segment index to its pixel offset so the indicator slides correctly
  const translateX = useMemo(
    () => animatedValue.interpolate({
      inputRange: data.map((_, i) => i),
      outputRange: data.map((_, i) => i * segmentWidth + padding),
    }),
    [animatedValue, data.length, segmentWidth, padding],
  );

  // Only measure from layout when no fixed width is provided
  const onContainerLayout = (e: LayoutChangeEvent) => {
    if (!width) {
      setContainerWidth(e.nativeEvent.layout.width);
    }
  };

  return (
    <XStack
      onLayout={onContainerLayout}
      position="relative"
      overflow="hidden"
      backgroundColor={backgroundColor}
      borderRadius={borderRadius}
      padding={padding}
      width={width}
      style={containerStyle}
    >
      {/* Sliding active background — rendered behind labels via pointerEvents="none" */}
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            width: segmentWidth,
            backgroundColor: activeBackgroundColor,
            borderRadius,
            top: padding,
            bottom: padding,
            transform: [{ translateX }],
          }}
        />
      )}

      {data.map((item, index) => {
        const isActive = selectedIndex === index;

        return (
          <TouchableOpacity
            key={index}
            activeOpacity={0.8}
            style={{
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 10,
              width: segmentWidth,
            }}
            onPress={() => {
              setSelectedIndex(index);
              onChange(item, index);
            }}
          >
            <Text
              fontSize={14}
              fontWeight="600"
              color={isActive ? activeTextColor : inactiveTextColor}
              style={[
                textStyle,
                isActive ? activeTextStyle : inactiveTextStyle,
              ]}
            >
              {/* Fall back to stringified value if no label is provided */}
              {item.label ?? String(item.value ?? "")}
            </Text>
          </TouchableOpacity>
        );
      })}
    </XStack>
  );
};

export default GenericSegmentedControl;