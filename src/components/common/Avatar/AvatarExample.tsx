import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { Avatar } from './Avatar';

export default function AvatarExample() {
  const { colors, textStyles, spacing } = useTheme();

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Avatar</Text>

          {/* ── Size variants ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Sizes</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Avatar name="John Doe" size={32} />
            <Avatar name="John Doe" size={40} />
            <Avatar name="John Doe" size={56} />
            <Avatar name="John Doe" size={72} />
          </XStack>

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Colors</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Avatar name="AB" size={48} backgroundColor={colors.primary} textColor="#FFF" />
            <Avatar name="CD" size={48} backgroundColor={colors.error} textColor="#FFF" />
            <Avatar name="EF" size={48} backgroundColor={colors.warning} textColor="#FFF" />
            <Avatar name="GH" size={48} backgroundColor={colors.info} textColor="#FFF" />
          </XStack>

          {/* ── With border ───────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>With Border</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Avatar name="JD" size={56} borderWidth={2} borderColor={colors.primary} />
            <Avatar name="AB" size={56} borderWidth={3} borderColor={colors.error} backgroundColor={colors.bgCard} />
          </XStack>

          {/* ── Single name (one initial) ─────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Single Name</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Avatar name="Alice" size={48} />
            <Avatar size={48} />
          </XStack>

          {/* ── Square variant ────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Square (custom radius)</Text>
          <XStack gap={spacing.md} alignItems="center">
            <Avatar name="SQ" size={48} borderRadius={8} backgroundColor={colors.primary} textColor="#FFF" />
            <Avatar name="RD" size={48} borderRadius={12} backgroundColor={colors.info} textColor="#FFF" />
          </XStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
