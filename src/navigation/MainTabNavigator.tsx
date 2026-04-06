/**
 * MainTabNavigator.tsx
 * Bottom tab bar with 5 tabs: Home, Recipes, Posts, Todos, Profile.
 */

import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'tamagui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import {
  HomeTabStack,
  RecipesTabStack,
  PostsTabStack,
  TodosTabStack,
  ProfileTabStack,
} from './TabStacks';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, string> = {
  HomeTab: '🛍',
  RecipesTab: '🍳',
  PostsTab: '💬',
  TodosTab: '✓',
  ProfileTab: '👤',
};

const TAB_LABELS: Record<keyof MainTabParamList, string> = {
  HomeTab: 'Home',
  RecipesTab: 'Recipes',
  PostsTab: 'Posts',
  TodosTab: 'Todos',
  ProfileTab: 'Profile',
};

export default function MainTabNavigator() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <Text fontSize={20} opacity={focused ? 1 : 0.5}>
            {TAB_ICONS[route.name]}
          </Text>
        ),
        tabBarLabel: ({ focused }) => (
          <Text
            fontSize={10}
            fontFamily={focused ? '$heading' : '$body'}
            color={focused ? colors.primary : colors.textPlaceholder}
          >
            {TAB_LABELS[route.name]}
          </Text>
        ),
        tabBarStyle: {
          backgroundColor: colors.bgCard,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          paddingBottom: Math.max(insets.bottom, 4),
          height: 56 + Math.max(insets.bottom, 4),
          ...Platform.select({
            android: { elevation: 8, navigationBarColor: colors.bgCard },
            ios: {},
          }),
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textPlaceholder,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeTabStack} />
      <Tab.Screen name="RecipesTab" component={RecipesTabStack} />
      <Tab.Screen name="PostsTab" component={PostsTabStack} />
      <Tab.Screen name="TodosTab" component={TodosTabStack} />
      <Tab.Screen name="ProfileTab" component={ProfileTabStack} />
    </Tab.Navigator>
  );
}
