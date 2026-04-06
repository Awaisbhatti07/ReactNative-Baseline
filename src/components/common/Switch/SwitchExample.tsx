import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { Switch } from './Switch';

export default function SwitchExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [val1, setVal1] = useState(false);
  const [val2, setVal2] = useState(true);
  const [val3, setVal3] = useState(false);
  const [val4, setVal4] = useState(true);
  const [val5, setVal5] = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Switch / Toggle</Text>

          {/* ── Basic ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Basic</Text>
          <YStack gap={spacing.md}>
            <Switch value={val1} onValueChange={setVal1} label="Notifications" />
            <Switch value={val2} onValueChange={setVal2} label="Dark mode" />
          </YStack>

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Colors</Text>
          <YStack gap={spacing.md}>
            <Switch
              value={val3}
              onValueChange={setVal3}
              label="Success track"
              activeTrackColor={colors.success}
            />
            <Switch
              value={val4}
              onValueChange={setVal4}
              label="Error track"
              activeTrackColor={colors.error}
            />
          </YStack>

          {/* ── Sizes ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Sizes</Text>
          <YStack gap={spacing.md}>
            <Switch
              value={val5}
              onValueChange={setVal5}
              label="Small"
              trackWidth={38}
              trackHeight={20}
            />
            <Switch
              value={val5}
              onValueChange={setVal5}
              label="Default"
            />
            <Switch
              value={val5}
              onValueChange={setVal5}
              label="Large"
              trackWidth={60}
              trackHeight={32}
            />
          </YStack>

          {/* ── With border ───────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>With Border</Text>
          <Switch
            value={val1}
            onValueChange={setVal1}
            label="Bordered"
            trackBorderWidth={1}
            trackBorderColor={colors.border}
          />

          {/* ── Disabled ──────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Disabled</Text>
          <YStack gap={spacing.md}>
            <Switch value={false} disabled label="Disabled off" />
            <Switch value={true} disabled label="Disabled on" />
          </YStack>

          {/* ── Without label ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Without Label</Text>
          <XStack gap={spacing.md}>
            <Switch value={val1} onValueChange={setVal1} />
            <Switch value={val2} onValueChange={setVal2} />
          </XStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
