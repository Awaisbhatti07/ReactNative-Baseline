import React from 'react';
import { ScrollView } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useHeaderConfig } from '@/navigation/drawer/HeaderContext';
import type { SettingsStackScreenProps } from '@/navigation/types';

type Props = SettingsStackScreenProps<'Settings'>;

function SettingsRow({ label, value, colors, spacing }: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
}) {
  return (
    <XStack justifyContent="space-between" alignItems="center" paddingVertical={spacing.sm}>
      <Text fontSize={14} fontFamily="$body" color={colors.textPrimary}>{label}</Text>
      <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>{value}</Text>
    </XStack>
  );
}

export default function SettingsScreen(_props: Props) {
  const { colors, spacing, radius, isDark, toggle } = useTheme();
  useHeaderConfig({ title: 'Settings', showMenuButton: true, rightIcon: 'none' });

  return (
    <ScreenContainer edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.md }}>
        {/* Appearance */}
        <YStack
          backgroundColor={colors.bgCard}
          borderRadius={radius.lg}
          padding={spacing.md}
          gap={spacing.xs}
          borderWidth={1}
          borderColor={colors.border}
        >
          <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} marginBottom={spacing.xs}>
            Appearance
          </Text>
          <XStack justifyContent="space-between" alignItems="center" paddingVertical={spacing.sm}>
            <Text fontSize={14} fontFamily="$body" color={colors.textPrimary}>Dark Mode</Text>
            <XStack
              backgroundColor={isDark ? colors.primary : colors.bgHighlight}
              paddingHorizontal={spacing.md}
              paddingVertical={spacing.xs}
              borderRadius={radius.full}
              onPress={toggle}
              pressStyle={{ opacity: 0.7 }}
            >
              <Text fontSize={13} fontFamily="$heading" color={isDark ? colors.bgCard : colors.textSecondary}>
                {isDark ? 'ON' : 'OFF'}
              </Text>
            </XStack>
          </XStack>
        </YStack>

        {/* About */}
        <YStack
          backgroundColor={colors.bgCard}
          borderRadius={radius.lg}
          padding={spacing.md}
          marginTop={spacing.md}
          gap={spacing.xs}
          borderWidth={1}
          borderColor={colors.border}
        >
          <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} marginBottom={spacing.xs}>
            About
          </Text>
          <SettingsRow label="App Name" value="DummyJSON Explorer" colors={colors} spacing={spacing} />
          <SettingsRow label="Version" value="1.0.0" colors={colors} spacing={spacing} />
          <SettingsRow label="API" value="dummyjson.com" colors={colors} spacing={spacing} />
          <SettingsRow label="Framework" value="React Native 0.84" colors={colors} spacing={spacing} />
        </YStack>

        {/* API Info */}
        <YStack
          backgroundColor={colors.bgCard}
          borderRadius={radius.lg}
          padding={spacing.md}
          marginTop={spacing.md}
          gap={spacing.xs}
          borderWidth={1}
          borderColor={colors.border}
        >
          <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} marginBottom={spacing.xs}>
            API Resources
          </Text>
          {['Products', 'Recipes', 'Posts', 'Todos', 'Quotes', 'Users', 'Carts'].map((resource) => (
            <XStack key={resource} alignItems="center" gap={spacing.sm} paddingVertical={4}>
              <YStack width={6} height={6} borderRadius={3} backgroundColor={colors.success} />
              <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>{resource}</Text>
            </XStack>
          ))}
        </YStack>

        <YStack height={spacing.xl} />
      </ScrollView>
    </ScreenContainer>
  );
}
