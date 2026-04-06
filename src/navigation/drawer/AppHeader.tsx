/**
 * AppHeader.tsx
 * Persistent top header rendered by AppShell above all tab content.
 * Screens configure it via useHeaderConfig() from HeaderContext.
 *
 * Layout:  [ ☰ menu ]   [ Title — centered ]   [ right icon / empty ]
 *
 * Safe area:
 *   paddingTop uses insets.top from react-native-safe-area-context, which
 *   accounts for notches, camera cutouts, and rounded bezels on both platforms.
 *   This ensures the header content never overlaps the status bar on any device.
 *
 * Android parity:
 *   - Uses elevation for shadow (iOS uses shadowColor/Offset/Opacity).
 *   - borderBottomColor/Width provides a visible separator regardless of elevation.
 */

import React, { useContext } from 'react';
import {
  TouchableOpacity,
  Platform,
} from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme }          from '@/theme/ThemeContext';
import { useDrawer }         from './DrawerContext';
import { HeaderContext }     from './HeaderContext';
import { useAppNavigation }  from '@/navigation/types';

const HEADER_BAR_HEIGHT = 52;

export default function AppHeader() {
  const { options }                              = useContext(HeaderContext);
  const { colors, spacing, textStyles, shadows } = useTheme();
  const insets                                   = useSafeAreaInsets();
  const { openDrawer }                           = useDrawer();
  const appNav                                   = useAppNavigation();

  if (!options.visible) return null;

  const handleRightPress = () => {
    if (options.onRightPress) {
      options.onRightPress();
    } else if (options.rightIcon === 'notifications') {
      appNav.navigate('Notifications');
    }
  };

  return (
    <YStack
      backgroundColor={colors.bgCard}
      paddingTop={insets.top}
      borderBottomColor={colors.border}
      borderBottomWidth={0.5}
      zIndex={10}
      {...shadows.sm}
      {...Platform.select({
        android: { elevation: 4 },
        ios: {},
      })}
    >
      <XStack height={HEADER_BAR_HEIGHT} alignItems="center" paddingHorizontal={spacing.md}>

        {/* Left: hamburger button or empty spacer */}
        <YStack width={44} alignItems="flex-start">
          {options.showMenuButton ? (
            <TouchableOpacity
              onPress={openDrawer}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Open menu"
            >
              <XStack
                width={36}
                height={36}
                alignItems="center"
                justifyContent="center"
                backgroundColor={colors.bgHighlight}
                borderRadius={8}
              >
                <HamburgerIcon color={colors.primary} />
              </XStack>
            </TouchableOpacity>
          ) : (
            <YStack width={36} height={36} />
          )}
        </YStack>

        {/* Center: page title */}
        <Text
          numberOfLines={1}
          style={[textStyles.bodyMd, { color: colors.textPrimary, flex: 1, textAlign: 'center' }]}
        >
          {options.title}
        </Text>

        {/* Right: action icon or empty spacer */}
        <YStack width={44} alignItems="flex-end">
          {options.rightIcon !== 'none' ? (
            <TouchableOpacity
              onPress={handleRightPress}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel={options.rightIcon === 'notifications' ? 'Notifications' : 'More options'}
            >
              <XStack
                width={36}
                height={36}
                alignItems="center"
                justifyContent="center"
                backgroundColor={colors.bgHighlight}
                borderRadius={8}
              >
                <Text fontSize={18} lineHeight={22} color={colors.textPrimary}>
                  {options.rightIcon === 'notifications' ? '🔔' : '⋯'}
                </Text>
              </XStack>
            </TouchableOpacity>
          ) : (
            <YStack width={36} height={36} />
          )}
        </YStack>

      </XStack>
    </YStack>
  );
}

// ─── HamburgerIcon ────────────────────────────────────────────────────────────

function HamburgerIcon({ color }: { color: string }) {
  return (
    <YStack gap={4} alignItems="flex-start" justifyContent="center">
      <YStack height={2} width={18} borderRadius={2} backgroundColor={color} />
      <YStack height={2} width={14} borderRadius={2} backgroundColor={color} />
      <YStack height={2} width={18} borderRadius={2} backgroundColor={color} />
    </YStack>
  );
}
