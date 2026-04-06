/**
 * HomeScreen.tsx
 *
 * "Get Contract Detail" button demonstrates all three ways to open the
 * SAME ContractDetailScreen with different navigation behaviours:
 *
 *   1. PUSH INSIDE TAB   → navigation.navigate('ContractDetail', params)
 *   2. FULL SCREEN PUSH  → appNav.navigate('ContractDetailFullScreen', params)
 *   3. PRESENT AS MODAL  → appNav.navigate('ContractDetailModal', params)
 */

import React, { useState, useCallback } from 'react';
import {
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { SafeAreaView }                          from 'react-native-safe-area-context';
import { useLogoutConfirm }                      from '@/network/services/NetworkProvider';
import { useContractDetail }                     from '@/features/home/hooks/useContractDetail';
import { ErrorAlert, useErrorAlert }             from '@/components/common/ErrorAlert/ErrorAlert';
import { LoadingButton }                         from '@/components/common/LoadingButton/LoadingButton';
import { Card }                                  from '@/components/common/Card/Card';
import { useTheme }                              from '@/theme/ThemeContext';
import { useHeaderConfig }                       from '@/navigation/drawer/HeaderContext';
import { useAppNavigation }                      from '@/navigation/types';
import type { HomeStackScreenProps }             from '@/navigation/types';

type Props = HomeStackScreenProps<'Home'>;

const CONTRACT_PARAMS = { contractId: '000053', businessPartnerId: '3931003' };

export default function HomeScreen({ navigation }: Props) {
  const { colors, spacing, radius, textStyles } = useTheme();
  const confirmLogout = useLogoutConfirm();
  const appNav        = useAppNavigation();

  useHeaderConfig({
    visible:        true,
    title:          'Dashboard',
    showMenuButton: true,
    rightIcon:      'notifications',
  });

  const [showNavChoice, setShowNavChoice] = useState(false);
  const errorAlert = useErrorAlert();

  const { fetchDetail, isPending } = useContractDetail({
    onSuccess: () => setShowNavChoice(true),
    onError:   (err) => errorAlert.show(err.message),
  });

  const handlePushInTab = useCallback(() => {
    setShowNavChoice(false);
    navigation.navigate('ContractDetail', CONTRACT_PARAMS);
  }, [navigation]);

  const handleFullScreenPush = useCallback(() => {
    setShowNavChoice(false);
    appNav.navigate('ContractDetailFullScreen', CONTRACT_PARAMS);
  }, [appNav]);

  const handlePresentModal = useCallback(() => {
    setShowNavChoice(false);
    appNav.navigate('ContractDetailModal', CONTRACT_PARAMS);
  }, [appNav]);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.bgBase }}
      edges={['bottom']}
    >
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>

        <Text style={[textStyles.body, { color: colors.textPrimary, marginBottom: spacing.sm }]}>
          Welcome! You are logged in.
        </Text>

        <LoadingButton
          title="Get Contract Detail"
          isPending={isPending}
          onPress={() => fetchDetail(CONTRACT_PARAMS)}
          style={{ marginBottom: spacing.md }}
        />

        {showNavChoice && (
          <Card style={{ marginBottom: spacing.md }}>
            <Text style={[
              textStyles.smallMd,
              { color: colors.textSecondary, marginBottom: spacing.sm + 4 },
            ]}>
              Data ready — choose how to open it:
            </Text>

            <NavOption
              label="Push Inside Tab"
              description="Slides right · tab bar stays visible"
              badge="within tab"
              badgeColor={colors.primary}
              onPress={handlePushInTab}
            />

            <NavOption
              label="Full Screen Push"
              description="Slides right · tab bar hidden"
              badge="full screen"
              badgeColor={colors.warning}
              onPress={handleFullScreenPush}
            />

            <NavOption
              label="Present as Modal"
              description="Slides up from bottom · tab bar hidden"
              badge="modal"
              badgeColor={colors.info}
              onPress={handlePresentModal}
              isLast
            />

            <TouchableOpacity
              onPress={() => setShowNavChoice(false)}
              style={{ marginTop: spacing.sm + 4 }}
            >
              <Text style={[textStyles.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </Card>
        )}

        <LoadingButton
          title="Logout"
          variant="outline"
          color={colors.error}
          onPress={confirmLogout}
        />

      </ScrollView>

      <ErrorAlert {...errorAlert} />
    </SafeAreaView>
  );
}

// ─── NavOption ────────────────────────────────────────────────────────────────

interface NavOptionProps {
  label:      string;
  description:string;
  badge:      string;
  badgeColor: string;
  onPress:    () => void;
  isLast?:    boolean;
}

const NavOption = React.memo(function NavOption({
  label, description, badge, badgeColor, onPress, isLast = false,
}: NavOptionProps) {
  const { colors, textStyles, spacing, radius } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
    >
      <XStack
        alignItems="center"
        gap={12}
        paddingVertical={spacing.sm + 4}
        borderBottomWidth={isLast ? 0 : 0.5}
        borderBottomColor={isLast ? undefined : colors.border}
      >
        <YStack flex={1}>
          <Text style={[textStyles.smallMd, { color: colors.textPrimary }]}>
            {label}
          </Text>
          <Text style={[textStyles.caption, { color: colors.textSecondary, marginTop: 2 }]}>
            {description}
          </Text>
        </YStack>
        <XStack
          backgroundColor={`${badgeColor}20`}
          borderRadius={radius.sm}
          paddingHorizontal={8}
          paddingVertical={3}
        >
          <Text style={[textStyles.caption, { color: badgeColor, fontWeight: '700' }]}>
            {badge}
          </Text>
        </XStack>
      </XStack>
    </TouchableOpacity>
  );
});