import React, { useState } from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Keyboard, ScrollView } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { SearchBar } from './SearchBar';

export default function SearchBarExample() {
  const { colors, textStyles, spacing } = useTheme();

  const [query1, setQuery1] = useState('');
  const [query2, setQuery2] = useState('');
  const [query3, setQuery3] = useState('');
  const [query4, setQuery4] = useState('');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 24 }}
          keyboardShouldPersistTaps="handled"
        >

          <Text style={[textStyles.h3, { color: colors.textPrimary }]}>SearchBar</Text>

          {/* ── Basic ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Basic</Text>
          <SearchBar
            value={query1}
            onChangeText={setQuery1}
            placeholder="Search..."
          />

          {/* ── With cancel button ────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>With Cancel</Text>
          <SearchBar
            value={query2}
            onChangeText={setQuery2}
            placeholder="Search contracts..."
            showCancel
            onCancel={() => { setQuery2(''); Keyboard.dismiss(); }}
          />

          {/* ── Custom styling ────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>Custom Styling</Text>
          <SearchBar
            value={query3}
            onChangeText={setQuery3}
            placeholder="Custom search bar"
            height={48}
            borderRadius={24}
            backgroundColor={colors.bgCard}
            borderWidth={2}
            borderColor={colors.primary}
            searchIcon="🔎"
          />

          {/* ── No icon ───────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary }]}>No Icon</Text>
          <SearchBar
            value={query4}
            onChangeText={setQuery4}
            placeholder="Type to search..."
            searchIcon=""
          />

          {/* ── Result display ────────────────────────────────────────────── */}
          {query1.length > 0 && (
            <YStack padding={spacing.md} backgroundColor={colors.bgCard} borderRadius={8}>
              <Text style={[textStyles.small, { color: colors.textSecondary }]}>
                Searching for: "{query1}"
              </Text>
            </YStack>
          )}

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
