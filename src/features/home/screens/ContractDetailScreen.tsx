/**
 * ContractDetailScreen.tsx
 *
 * Uses domain entities, extracted components (DataRow, ErrorAlert, Card,
 * LoadingButton, formatCurrency), and Tamagui layout primitives.
 */

import React, { useEffect, useCallback } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { YStack, Text } from 'tamagui';
import { SafeAreaView }          from 'react-native-safe-area-context';
import { useTheme }              from '@/theme/ThemeContext';
import { useContractDetail }     from '@/features/home/hooks/useContractDetail';
import { usePullToRefresh }      from '@/network/hooks/usePullToRefresh';
import { ErrorAlert, useErrorAlert } from '@/components/common/ErrorAlert/ErrorAlert';
import { DataRow }               from '@/components/common/DataRow/DataRow';
import { Card }                  from '@/components/common/Card/Card';
import { LoadingButton }         from '@/components/common/LoadingButton/LoadingButton';
import { formatCurrency }        from '@/components/common/formatters';
import { useHeaderConfig }       from '@/navigation/drawer/HeaderContext';
import type { Asset }            from '@/domain/entities/contract.entity';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';

type ContractDetailParams = { contractId: string; businessPartnerId: string };

export default function ContractDetailScreen() {
  const route  = useRoute<RouteProp<Record<string, ContractDetailParams>, string>>();
  const navigation = useNavigation();
  const { contractId, businessPartnerId } = route.params;
  const { colors, spacing, radius, textStyles } = useTheme();

  useHeaderConfig({
    visible:        true,
    title:          'Contract Detail',
    showMenuButton: false,
    rightIcon:      'none',
  });

  const errorAlert = useErrorAlert();
  const { fetchDetail, isPending, error, data, reset } = useContractDetail({
    onError: (err) => errorAlert.show(err.message),
  });

  useEffect(() => {
    fetchDetail({ contractId, businessPartnerId });
  }, [contractId, businessPartnerId]);

  const handleRetry = useCallback(() => {
    reset();
    fetchDetail({ contractId, businessPartnerId });
  }, [contractId, businessPartnerId, reset, fetchDetail]);

  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);

  const { refreshControlProps } = usePullToRefresh({
    isPending,
    reset,
    onRefresh: () => fetchDetail({ contractId, businessPartnerId }),
  });

  // ── Loading ───────────────────────────────────────────────────────────────
  if (isPending && !data) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: colors.bgBase }}
        edges={['bottom']}
      >
        <YStack flex={1} alignItems="center" justifyContent="center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[textStyles.small, { color: colors.textSecondary, marginTop: spacing.sm }]}>
            Loading contract...
          </Text>
        </YStack>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgBase }} edges={['bottom']}>

      {data ? (
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}
          refreshControl={<RefreshControl {...refreshControlProps} />}
        >
          {/* Back button row */}
          <TouchableOpacity
            onPress={handleGoBack}
            activeOpacity={0.7}
            style={{ marginBottom: spacing.md }}
          >
            <Text style={[textStyles.bodyMd, { color: colors.primary }]}>← Back</Text>
          </TouchableOpacity>

          {/* Contract info card */}
          <Card style={{ marginBottom: spacing.md }}>
            <Text style={[textStyles.h3, { color: colors.textPrimary, marginBottom: spacing.md }]}>
              Contract Info
            </Text>
            <DataRow label="Contract ID"   value={data.contractId} />
            <DataRow label="Status"        value={data.status} />
            <DataRow label="Type"          value={data.contractType} />
            <DataRow label="Finance Amt"   value={formatCurrency(data.financeAmount)} />
            <DataRow label="Balance"       value={formatCurrency(data.balanceAmount)} />
            <DataRow label="Due Amount"    value={formatCurrency(data.dueAmount)} />
            <DataRow label="Due Date"      value={data.dueDate} />
            <DataRow label="Overdue Days"  value={String(data.overdueDays)} highlight={data.overdueDays > 0} />
            <DataRow label="Interest Rate" value={`${data.interestRate}%`} />
            <DataRow label="Term"          value={`${data.term} months`} />
            <DataRow label="Start Date"    value={data.startDate} />
            <DataRow label="End Date"      value={data.endDate} isLast />
          </Card>

          {!!data.paymentMessage && (
            <YStack
              backgroundColor={colors.bgHighlight}
              borderRadius={radius.md}
              borderColor={colors.borderFocus}
              borderWidth={1}
              padding={spacing.md}
              marginBottom={spacing.md}
            >
              <Text style={[textStyles.smallMd, { color: colors.primary }]}>
                {data.paymentMessage}
              </Text>
            </YStack>
          )}

          {data.assets.map((asset, index) => (
            <AssetCard key={asset.assetId} asset={asset} index={index} />
          ))}
        </ScrollView>
      ) : (
        <YStack flex={1} alignItems="center" justifyContent="center" padding={spacing.lg}>
          <Text style={[textStyles.body, { color: colors.textSecondary, textAlign: 'center' }]}>
            No contract data available.
          </Text>
          <LoadingButton
            title="Retry"
            onPress={handleRetry}
            style={{ marginTop: spacing.lg, paddingHorizontal: 40 }}
          />
        </YStack>
      )}

      <ErrorAlert
        {...errorAlert}
        isVisible={errorAlert.isVisible || (!!error && error.type !== 'NO_INTERNET')}
        message={errorAlert.message || error?.message || ''}
        heading="Failed to Load"
        primaryLabel="Retry"
        onPrimary={() => { errorAlert.dismiss(); handleRetry(); }}
        secondaryLabel="Go Back"
        onSecondary={handleGoBack}
      />
    </SafeAreaView>
  );
}

// ─── AssetCard (memoized) ─────────────────────────────────────────────────────

interface AssetCardProps {
  asset: Asset;
  index: number;
}

const AssetCard = React.memo(function AssetCard({ asset, index }: AssetCardProps) {
  const { colors, textStyles, spacing } = useTheme();

  return (
    <Card shadow="sm" style={{ marginBottom: spacing.md }}>
      <Text style={[textStyles.h3, { color: colors.primary, marginBottom: spacing.md }]}>
        Asset {index + 1}
      </Text>
      <DataRow label="Description"  value={asset.description} />
      <DataRow label="Make"         value={asset.make} />
      <DataRow label="Model"        value={asset.model} />
      <DataRow label="Year"         value={asset.year} />
      <DataRow label="Asset Price"  value={formatCurrency(asset.price)} />
      <DataRow label="Finance Amt"  value={formatCurrency(asset.financeAmount)} />
      <DataRow label="Outstanding"  value={formatCurrency(asset.outstandingBalance)} />
      <DataRow label="Due Amount"   value={formatCurrency(asset.dueAmount)} />
      <DataRow label="Due Date"     value={asset.dueDate} />
      <DataRow label="Start Date"   value={asset.startDate} />
      <DataRow label="End Date"     value={asset.endDate} isLast />
    </Card>
  );
});