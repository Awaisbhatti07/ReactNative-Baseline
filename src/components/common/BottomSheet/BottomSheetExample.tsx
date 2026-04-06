import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import CustomButton, { ButtonVariant } from '@/components/common/Buttons/Button';
import { BottomSheet } from './BottomSheet';

export default function BottomSheetExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [basic, setBasic] = useState(false);
  const [tall, setTall] = useState(false);
  const [noHandle, setNoHandle] = useState(false);
  const [custom, setCustom] = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16, alignItems: 'center' }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary, alignSelf: 'flex-start' }]}>
            BottomSheet
          </Text>

          {/* ── Basic ─────────────────────────────────────────────────────── */}
          <CustomButton
            title="Basic BottomSheet"
            variant={ButtonVariant.Background}
            backgroundColor={colors.primary}
            width="80%"
            onPress={() => setBasic(true)}
          />
          <BottomSheet visible={basic} onClose={() => setBasic(false)}>
            <YStack gap={spacing.md}>
              <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Basic Sheet</Text>
              <Text style={[textStyles.body, { color: colors.textSecondary }]}>
                This is a basic bottom sheet with default settings. Tap the overlay to close.
              </Text>
            </YStack>
          </BottomSheet>

          {/* ── Tall sheet ────────────────────────────────────────────────── */}
          <CustomButton
            title="Tall BottomSheet (70%)"
            variant={ButtonVariant.Background}
            backgroundColor={colors.info}
            width="80%"
            onPress={() => setTall(true)}
          />
          <BottomSheet visible={tall} onClose={() => setTall(false)} height={600}>
            <YStack gap={spacing.md}>
              <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Tall Sheet</Text>
              <Text style={[textStyles.body, { color: colors.textSecondary }]}>
                This sheet has a custom height of 600px.
              </Text>
            </YStack>
          </BottomSheet>

          {/* ── No handle ─────────────────────────────────────────────────── */}
          <CustomButton
            title="No Handle"
            variant={ButtonVariant.Background}
            backgroundColor={colors.warning}
            width="80%"
            onPress={() => setNoHandle(true)}
          />
          <BottomSheet visible={noHandle} onClose={() => setNoHandle(false)} handleVisible={false}>
            <YStack gap={spacing.md}>
              <Text style={[textStyles.h3, { color: colors.textPrimary }]}>No Handle</Text>
              <Text style={[textStyles.body, { color: colors.textSecondary }]}>
                This sheet has no drag handle indicator.
              </Text>
            </YStack>
          </BottomSheet>

          {/* ── Custom style ──────────────────────────────────────────────── */}
          <CustomButton
            title="Custom Colors"
            variant={ButtonVariant.Background}
            backgroundColor={colors.success}
            width="80%"
            onPress={() => setCustom(true)}
          />
          <BottomSheet
            visible={custom}
            onClose={() => setCustom(false)}
            backgroundColor={colors.bgBase}
            borderRadius={24}
            handleColor={colors.primary}
            handleWidth={60}
          >
            <YStack gap={spacing.md}>
              <Text style={[textStyles.h3, { color: colors.textPrimary }]}>Custom Sheet</Text>
              <Text style={[textStyles.body, { color: colors.textSecondary }]}>
                Custom background, border radius, and handle color.
              </Text>
            </YStack>
          </BottomSheet>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
