import React from 'react';
import { ScrollView, ActivityIndicator, Alert } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useHeaderConfig } from '@/navigation/drawer/HeaderContext';
import { useProfile, useUserCarts } from '../hooks/useProfile';
import { selectLogout, useSessionStore } from '@/network/store/sessionStore';
import { LoadingButton } from '@/components/common/LoadingButton/LoadingButton';
import type { ProfileStackScreenProps } from '@/navigation/types';

type Props = ProfileStackScreenProps<'Profile'>;

function InfoRow({ label, value, colors, spacing }: {
  label: string;
  value?: string;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
}) {
  if (!value) {return null;}
  return (
    <XStack justifyContent="space-between" paddingVertical={spacing.xs}>
      <Text fontSize={13} fontFamily="$body" color={colors.textPlaceholder}>{label}</Text>
      <Text fontSize={13} fontFamily="$heading" color={colors.textPrimary}>{value}</Text>
    </XStack>
  );
}

export default function ProfileScreen(_props: Props) {
  const { colors, spacing, radius } = useTheme();
  useHeaderConfig({ title: 'Profile', showMenuButton: true, rightIcon: 'none' });

  const { data: profileData, isLoading: profileLoading } = useProfile();
  const { data: cartsData } = useUserCarts();
  const logout = useSessionStore(selectLogout);

  const user = profileData?.data;
  const carts = cartsData?.data?.carts ?? [];

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  if (profileLoading || !user) {
    return (
      <ScreenContainer edges={['bottom']}>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <ActivityIndicator size="large" color={colors.primary} />
        </YStack>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.md }}>
        {/* Avatar + Name */}
        <YStack
          backgroundColor={colors.bgCard}
          borderRadius={radius.lg}
          padding={spacing.lg}
          alignItems="center"
          gap={spacing.sm}
          borderWidth={1}
          borderColor={colors.border}
        >
          <YStack
            width={80}
            height={80}
            borderRadius={40}
            backgroundColor={colors.primary + '20'}
            justifyContent="center"
            alignItems="center"
          >
            <Text fontSize={32} color={colors.primary}>
              {user.firstName.charAt(0)}{user.lastName.charAt(0)}
            </Text>
          </YStack>
          <Text fontSize={20} fontFamily="$heading" color={colors.textPrimary}>
            {user.firstName} {user.lastName}
          </Text>
          <Text fontSize={14} fontFamily="$body" color={colors.textSecondary}>
            @{user.username}
          </Text>
          <Text fontSize={13} fontFamily="$body" color={colors.textPlaceholder}>
            {user.email}
          </Text>
        </YStack>

        {/* Personal Info */}
        <YStack
          backgroundColor={colors.bgCard}
          borderRadius={radius.lg}
          padding={spacing.md}
          marginTop={spacing.md}
          gap={spacing.xs}
          borderWidth={1}
          borderColor={colors.border}
        >
          <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} marginBottom={spacing.xs}>
            Personal Information
          </Text>
          <InfoRow label="Gender" value={user.gender} colors={colors} spacing={spacing} />
          <InfoRow label="Phone" value={user.phone} colors={colors} spacing={spacing} />
          <InfoRow label="Birthday" value={user.birthDate} colors={colors} spacing={spacing} />
        </YStack>

        {/* Address */}
        {user.address && (
          <YStack
            backgroundColor={colors.bgCard}
            borderRadius={radius.lg}
            padding={spacing.md}
            marginTop={spacing.md}
            gap={spacing.xs}
            borderWidth={1}
            borderColor={colors.border}
          >
            <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} marginBottom={spacing.xs}>
              Address
            </Text>
            <InfoRow label="Street" value={user.address.address} colors={colors} spacing={spacing} />
            <InfoRow label="City" value={user.address.city} colors={colors} spacing={spacing} />
            <InfoRow label="State" value={user.address.state} colors={colors} spacing={spacing} />
            <InfoRow label="Zip" value={user.address.postalCode} colors={colors} spacing={spacing} />
            <InfoRow label="Country" value={user.address.country} colors={colors} spacing={spacing} />
          </YStack>
        )}

        {/* Company */}
        {user.company && (
          <YStack
            backgroundColor={colors.bgCard}
            borderRadius={radius.lg}
            padding={spacing.md}
            marginTop={spacing.md}
            gap={spacing.xs}
            borderWidth={1}
            borderColor={colors.border}
          >
            <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} marginBottom={spacing.xs}>
              Company
            </Text>
            <InfoRow label="Company" value={user.company.name} colors={colors} spacing={spacing} />
            <InfoRow label="Department" value={user.company.department} colors={colors} spacing={spacing} />
            <InfoRow label="Title" value={user.company.title} colors={colors} spacing={spacing} />
          </YStack>
        )}

        {/* Carts Summary */}
        {carts.length > 0 && (
          <YStack
            backgroundColor={colors.bgCard}
            borderRadius={radius.lg}
            padding={spacing.md}
            marginTop={spacing.md}
            gap={spacing.sm}
            borderWidth={1}
            borderColor={colors.border}
          >
            <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary}>
              My Carts
            </Text>
            {carts.map((cart) => (
              <XStack key={cart.id} justifyContent="space-between" alignItems="center" paddingVertical={spacing.xs}>
                <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>
                  Cart #{cart.id} · {cart.totalProducts} items
                </Text>
                <Text fontSize={14} fontFamily="$heading" color={colors.primary}>
                  ${cart.discountedTotal.toFixed(2)}
                </Text>
              </XStack>
            ))}
          </YStack>
        )}

        {/* Logout */}
        <YStack marginTop={spacing.lg}>
          <LoadingButton
            title="Logout"
            onPress={handleLogout}
            isPending={false}
            color={colors.error}
          />
        </YStack>

        <YStack height={spacing.xl} />
      </ScrollView>
    </ScreenContainer>
  );
}
