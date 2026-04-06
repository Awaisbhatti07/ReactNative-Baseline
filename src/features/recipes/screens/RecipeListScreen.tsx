import React, { useCallback } from 'react';
import { FlatList, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useHeaderConfig } from '@/navigation/drawer/HeaderContext';
import { useRecipes } from '../hooks/useRecipes';
import type { Recipe } from '@/domain/entities/recipe.entity';
import type { RecipesStackScreenProps } from '@/navigation/types';

type Props = RecipesStackScreenProps<'RecipeList'>;

function RecipeCard({ item, onPress, colors, spacing, radius }: {
  item: Recipe;
  onPress: () => void;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  radius: ReturnType<typeof useTheme>['radius'];
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <YStack
        backgroundColor={colors.bgCard}
        borderRadius={radius.lg}
        marginHorizontal={spacing.md}
        marginBottom={spacing.md}
        overflow="hidden"
        shadowColor={colors.border}
        shadowOffset={{ width: 0, height: 2 }}
        shadowOpacity={0.1}
        shadowRadius={6}
        elevation={3}
      >
        <YStack height={180} backgroundColor={colors.bgHighlight}>
          <Image
            source={{ uri: item.image }}
            style={{ width: '100%', height: 180 }}
            resizeMode="cover"
          />
          <XStack
            position="absolute"
            top={spacing.sm}
            right={spacing.sm}
            backgroundColor={colors.bgCard + 'E6'}
            paddingHorizontal={spacing.sm}
            paddingVertical={4}
            borderRadius={radius.full}
            alignItems="center"
            gap={4}
          >
            <Text fontSize={12} color={colors.warning}>★</Text>
            <Text fontSize={12} fontFamily="$heading" color={colors.textPrimary}>
              {item.rating.toFixed(1)}
            </Text>
          </XStack>
          <XStack
            position="absolute"
            top={spacing.sm}
            left={spacing.sm}
            backgroundColor={
              item.difficulty === 'Easy' ? colors.success + 'CC' :
              item.difficulty === 'Medium' ? colors.warning + 'CC' :
              colors.error + 'CC'
            }
            paddingHorizontal={spacing.sm}
            paddingVertical={2}
            borderRadius={radius.full}
          >
            <Text fontSize={11} fontFamily="$heading" color={colors.textOnPrimary}>
              {item.difficulty}
            </Text>
          </XStack>
        </YStack>

        <YStack padding={spacing.md} gap={spacing.xs}>
          <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary} numberOfLines={2}>
            {item.name}
          </Text>
          <Text fontSize={12} fontFamily="$body" color={colors.textPlaceholder}>
            {item.cuisine} cuisine
          </Text>

          <XStack gap={spacing.md} marginTop={spacing.xs}>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={12} color={colors.textPlaceholder}>🕐</Text>
              <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
                {item.prepTimeMinutes + item.cookTimeMinutes} min
              </Text>
            </XStack>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={12} color={colors.textPlaceholder}>🍽</Text>
              <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
                {item.servings} servings
              </Text>
            </XStack>
            <XStack alignItems="center" gap={4}>
              <Text fontSize={12} color={colors.textPlaceholder}>🔥</Text>
              <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>
                {item.caloriesPerServing} cal
              </Text>
            </XStack>
          </XStack>
        </YStack>
      </YStack>
    </TouchableOpacity>
  );
}

export default function RecipeListScreen({ navigation }: Props) {
  const { colors, spacing, radius } = useTheme();
  useHeaderConfig({ title: 'Recipes', showMenuButton: true, rightIcon: 'none' });

  const { data, isLoading, isRefetching, refetch } = useRecipes(30, 0);
  const recipes = data?.data?.recipes ?? [];

  const handlePress = useCallback((recipe: Recipe) => {
    navigation.navigate('RecipeDetail', { recipeId: recipe.id });
  }, [navigation]);

  return (
    <ScreenContainer edges={['bottom']}>
      <FlatList
        data={recipes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <RecipeCard
            item={item}
            onPress={() => handlePress(item)}
            colors={colors}
            spacing={spacing}
            radius={radius}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        contentContainerStyle={{ paddingTop: spacing.sm, paddingBottom: spacing.lg }}
        ListEmptyComponent={
          !isLoading ? (
            <YStack alignItems="center" paddingTop={60}>
              <Text fontSize={16} fontFamily="$body" color={colors.textPlaceholder}>No recipes found</Text>
            </YStack>
          ) : null
        }
      />
    </ScreenContainer>
  );
}
