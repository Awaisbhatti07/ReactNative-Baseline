import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { RadioButton } from './RadioButton';

export default function RadioButtonExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [selected1, setSelected1] = useState('option1');
  const [selected2, setSelected2] = useState('a');
  const [selected3, setSelected3] = useState('small');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 24 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>RadioButton</Text>

          {/* ── Basic group ───────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Basic Group</Text>
          <YStack gap={spacing.md}>
            <RadioButton
              selected={selected1 === 'option1'}
              onPress={() => setSelected1('option1')}
              label="Option 1"
            />
            <RadioButton
              selected={selected1 === 'option2'}
              onPress={() => setSelected1('option2')}
              label="Option 2"
            />
            <RadioButton
              selected={selected1 === 'option3'}
              onPress={() => setSelected1('option3')}
              label="Option 3"
            />
          </YStack>

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Colors</Text>
          <YStack gap={spacing.md}>
            <RadioButton
              selected={selected2 === 'a'}
              onPress={() => setSelected2('a')}
              label="Success"
              selectedColor={colors.success}
            />
            <RadioButton
              selected={selected2 === 'b'}
              onPress={() => setSelected2('b')}
              label="Error"
              selectedColor={colors.error}
            />
            <RadioButton
              selected={selected2 === 'c'}
              onPress={() => setSelected2('c')}
              label="Info"
              selectedColor={colors.info}
            />
          </YStack>

          {/* ── Sizes ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Sizes</Text>
          <YStack gap={spacing.md}>
            <RadioButton
              selected={selected3 === 'small'}
              onPress={() => setSelected3('small')}
              label="Small (18)"
              size={18}
              labelFontSize={12}
            />
            <RadioButton
              selected={selected3 === 'default'}
              onPress={() => setSelected3('default')}
              label="Default (22)"
            />
            <RadioButton
              selected={selected3 === 'large'}
              onPress={() => setSelected3('large')}
              label="Large (28)"
              size={28}
              labelFontSize={16}
            />
          </YStack>

          {/* ── Disabled ──────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Disabled</Text>
          <YStack gap={spacing.md}>
            <RadioButton selected={false} disabled label="Disabled unselected" />
            <RadioButton selected={true} disabled label="Disabled selected" />
          </YStack>

          {/* ── Horizontal ────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Horizontal Layout</Text>
          <XStack gap={spacing.lg}>
            <RadioButton
              selected={selected1 === 'option1'}
              onPress={() => setSelected1('option1')}
              label="A"
            />
            <RadioButton
              selected={selected1 === 'option2'}
              onPress={() => setSelected1('option2')}
              label="B"
            />
            <RadioButton
              selected={selected1 === 'option3'}
              onPress={() => setSelected1('option3')}
              label="C"
            />
          </XStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
