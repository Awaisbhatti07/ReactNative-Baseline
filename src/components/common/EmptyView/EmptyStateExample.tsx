import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { EmptyState } from './EmptyState';

export default function EmptyStateExample() {
  const { colors, textStyles, spacing } = useTheme();

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ gap: 32 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary, paddingHorizontal: 20, paddingTop: 20 }]}>
            EmptyState
          </Text>

          {/* ── Title + message ────────────────────────────────────────────── */}
          <YStack height={200} backgroundColor={colors.bgCard} borderRadius={12}>
            <EmptyState
              title="No results found"
              message="Try a different search term or adjust your filters."
            />
          </YStack>

          {/* ── With action ────────────────────────────────────────────────── */}
          <YStack height={200} backgroundColor={colors.bgCard} borderRadius={12}>
            <EmptyState
              title="No contracts"
              message="You don't have any contracts yet."
              actionLabel="Create Contract"
              onAction={() => console.log('Create Contract pressed')}
            />
          </YStack>

          {/* ── Custom colors ─────────────────────────────────────────────── */}
          <YStack height={200} backgroundColor={colors.bgCard} borderRadius={12}>
            <EmptyState
              title="Inbox empty"
              message="You're all caught up!"
              titleColor={colors.success}
              messageColor={colors.textSecondary}
              titleFontSize={20}
            />
          </YStack>

          {/* ── Minimal (title only) ──────────────────────────────────────── */}
          <YStack height={150} backgroundColor={colors.bgCard} borderRadius={12}>
            <EmptyState title="Nothing here yet" />
          </YStack>

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
