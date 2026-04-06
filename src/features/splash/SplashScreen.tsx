import React from 'react';
import { YStack, Text } from 'tamagui';
import { ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

export default function SplashScreen() {
  const { colors } = useTheme();

  return (
    <YStack flex={1} justifyContent="center" alignItems="center" backgroundColor={colors.bgBase}>
      <Text fontSize={32} fontFamily="$heading" color={colors.primary} marginBottom={8}>
        DummyJSON
      </Text>
      <Text fontSize={14} fontFamily="$body" color={colors.textSecondary} marginBottom={24}>
        Your Demo Playground
      </Text>
      <ActivityIndicator size="large" color={colors.primary} />
    </YStack>
  );
}
