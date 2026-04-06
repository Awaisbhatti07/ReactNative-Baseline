/**
 * ScreenContainer.tsx
 * Reusable safe-area screen wrapper for all top-level screens.
 *
 * Handles:
 *   - SafeAreaView with correct edges for each screen type
 *   - Android bezel / notch / cutout issues (content stays inside safe area)
 *   - StatusBar spacing on both platforms
 *   - Themed background color
 *   - Optional keyboard avoiding behavior
 *
 * Usage:
 *   // Standard screen (inside tab with AppHeader — top inset handled by header):
 *   <ScreenContainer edges={['bottom']}>
 *     <Text>Screen content</Text>
 *   </ScreenContainer>
 *
 *   // Full-screen (no header — needs top safe area):
 *   <ScreenContainer>
 *     <Text>Content with top + bottom safe areas</Text>
 *   </ScreenContainer>
 *
 *   // Modal screen:
 *   <ScreenContainer edges={['bottom']} isModal>
 *     <Text>Modal content</Text>
 *   </ScreenContainer>
 *
 *   // With keyboard avoiding (form screens):
 *   <ScreenContainer keyboardAvoiding>
 *     <TextInput />
 *   </ScreenContainer>
 */

import React from 'react';
import { Platform, KeyboardAvoidingView } from 'react-native';
import { YStack } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';

type Edge = 'top' | 'bottom' | 'left' | 'right';

interface ScreenContainerProps {
  children: React.ReactNode;
  /**
   * Which safe-area edges to apply padding for.
   * Default: ['top', 'bottom'] — correct for standalone screens.
   * Use ['bottom'] for screens inside AppShell (header handles top).
   * Use ['top', 'bottom'] for auth screens and full-screen modals.
   */
  edges?: Edge[];
  /** Background color override. Defaults to theme bgBase. */
  backgroundColor?: string;
  /** Wraps children in KeyboardAvoidingView. Use on form screens. */
  keyboardAvoiding?: boolean;
  /** Adds extra bottom padding for modal presentation on iOS. */
  isModal?: boolean;
  /** Test ID for testing frameworks */
  testID?: string;
}

export function ScreenContainer({
  children,
  edges = ['top', 'bottom'],
  backgroundColor,
  keyboardAvoiding = false,
  isModal = false,
  testID,
}: ScreenContainerProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const bg = backgroundColor ?? colors.bgBase;

  const paddingTop    = edges.includes('top')    ? insets.top    : 0;
  const paddingBottom = edges.includes('bottom') ? insets.bottom : 0;
  const paddingLeft   = edges.includes('left')   ? insets.left   : 0;
  const paddingRight  = edges.includes('right')  ? insets.right  : 0;

  // iOS modals with 'modal' presentation get a slight bottom inset
  // even when the device has no physical home indicator.
  const modalBottomPadding = isModal && Platform.OS === 'ios' && insets.bottom === 0 ? 16 : 0;

  const content = (
    <YStack
      flex={1}
      backgroundColor={bg}
      paddingTop={paddingTop}
      paddingBottom={paddingBottom + modalBottomPadding}
      paddingLeft={paddingLeft}
      paddingRight={paddingRight}
      testID={testID}
    >
      {children}
    </YStack>
  );

  if (keyboardAvoiding) {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {content}
      </KeyboardAvoidingView>
    );
  }

  return content;
}

export default ScreenContainer;
