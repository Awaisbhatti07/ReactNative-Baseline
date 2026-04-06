import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { YStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useQuotes } from '../hooks/useQuotes';
import type { Quote } from '@/domain/entities/quote.entity';
import type { AppStackScreenProps } from '@/navigation/types';

type Props = AppStackScreenProps<'Quotes'>;

function QuoteCard({ item, colors, spacing, radius }: {
  item: Quote;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <YStack
      backgroundColor={colors.bgCard}
      borderRadius={radius.lg}
      padding={spacing.lg}
      marginHorizontal={spacing.md}
      marginBottom={spacing.sm}
      gap={spacing.md}
      borderWidth={1}
      borderColor={colors.border}
      borderLeftWidth={4}
      borderLeftColor={colors.primary}
    >
      <Text fontSize={16} fontFamily="$body" color={colors.textPrimary} lineHeight={26} fontStyle="italic">
        &ldquo;{item.quote}&rdquo;
      </Text>
      <Text fontSize={13} fontFamily="$heading" color={colors.primary} textAlign="right">
        — {item.author}
      </Text>
    </YStack>
  );
}

export default function QuotesScreen(_props: Props) {
  const { colors, spacing, radius } = useTheme();
  const { data, isLoading, isRefetching, refetch } = useQuotes(30, 0);
  const quotes = data?.data?.quotes ?? [];

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <YStack paddingHorizontal={spacing.md} paddingVertical={spacing.md}>
        <Text fontSize={24} fontFamily="$heading" color={colors.textPrimary}>Quotes</Text>
        <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>Words of wisdom</Text>
      </YStack>

      <FlatList
        data={quotes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <QuoteCard item={item} colors={colors} spacing={spacing} radius={radius} />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingBottom: spacing.lg }}
        ListEmptyComponent={
          !isLoading ? (
            <YStack alignItems="center" paddingTop={60}>
              <Text fontSize={16} fontFamily="$body" color={colors.textPlaceholder}>No quotes found</Text>
            </YStack>
          ) : null
        }
      />
    </ScreenContainer>
  );
}
