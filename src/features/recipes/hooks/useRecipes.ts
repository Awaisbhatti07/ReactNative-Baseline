import { useGet } from '@/network/hooks/useApi';
import type { RecipeList } from '@/domain/entities/recipe.entity';
import { Endpoints } from '@/constants/endpoints';

export function useRecipes(limit = 20, skip = 0) {
  return useGet<RecipeList>({
    queryKey: ['recipes', limit, skip],
    endpoint: Endpoints.Recipes.getAll,
    options: {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    },
  });
}

export function useRecipeSearch(query: string) {
  return useGet<RecipeList>({
    queryKey: ['recipes', 'search', query],
    endpoint: Endpoints.Recipes.search,
    options: {
      queryParams: [{ name: 'q', value: query }],
    },
    queryOptions: {
      enabled: query.length > 0,
    },
  });
}
