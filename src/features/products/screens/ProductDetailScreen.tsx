import React from 'react';
import { ScrollView, Image, ActivityIndicator } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useProductDetail } from '../hooks/useProductDetail';
import type { HomeStackScreenProps } from '@/navigation/types';
import type { ProductReview } from '@/domain/entities/product.entity';

type Props = HomeStackScreenProps<'ProductDetail'>;

function ReviewCard({ review, colors, spacing, radius }: {
  review: ProductReview;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <YStack
      backgroundColor={colors.bgHighlight}
      borderRadius={radius.md}
      padding={spacing.sm}
      gap={4}
    >
      <XStack justifyContent="space-between" alignItems="center">
        <Text fontSize={13} fontFamily="$heading" color={colors.textPrimary}>
          {review.reviewerName}
        </Text>
        <XStack alignItems="center" gap={2}>
          <Text fontSize={12} color={colors.warning}>★</Text>
          <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
            {review.rating}
          </Text>
        </XStack>
      </XStack>
      <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>
        {review.comment}
      </Text>
    </YStack>
  );
}

export default function ProductDetailScreen({ route }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { productId } = route.params;
  const { data, isLoading } = useProductDetail(productId);
  const product = data?.data;

  if (isLoading || !product) {
    return (
      <ScreenContainer edges={['top', 'bottom']}>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <ActivityIndicator size="large" color={colors.primary} />
        </YStack>
      </ScreenContainer>
    );
  }

  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Images */}
        <YStack height={300} backgroundColor={colors.bgHighlight}>
          <Image
            source={{ uri: product.images[0] ?? product.thumbnail }}
            style={{ width: '100%', height: 300 }}
            resizeMode="contain"
          />
        </YStack>

        <YStack padding={spacing.md} gap={spacing.md}>
          {/* Title & Category */}
          <YStack gap={4}>
            <XStack
              backgroundColor={colors.bgHighlight}
              paddingHorizontal={spacing.sm}
              paddingVertical={2}
              borderRadius={radius.full}
              alignSelf="flex-start"
            >
              <Text fontSize={11} fontFamily="$body" color={colors.textPlaceholder}>
                {product.category}
              </Text>
            </XStack>
            <Text fontSize={22} fontFamily="$heading" color={colors.textPrimary}>
              {product.title}
            </Text>
            {product.brand && (
              <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>
                by {product.brand}
              </Text>
            )}
          </YStack>

          {/* Price & Rating */}
          <XStack justifyContent="space-between" alignItems="center">
            <XStack alignItems="baseline" gap={spacing.sm}>
              <Text fontSize={28} fontFamily="$heading" color={colors.primary}>
                ${discountedPrice.toFixed(2)}
              </Text>
              {product.discountPercentage > 0 && (
                <Text
                  fontSize={16}
                  fontFamily="$body"
                  color={colors.textPlaceholder}
                  textDecorationLine="line-through"
                >
                  ${product.price.toFixed(2)}
                </Text>
              )}
            </XStack>
            <XStack
              backgroundColor={colors.success + '20'}
              paddingHorizontal={spacing.sm}
              paddingVertical={4}
              borderRadius={radius.full}
              alignItems="center"
              gap={4}
            >
              <Text fontSize={14} color={colors.warning}>★</Text>
              <Text fontSize={14} fontFamily="$heading" color={colors.success}>
                {product.rating.toFixed(1)}
              </Text>
            </XStack>
          </XStack>

          {product.discountPercentage > 0 && (
            <XStack
              backgroundColor={colors.error + '15'}
              paddingHorizontal={spacing.sm}
              paddingVertical={4}
              borderRadius={radius.full}
              alignSelf="flex-start"
            >
              <Text fontSize={12} fontFamily="$heading" color={colors.error}>
                {product.discountPercentage.toFixed(0)}% OFF
              </Text>
            </XStack>
          )}

          {/* Description */}
          <YStack gap={spacing.xs}>
            <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary}>
              Description
            </Text>
            <Text fontSize={14} fontFamily="$body" color={colors.textSecondary} lineHeight={22}>
              {product.description}
            </Text>
          </YStack>

          {/* Details */}
          <YStack
            backgroundColor={colors.bgCard}
            borderRadius={radius.lg}
            padding={spacing.md}
            gap={spacing.sm}
            borderWidth={1}
            borderColor={colors.border}
          >
            <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary}>
              Details
            </Text>
            <DetailRow label="Stock" value={`${product.stock} available`} colors={colors} />
            <DetailRow label="SKU" value={product.sku} colors={colors} />
            <DetailRow label="Weight" value={`${product.weight}g`} colors={colors} />
            <DetailRow label="Warranty" value={product.warrantyInformation} colors={colors} />
            <DetailRow label="Shipping" value={product.shippingInformation} colors={colors} />
            <DetailRow label="Return Policy" value={product.returnPolicy} colors={colors} />
            <DetailRow label="Min Order" value={String(product.minimumOrderQuantity)} colors={colors} />
          </YStack>

          {/* Tags */}
          {product.tags.length > 0 && (
            <YStack gap={spacing.xs}>
              <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary}>
                Tags
              </Text>
              <XStack flexWrap="wrap" gap={spacing.xs}>
                {product.tags.map((tag) => (
                  <YStack
                    key={tag}
                    backgroundColor={colors.primary + '15'}
                    paddingHorizontal={spacing.sm}
                    paddingVertical={4}
                    borderRadius={radius.full}
                  >
                    <Text fontSize={12} fontFamily="$body" color={colors.primary}>
                      {tag}
                    </Text>
                  </YStack>
                ))}
              </XStack>
            </YStack>
          )}

          {/* Reviews */}
          {product.reviews.length > 0 && (
            <YStack gap={spacing.sm}>
              <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary}>
                Reviews ({product.reviews.length})
              </Text>
              {product.reviews.map((review, idx) => (
                <ReviewCard key={idx} review={review} colors={colors} spacing={spacing} radius={radius} />
              ))}
            </YStack>
          )}

          <YStack height={spacing.xl} />
        </YStack>
      </ScrollView>
    </ScreenContainer>
  );
}

function DetailRow({ label, value, colors }: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
}) {
  return (
    <XStack justifyContent="space-between" alignItems="center">
      <Text fontSize={13} fontFamily="$body" color={colors.textPlaceholder}>
        {label}
      </Text>
      <Text fontSize={13} fontFamily="$body" color={colors.textPrimary}>
        {value}
      </Text>
    </XStack>
  );
}
