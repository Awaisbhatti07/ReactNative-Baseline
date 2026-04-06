/*
 * BottomSheet
 *
 * Modal overlay that slides up from the bottom of the screen.
 * Fully decoupled — height, colors, handle, overlay, border radius are all injectable.
 *
 * Usage:
 *   <BottomSheet visible={isOpen} onClose={() => setIsOpen(false)}>
 *     <Text>Sheet content</Text>
 *   </BottomSheet>
 *
 *   <BottomSheet visible={isOpen} onClose={close} height={400} handleVisible={false}>
 *     <Text>Fixed height, no handle</Text>
 *   </BottomSheet>
 */

import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ViewStyle,
  StyleProp,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { YStack } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface BottomSheetProps {
  /** Whether the sheet is visible */
  visible: boolean;
  /** Called when the user taps the overlay or closes the sheet */
  onClose: () => void;
  /** Sheet content */
  children: React.ReactNode;
  /** Sheet height. Default: 50% of screen height */
  height?: number;
  /** Maximum height (fraction of screen). Default: 0.9 */
  maxHeightFraction?: number;
  /** Sheet background color. Default: colors.bgCard */
  backgroundColor?: string;
  /** Top border radius for the sheet. Default: radius.lg */
  borderRadius?: number;
  /** Overlay color. Default: colors.overlay */
  overlayColor?: string;
  /** Show the drag handle indicator. Default: true */
  handleVisible?: boolean;
  /** Handle width. Default: 40 */
  handleWidth?: number;
  /** Handle height. Default: 4 */
  handleHeight?: number;
  /** Handle color. Default: colors.bgNormal */
  handleColor?: string;
  /** Handle top margin. Default: spacing.sm */
  handleMarginTop?: number;
  /** Handle bottom margin. Default: spacing.sm */
  handleMarginBottom?: number;
  /** Content padding horizontal. Default: spacing.md */
  paddingHorizontal?: number;
  /** Content padding bottom. Default: spacing.lg */
  paddingBottom?: number;
  /** Animation duration in ms. Default: 300 */
  animationDuration?: number;
  /** Enable keyboard avoiding behavior. Default: true */
  keyboardAvoiding?: boolean;
  /** Close on overlay press. Default: true */
  closeOnOverlayPress?: boolean;
  /** Additional style for the sheet container */
  style?: StyleProp<ViewStyle>;
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

const SCREEN_HEIGHT = Dimensions.get('window').height;

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  children,
  height,
  maxHeightFraction = 0.9,
  backgroundColor,
  borderRadius,
  overlayColor,
  handleVisible = true,
  handleWidth = 40,
  handleHeight = 4,
  handleColor,
  handleMarginTop,
  handleMarginBottom,
  paddingHorizontal,
  paddingBottom,
  animationDuration = 300,
  keyboardAvoiding = true,
  closeOnOverlayPress = true,
  style,
}) => {
  const { colors, radius, spacing } = useTheme();

  const resolvedHeight = Math.min(height ?? SCREEN_HEIGHT * 0.5, SCREEN_HEIGHT * maxHeightFraction);
  const resolvedBg = backgroundColor ?? colors.bgCard;
  const resolvedRadius = borderRadius ?? radius.lg;
  const resolvedOverlay = overlayColor ?? colors.overlay;
  const resolvedHandleColor = handleColor ?? colors.bgNormal;
  const resolvedHandleMarginTop = handleMarginTop ?? spacing.sm;
  const resolvedHandleMarginBottom = handleMarginBottom ?? spacing.sm;
  const resolvedPaddingH = paddingHorizontal ?? spacing.md;
  const resolvedPaddingB = paddingBottom ?? spacing.lg;

  const slideAnim = useRef(new Animated.Value(resolvedHeight)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: animationDuration,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: animationDuration,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: resolvedHeight,
          duration: animationDuration,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: animationDuration,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, resolvedHeight, animationDuration, slideAnim, overlayAnim]);

  const sheetContent = (
    <>
      <Animated.View
        style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: resolvedOverlay,
          opacity: overlayAnim,
        }}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={closeOnOverlayPress ? onClose : undefined}
        />
      </Animated.View>

      <Animated.View
        style={[
          {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: resolvedHeight,
            backgroundColor: resolvedBg,
            borderTopLeftRadius: resolvedRadius,
            borderTopRightRadius: resolvedRadius,
            transform: [{ translateY: slideAnim }],
          },
          style,
        ]}
      >
        {handleVisible && (
          <YStack alignItems="center" marginTop={resolvedHandleMarginTop} marginBottom={resolvedHandleMarginBottom}>
            <YStack
              width={handleWidth}
              height={handleHeight}
              borderRadius={handleHeight / 2}
              backgroundColor={resolvedHandleColor}
            />
          </YStack>
        )}
        <YStack flex={1} paddingHorizontal={resolvedPaddingH} paddingBottom={resolvedPaddingB}>
          {children}
        </YStack>
      </Animated.View>
    </>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {sheetContent}
        </KeyboardAvoidingView>
      ) : (
        sheetContent
      )}
    </Modal>
  );
};
