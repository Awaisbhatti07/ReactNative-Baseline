import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { Badge } from './Badge';

export default function BadgeExample() {
  const { colors, textStyles, spacing } = useTheme();

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Badge</Text>

          {/* ── Count badges ──────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Count Badges</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Badge count={1} />
            <Badge count={5} />
            <Badge count={42} />
            <Badge count={99} />
            <Badge count={150} maxCount={99} />
          </XStack>

          {/* ── Dot badges ────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Dot Badges</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Badge dot />
            <Badge dot dotSize={10} />
            <Badge dot dotSize={12} backgroundColor={colors.success} />
            <Badge dot dotSize={12} backgroundColor={colors.warning} />
          </XStack>

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Colors</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Badge count={3} backgroundColor={colors.primary} />
            <Badge count={7} backgroundColor={colors.info} />
            <Badge count={12} backgroundColor={colors.warning} textColor="#000" />
            <Badge count={99} backgroundColor={colors.success} />
          </XStack>

          {/* ── Sizes ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Sizes</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Badge count={5} size={16} fontSize={9} />
            <Badge count={5} size={20} fontSize={11} />
            <Badge count={5} size={28} fontSize={14} />
          </XStack>

          {/* ── With border ───────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>With Border</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Badge count={3} borderWidth={2} borderColor={colors.bgBase} />
            <Badge dot dotSize={12} borderWidth={2} borderColor={colors.bgBase} />
          </XStack>

          {/* ── Zero count ────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>
            Zero Count (hideZero=false)
          </Text>
          <XStack gap={spacing.md} alignItems="center">
            <Badge count={0} hideZero={false} />
          </XStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
