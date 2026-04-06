import type { Recipe, RecipeList } from '@/domain/entities/recipe.entity';

export function mapRecipe(dto: Recipe): Recipe {
  return dto;
}

export function mapRecipeList(dto: RecipeList): RecipeList {
  return dto;
}
