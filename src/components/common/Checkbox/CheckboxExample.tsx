import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { Checkbox } from './Checkbox';

export default function CheckboxExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [checked1, setChecked1] = useState(false);
  const [checked2, setChecked2] = useState(true);
  const [checked3, setChecked3] = useState(false);
  const [checked4, setChecked4] = useState(false);
  const [checked5, setChecked5] = useState(true);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Checkbox</Text>

          {/* ── Basic ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Basic</Text>
          <YStack gap={spacing.md}>
            <Checkbox checked={checked1} onChange={setChecked1} label="Accept terms and conditions" />
            <Checkbox checked={checked2} onChange={setChecked2} label="Subscribe to newsletter" />
          </YStack>

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Colors</Text>
          <YStack gap={spacing.md}>
            <Checkbox
              checked={checked3}
              onChange={setChecked3}
              label="Success color"
              checkedColor={colors.success}
            />
            <Checkbox
              checked={checked4}
              onChange={setChecked4}
              label="Error color"
              checkedColor={colors.error}
            />
          </YStack>

          {/* ── Sizes ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Sizes</Text>
          <YStack gap={spacing.md}>
            <Checkbox checked={checked5} onChange={setChecked5} label="Small (18)" size={18} labelFontSize={12} />
            <Checkbox checked={checked5} onChange={setChecked5} label="Default (22)" />
            <Checkbox checked={checked5} onChange={setChecked5} label="Large (28)" size={28} labelFontSize={16} />
          </YStack>

          {/* ── Rounded ───────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Rounded</Text>
          <Checkbox
            checked={checked1}
            onChange={setChecked1}
            label="Rounded checkbox"
            borderRadius={11}
          />

          {/* ── Disabled ──────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Disabled</Text>
          <YStack gap={spacing.md}>
            <Checkbox checked={false} disabled label="Disabled unchecked" />
            <Checkbox checked={true} disabled label="Disabled checked" />
          </YStack>

          {/* ── Without label ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Without Label</Text>
          <Checkbox checked={checked1} onChange={setChecked1} />

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
