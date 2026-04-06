import React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ListItem } from './ListItem';
import { Avatar } from '@/components/common/Avatar/Avatar';
import { Badge } from '@/components/common/Badge/Badge';
import { Switch } from '@/components/common/Switch/Switch';

export default function ListItemExample() {
  const { colors, textStyles, spacing } = useTheme();

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }}>
        <ScrollView contentContainerStyle={{ paddingVertical: 20 }}>

          <Text style={[textStyles.h3, { color: colors.textPrimary, paddingHorizontal: 20, marginBottom: 16 }]}>
            ListItem
          </Text>

          {/* ── Basic ─────────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            Basic
          </Text>
          <ListItem title="Profile" onPress={() => {}} showDivider />
          <ListItem title="Settings" onPress={() => {}} showDivider />
          <ListItem title="Help" onPress={() => {}} />

          <YStack height={24} />

          {/* ── With subtitle ─────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            With Subtitle
          </Text>
          <ListItem
            title="Notifications"
            subtitle="Manage your notification preferences"
            onPress={() => {}}
            showDivider
          />
          <ListItem
            title="Privacy"
            subtitle="Control your privacy settings"
            onPress={() => {}}
          />

          <YStack height={24} />

          {/* ── With left/right elements ───────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            With Left / Right Elements
          </Text>
          <ListItem
            title="John Doe"
            subtitle="john.doe@example.com"
            left={<Avatar name="John Doe" size={40} backgroundColor={colors.primary} textColor="#FFF" />}
            right={<Badge count={3} />}
            onPress={() => {}}
            showDivider
            dividerInset={72}
          />
          <ListItem
            title="Jane Smith"
            subtitle="jane.smith@example.com"
            left={<Avatar name="Jane Smith" size={40} backgroundColor={colors.info} textColor="#FFF" />}
            right={<Text style={{ fontSize: 18, color: colors.iconSubtle }}>›</Text>}
            onPress={() => {}}
            showDivider
            dividerInset={72}
          />

          <YStack height={24} />

          {/* ── With Switch ───────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            With Switch
          </Text>
          <ListItem
            title="Wi-Fi"
            right={<Switch value={true} />}
            showDivider
          />
          <ListItem
            title="Bluetooth"
            right={<Switch value={false} />}
          />

          <YStack height={24} />

          {/* ── Disabled ──────────────────────────────────────────────────── */}
          <Text style={[textStyles.smallMd, { color: colors.textSecondary, paddingHorizontal: 20, marginBottom: 8 }]}>
            Disabled
          </Text>
          <ListItem title="Disabled item" disabled onPress={() => {}} />

        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
