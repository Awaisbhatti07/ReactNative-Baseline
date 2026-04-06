import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { Chip } from './Chip';

export default function ChipExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [selected, setSelected] = useState<Set<string>>(new Set(['react-native']));
  const [tags, setTags] = useState(['Design', 'Frontend', 'Backend', 'DevOps']);

  const toggleChip = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const removeTag = (tag: string) => {
    setTags(prev => prev.filter(t => t !== tag));
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Chip / Tag</Text>

          {/* ── Filter chips ──────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Filter Chips</Text>
          <XStack gap={spacing.sm} flexWrap="wrap">
            {['react-native', 'typescript', 'tamagui', 'zustand'].map(id => (
              <Chip
                key={id}
                label={id}
                selected={selected.has(id)}
                onPress={() => toggleChip(id)}
              />
            ))}
          </XStack>

          {/* ── Removable tags ────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Removable Tags</Text>
          <XStack gap={spacing.sm} flexWrap="wrap">
            {tags.map(tag => (
              <Chip key={tag} label={tag} onClose={() => removeTag(tag)} />
            ))}
          </XStack>

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Colors</Text>
          <XStack gap={spacing.sm} flexWrap="wrap">
            <Chip
              label="Success"
              selected
              selectedBackgroundColor="rgba(16,185,129,0.15)"
              selectedBorderColor={colors.success}
              selectedTextColor={colors.success}
            />
            <Chip
              label="Error"
              selected
              selectedBackgroundColor="rgba(239,68,68,0.15)"
              selectedBorderColor={colors.error}
              selectedTextColor={colors.error}
            />
            <Chip
              label="Info"
              selected
              selectedBackgroundColor="rgba(59,130,246,0.15)"
              selectedBorderColor={colors.info}
              selectedTextColor={colors.info}
            />
          </XStack>

          {/* ── Sizes ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Sizes</Text>
          <XStack gap={spacing.sm} alignItems="center">
            <Chip label="Small" height={26} fontSize={11} paddingHorizontal={10} />
            <Chip label="Default" />
            <Chip label="Large" height={40} fontSize={15} paddingHorizontal={20} />
          </XStack>

          {/* ── Disabled ──────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Disabled</Text>
          <XStack gap={spacing.sm}>
            <Chip label="Disabled" disabled onPress={() => {}} />
            <Chip label="Disabled selected" selected disabled onPress={() => {}} />
          </XStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
