import React, { useState, useCallback, useMemo } from 'react';
import { FlatList, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useHeaderConfig } from '@/navigation/drawer/HeaderContext';
import { useProducts, useProductSearch, useProductCategories, useProductsByCategory } from '../hooks/useProducts';
import { SearchBar } from '@/components/common/SearchBar/SearchBar';
import type { Product } from '@/domain/entities/product.entity';
import type { HomeStackScreenProps } from '@/navigation/types';

type Props = HomeStackScreenProps<'Home'>;

const PRODUCT_IMAGE_SIZE = 120;

function ProductCard({ item, onPress, colors, spacing, radius }: {
  item: Product;
  onPress: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  const discountedPrice = item.price * (1 - item.discountPercentage / 100);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <XStack
        backgroundColor={colors.bgCard}
        borderRadius={radius.lg}
        padding={spacing.sm}
        marginHorizontal={spacing.md}
        marginBottom={spacing.sm}
        gap={spacing.md}
        shadowColor={colors.border}
        shadowOffset={{ width: 0, height: 1 }}
        shadowOpacity={0.08}
        shadowRadius={4}
        elevation={2}
      >
        <YStack
          width={PRODUCT_IMAGE_SIZE}
          height={PRODUCT_IMAGE_SIZE}
          borderRadius={radius.md}
          backgroundColor={colors.bgHighlight}
          overflow="hidden"
        >
          <Image
            source={{ uri: item.thumbnail }}
            style={{ width: PRODUCT_IMAGE_SIZE, height: PRODUCT_IMAGE_SIZE }}
            resizeMode="cover"
          />
        </YStack>

        <YStack flex={1} justifyContent="space-between" paddingVertical={4}>
          <YStack>
            <Text fontSize={15} fontFamily="$heading" color={colors.textPrimary} numberOfLines={2}>
              {item.title}
            </Text>
            <Text fontSize={12} fontFamily="$body" color={colors.textPlaceholder} marginTop={2}>
              {item.category}
            </Text>
          </YStack>

          <XStack alignItems="center" gap={spacing.sm} marginTop={spacing.xs}>
            <Text fontSize={17} fontFamily="$heading" color={colors.primary}>
              ${discountedPrice.toFixed(2)}
            </Text>
            {item.discountPercentage > 0 && (
              <Text
                fontSize={13}
                fontFamily="$body"
                color={colors.textPlaceholder}
                textDecorationLine="line-through"
              >
                ${item.price.toFixed(2)}
              </Text>
            )}
          </XStack>

          <XStack alignItems="center" gap={4} marginTop={4}>
            <Text fontSize={12} color={colors.warning}>★</Text>
            <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
              {item.rating.toFixed(1)}
            </Text>
            <Text fontSize={11} fontFamily="$body" color={colors.textPlaceholder}>
              · {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
            </Text>
          </XStack>
        </YStack>
      </XStack>
    </TouchableOpacity>
  );
}

export default function ProductListScreen({ navigation }: Props) {
  const { colors, spacing, radius } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useHeaderConfig({ title: 'Products', showMenuButton: true, rightIcon: 'notifications' });

  const productsQuery = useProducts(30, 0);
  const searchQueryResult = useProductSearch(searchQuery);
  const categoriesQuery = useProductCategories();
  const categoryQuery = useProductsByCategory(selectedCategory);

  const activeQuery = searchQuery
    ? searchQueryResult
    : selectedCategory
      ? categoryQuery
      : productsQuery;

  const products = activeQuery.data?.data?.products ?? [];
  const categories = categoriesQuery.data?.data ?? [];

  const handleProductPress = useCallback((product: Product) => {
    navigation.navigate('ProductDetail', { productId: product.id });
  }, [navigation]);

  const handleCategoryPress = useCallback((cat: string) => {
    setSelectedCategory((prev) => (prev === cat ? '' : cat));
    setSearchQuery('');
  }, []);

  const renderProduct = useCallback(({ item }: { item: Product }) => (
    <ProductCard
      item={item}
      onPress={() => handleProductPress(item)}
      colors={colors}
      spacing={spacing}
      radius={radius}
    />
  ), [colors, spacing, radius, handleProductPress]);

  const ListHeader = useMemo(() => (
    <YStack>
      <YStack paddingHorizontal={spacing.md} paddingTop={spacing.sm} paddingBottom={spacing.sm}>
        <SearchBar
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            setSelectedCategory('');
          }}
          placeholder="Search products..."
        />
      </YStack>

      {categories.length > 0 && (
        <FlatList
          horizontal
          data={categories}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: spacing.sm, gap: spacing.xs }}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => handleCategoryPress(item)} activeOpacity={0.7}>
              <YStack
                backgroundColor={selectedCategory === item ? colors.primary : colors.bgHighlight}
                paddingHorizontal={spacing.md}
                paddingVertical={spacing.xs}
                borderRadius={radius.full}
              >
                <Text
                  fontSize={12}
                  fontFamily="$body"
                  color={selectedCategory === item ? colors.textOnPrimary : colors.textSecondary}
                >
                  {item}
                </Text>
              </YStack>
            </TouchableOpacity>
          )}
        />
      )}
    </YStack>
  ), [searchQuery, categories, selectedCategory, colors, spacing, radius, handleCategoryPress]);

  return (
    <ScreenContainer edges={['bottom']}>
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderProduct}
        ListHeaderComponent={ListHeader}
        refreshControl={
          <RefreshControl
            refreshing={activeQuery.isRefetching}
            onRefresh={activeQuery.refetch}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          !activeQuery.isLoading ? (
            <YStack flex={1} alignItems="center" justifyContent="center" paddingTop={60}>
              <Text fontSize={16} fontFamily="$body" color={colors.textPlaceholder}>
                No products found
              </Text>
            </YStack>
          ) : null
        }
        contentContainerStyle={{ paddingBottom: spacing.lg }}
      />
    </ScreenContainer>
  );
}
