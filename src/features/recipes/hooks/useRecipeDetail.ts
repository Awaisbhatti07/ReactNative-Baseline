import { useGet } from '@/network/hooks/useApi';
import type { Recipe } from '@/domain/entities/recipe.entity';
import { Endpoints } from '@/constants/endpoints';

export function useRecipeDetail(id: number) {
  return useGet<Recipe>({
    queryKey: ['recipe', id],
    endpoint: `${Endpoints.Recipes.getAll}/${id}`,
    queryOptions: {
      enabled: id > 0,
    },
  });
}
