/**
 * SideDrawer.tsx
 * Simple overlay/push side drawer with navigation menu items for DummyJSON features.
 */

import React from 'react';
import {
  Animated,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Platform,
  Alert,
} from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@/theme/ThemeContext';
import { useDrawer } from './DrawerContext';
import { selectLogout, useSessionStore } from '@/network/store/sessionStore';

export const DRAWER_WIDTH = 280;

interface MenuItem {
  label: string;
  icon: string;
  action: () => void;
}

export default function SideDrawer({ startsAtTop }: { startsAtTop: boolean }) {
  const { colors, spacing, radius } = useTheme();
  const { isOpen, animValue, closeDrawer } = useDrawer();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const logout = useSessionStore(selectLogout);

  const handleNav = (route: string, isTab = false) => {
    closeDrawer();
    if (isTab) {
      navigation.navigate(route);
    } else {
      navigation.navigate(route);
    }
  };

  const handleLogout = () => {
    closeDrawer();
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const menuItems: MenuItem[] = [
    { label: 'Home', icon: '🛍', action: () => handleNav('HomeTab', true) },
    { label: 'Recipes', icon: '🍳', action: () => handleNav('RecipesTab', true) },
    { label: 'Posts', icon: '💬', action: () => handleNav('PostsTab', true) },
    { label: 'Todos', icon: '✓ ', action: () => handleNav('TodosTab', true) },
    { label: 'Profile', icon: '👤', action: () => handleNav('ProfileTab', true) },
    { label: 'Quotes', icon: '💡', action: () => handleNav('Quotes') },
    { label: 'Settings', icon: '⚙️', action: () => handleNav('Settings') },
  ];

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [-DRAWER_WIDTH, 0],
  });

  const overlayOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.5],
  });

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Overlay */}
      <TouchableWithoutFeedback onPress={closeDrawer}>
        <Animated.View
          style={{
            ...Platform.select({
              default: {
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: '#000',
                opacity: overlayOpacity,
                zIndex: 998,
              },
            }),
          }}
        />
      </TouchableWithoutFeedback>

      {/* Drawer Panel */}
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: DRAWER_WIDTH,
          transform: [{ translateX }],
          zIndex: 999,
          backgroundColor: colors.bgCard,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 2, height: 0 },
              shadowOpacity: 0.3,
              shadowRadius: 10,
            },
            android: { elevation: 16 },
          }),
        }}
      >
        <YStack flex={1} paddingTop={startsAtTop ? insets.top + spacing.md : spacing.md}>
          {/* Header */}
          <YStack paddingHorizontal={spacing.md} paddingBottom={spacing.lg}>
            <Text fontSize={22} fontFamily="$heading" color={colors.primary}>
              DummyJSON
            </Text>
            <Text fontSize={12} fontFamily="$body" color={colors.textPlaceholder}>
              Explorer
            </Text>
          </YStack>

          {/* Menu Items */}
          <YStack flex={1} gap={2}>
            {menuItems.map((item) => (
              <TouchableOpacity key={item.label} onPress={item.action} activeOpacity={0.7}>
                <XStack
                  paddingVertical={spacing.sm}
                  paddingHorizontal={spacing.md}
                  alignItems="center"
                  gap={spacing.md}
                >
                  <Text fontSize={18} width={28} textAlign="center">{item.icon}</Text>
                  <Text fontSize={14} fontFamily="$body" color={colors.textPrimary}>
                    {item.label}
                  </Text>
                </XStack>
              </TouchableOpacity>
            ))}
          </YStack>

          {/* Logout */}
          <YStack
            paddingHorizontal={spacing.md}
            paddingBottom={insets.bottom + spacing.md}
            borderTopWidth={1}
            borderTopColor={colors.border}
            paddingTop={spacing.md}
          >
            <TouchableOpacity onPress={handleLogout} activeOpacity={0.7}>
              <XStack
                paddingVertical={spacing.sm}
                alignItems="center"
                gap={spacing.md}
                backgroundColor={colors.error + '10'}
                paddingHorizontal={spacing.md}
                borderRadius={radius.md}
              >
                <Text fontSize={18}>🚪</Text>
                <Text fontSize={14} fontFamily="$heading" color={colors.error}>
                  Logout
                </Text>
              </XStack>
            </TouchableOpacity>
          </YStack>
        </YStack>
      </Animated.View>
    </>
  );
}
