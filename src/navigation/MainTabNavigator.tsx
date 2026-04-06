/**
 * MainTabNavigator.tsx
 * Bottom tab bar for the three main tabs: Home, Profile, Settings.
 *
 * Android parity:
 *   - Tab bar height accounts for bottom insets (bezel, gesture bar, nav buttons).
 *   - Tab bar border and shadow match iOS appearance.
 *   - Emoji icons use consistent sizing across both platforms.
 */

import React, { useMemo, useCallback } from 'react';
import { Platform } from 'react-native';
import { Text } from 'tamagui';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets }        from 'react-native-safe-area-context';
import { useTheme }                 from '@/theme/ThemeContext';
import { ANDROID_NAV_BAR }          from '@/config/statusBar.config';
import type { TabParamList }        from './types';
import { HomeTabStack, ProfileTabStack, SettingsTabStack } from './TabStacks';

const Tab = createBottomTabNavigator<TabParamList>();

const TAB_CONFIG: Record<keyof TabParamList, { label: string; emoji: string }> = {
  HomeTab:     { label: 'Home',     emoji: '⌂' },
  ProfileTab:  { label: 'Profile',  emoji: '◉' },
  SettingsTab: { label: 'Settings', emoji: '⚙' },
};

const TAB_ICON_HEIGHT = 52;

const tabLabelStyle = { fontSize: 11, fontWeight: '500' as const, marginTop: 2 };

export default function MainTabNavigator() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  // Android devices without gesture navigation report insets.bottom = 0
  // but still need a minimum padding so the tab bar is not flush with the edge.
  const bottomPadding = Platform.select({
    ios: insets.bottom + 8,
    android: Math.max(insets.bottom, 4) + 8,
    default: insets.bottom + 8,
  });

  const tabBarStyle = useMemo(() => ({
    backgroundColor: colors.bgCard,
    borderTopColor:  colors.border,
    borderTopWidth:  0.5,
    height:          TAB_ICON_HEIGHT + bottomPadding,
    paddingTop:      8,
    paddingBottom:   bottomPadding,
    // Android shadow (elevation)
    ...Platform.select({
      android: { elevation: 8 },
      ios: {},
    }),
  }), [colors.bgCard, colors.border, bottomPadding]);

  const screenOptions = useCallback(({ route }: { route: { name: string } }) => {
    const config = TAB_CONFIG[route.name as keyof TabParamList];
    return {
      headerShown: false,
      tabBarIcon: ({ color, size }: { color: string; size: number }) => (
        <Text fontSize={size - 2} color={color} lineHeight={size + 2}>
          {config?.emoji ?? '●'}
        </Text>
      ),
      tabBarLabel:             config?.label ?? route.name,
      tabBarLabelStyle:        tabLabelStyle,
      tabBarActiveTintColor:   colors.primary,
      tabBarInactiveTintColor: colors.icon,
      tabBarStyle,
      // Android bottom navigation bar color — keeps it in sync with the tab bar.
      navigationBarColor: isDark ? ANDROID_NAV_BAR.darkColor : ANDROID_NAV_BAR.lightColor,
    };
  }, [colors.primary, colors.icon, tabBarStyle, isDark]);

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={screenOptions}
    >
      <Tab.Screen name="HomeTab"     component={HomeTabStack} />
      <Tab.Screen name="ProfileTab"  component={ProfileTabStack} />
      <Tab.Screen name="SettingsTab" component={SettingsTabStack} />
    </Tab.Navigator>
  );
}
