import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { Accordion } from './Accordion';

export default function AccordionExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [controlledOpen, setControlledOpen] = useState(false);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ paddingVertical: 20 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary, paddingHorizontal: 20, marginBottom: 16 }]}>
            Accordion
          </Text>

          {/* ── Basic ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            Basic (Uncontrolled)
          </Text>
          <Accordion title="What is React Native?">
            <Text style={[textStyles.body, { color: colors.textSecondary }]}>
              React Native is an open-source framework for building mobile apps using JavaScript and
              React. It allows you to create natively rendered apps for iOS and Android.
            </Text>
          </Accordion>
          <Accordion title="What is Tamagui?">
            <Text style={[textStyles.body, { color: colors.textSecondary }]}>
              Tamagui is a UI kit for React Native and Web that provides optimized styling primitives
              like YStack, XStack, and Text with theme token support.
            </Text>
          </Accordion>
          <Accordion title="What is Zustand?">
            <Text style={[textStyles.body, { color: colors.textSecondary }]}>
              Zustand is a small, fast, and scalable state management library for React. It uses a
              simplified flux pattern with hooks-based API.
            </Text>
          </Accordion>

          <YStack height={24} />

          {/* ── Default expanded ───────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            Default Expanded
          </Text>
          <Accordion title="I'm open by default" defaultExpanded>
            <Text style={[textStyles.body, { color: colors.textSecondary }]}>
              This accordion starts in the expanded state. Click the header to collapse it.
            </Text>
          </Accordion>

          <YStack height={24} />

          {/* ── Controlled ────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            Controlled (expanded: {controlledOpen ? 'true' : 'false'})
          </Text>
          <Accordion
            title="Controlled accordion"
            expanded={controlledOpen}
            onToggle={setControlledOpen}
          >
            <Text style={[textStyles.body, { color: colors.textSecondary }]}>
              This accordion's state is controlled externally via the expanded prop.
            </Text>
          </Accordion>

          <YStack height={24} />

          {/* ── Custom styling ────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            Custom Styling
          </Text>
          <Accordion
            title="Custom header colors"
            headerBackgroundColor={colors.bgCard}
            titleColor={colors.primary}
            chevronColor={colors.primary}
            borderColor={colors.primary}
            headerPaddingVertical={spacing.lg}
          >
            <Text style={[textStyles.body, { color: colors.textSecondary }]}>
              This accordion has custom header background, title color, and chevron color.
            </Text>
          </Accordion>

          <YStack height={24} />

          {/* ── No border ─────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            No Border
          </Text>
          <Accordion title="Borderless accordion" showBorder={false}>
            <Text style={[textStyles.body, { color: colors.textSecondary }]}>
              No bottom border on this accordion.
            </Text>
          </Accordion>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
