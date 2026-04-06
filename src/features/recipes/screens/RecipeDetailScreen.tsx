import React from 'react';
import { ScrollView, Image, ActivityIndicator } from 'react-native';
import { YStack, XStack, Text } from 'tamagui';
import { useTheme } from '@/theme/ThemeContext';
import { ScreenContainer } from '@/components/common/ScreenContainer/ScreenContainer';
import { useRecipeDetail } from '../hooks/useRecipeDetail';
import type { RecipesStackScreenProps } from '@/navigation/types';

type Props = RecipesStackScreenProps<'RecipeDetail'>;

export default function RecipeDetailScreen({ route }: Props) {
  const { colors, spacing, radius } = useTheme();
  const { recipeId } = route.params;
  const { data, isLoading } = useRecipeDetail(recipeId);
  const recipe = data?.data;

  if (isLoading || !recipe) {
    return (
      <ScreenContainer edges={['top', 'bottom']}>
        <YStack flex={1} justifyContent="center" alignItems="center">
          <ActivityIndicator size="large" color={colors.primary} />
        </YStack>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <YStack height={260} backgroundColor={colors.bgHighlight}>
          <Image source={{ uri: recipe.image }} style={{ width: '100%', height: 260 }} resizeMode="cover" />
        </YStack>

        <YStack padding={spacing.md} gap={spacing.lg}>
          {/* Header */}
          <YStack gap={spacing.xs}>
            <Text fontSize={24} fontFamily="$heading" color={colors.textPrimary}>
              {recipe.name}
            </Text>
            <XStack gap={spacing.md} flexWrap="wrap">
              <Text fontSize={13} fontFamily="$body" color={colors.textSecondary}>
                {recipe.cuisine} · {recipe.difficulty}
              </Text>
              <XStack alignItems="center" gap={4}>
                <Text fontSize={13} color={colors.warning}>★</Text>
                <Text fontSize={13} fontFamily="$body" color={colors.textPrimary}>
                  {recipe.rating.toFixed(1)} ({recipe.reviewCount})
                </Text>
              </XStack>
            </XStack>
          </YStack>

          {/* Stats row */}
          <XStack
            backgroundColor={colors.bgHighlight}
            borderRadius={radius.lg}
            padding={spacing.md}
            justifyContent="space-around"
          >
            <YStack alignItems="center" gap={4}>
              <Text fontSize={11} fontFamily="$body" color={colors.textPlaceholder}>Prep</Text>
              <Text fontSize={16} fontFamily="$heading" color={colors.primary}>{recipe.prepTimeMinutes}m</Text>
            </YStack>
            <YStack alignItems="center" gap={4}>
              <Text fontSize={11} fontFamily="$body" color={colors.textPlaceholder}>Cook</Text>
              <Text fontSize={16} fontFamily="$heading" color={colors.primary}>{recipe.cookTimeMinutes}m</Text>
            </YStack>
            <YStack alignItems="center" gap={4}>
              <Text fontSize={11} fontFamily="$body" color={colors.textPlaceholder}>Serves</Text>
              <Text fontSize={16} fontFamily="$heading" color={colors.primary}>{recipe.servings}</Text>
            </YStack>
            <YStack alignItems="center" gap={4}>
              <Text fontSize={11} fontFamily="$body" color={colors.textPlaceholder}>Cal</Text>
              <Text fontSize={16} fontFamily="$heading" color={colors.primary}>{recipe.caloriesPerServing}</Text>
            </YStack>
          </XStack>

          {/* Meal Types */}
          <XStack gap={spacing.xs} flexWrap="wrap">
            {recipe.mealType.map((meal) => (
              <YStack key={meal} backgroundColor={colors.primary + '15'} paddingHorizontal={spacing.sm} paddingVertical={4} borderRadius={radius.full}>
                <Text fontSize={12} fontFamily="$body" color={colors.primary}>{meal}</Text>
              </YStack>
            ))}
          </XStack>

          {/* Ingredients */}
          <YStack gap={spacing.sm}>
            <Text fontSize={18} fontFamily="$heading" color={colors.textPrimary}>
              Ingredients ({recipe.ingredients.length})
            </Text>
            {recipe.ingredients.map((ingredient, idx) => (
              <XStack key={idx} alignItems="center" gap={spacing.sm}>
                <YStack width={6} height={6} borderRadius={3} backgroundColor={colors.primary} />
                <Text fontSize={14} fontFamily="$body" color={colors.textSecondary} flex={1}>
                  {ingredient}
                </Text>
              </XStack>
            ))}
          </YStack>

          {/* Instructions */}
          <YStack gap={spacing.sm}>
            <Text fontSize={18} fontFamily="$heading" color={colors.textPrimary}>
              Instructions
            </Text>
            {recipe.instructions.map((step, idx) => (
              <XStack key={idx} gap={spacing.sm} alignItems="flex-start">
                <YStack
                  width={28}
                  height={28}
                  borderRadius={14}
                  backgroundColor={colors.primary}
                  alignItems="center"
                  justifyContent="center"
                  marginTop={2}
                >
                  <Text fontSize={13} fontFamily="$heading" color={colors.textOnPrimary}>{idx + 1}</Text>
                </YStack>
                <Text fontSize={14} fontFamily="$body" color={colors.textSecondary} flex={1} lineHeight={22}>
                  {step}
                </Text>
              </XStack>
            ))}
          </YStack>

          {/* Tags */}
          {recipe.tags.length > 0 && (
            <YStack gap={spacing.xs}>
              <Text fontSize={16} fontFamily="$heading" color={colors.textPrimary}>Tags</Text>
              <XStack flexWrap="wrap" gap={spacing.xs}>
                {recipe.tags.map((tag) => (
                  <YStack key={tag} backgroundColor={colors.bgHighlight} paddingHorizontal={spacing.sm} paddingVertical={4} borderRadius={radius.full}>
                    <Text fontSize={12} fontFamily="$body" color={colors.textSecondary}>{tag}</Text>
                  </YStack>
                ))}
              </XStack>
            </YStack>
          )}

          <YStack height={spacing.xl} />
        </YStack>
      </ScrollView>
    </ScreenContainer>
  );
}
