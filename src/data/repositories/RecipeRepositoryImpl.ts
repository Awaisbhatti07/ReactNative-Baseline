import type { IRecipeRepository } from '@/domain/repositories/recipe.repository';
import type { Recipe, RecipeList } from '@/domain/entities/recipe.entity';
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';

export class RecipeRepositoryImpl implements IRecipeRepository {
  async getAll(limit = 20, skip = 0): Promise<RecipeList> {
    const response = await StoreManager.get<RecipeList>(Endpoints.Recipes.getAll, {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    });
    return response.data;
  }

  async getById(id: number): Promise<Recipe> {
    const response = await StoreManager.get<Recipe>(`${Endpoints.Recipes.getAll}/${id}`);
    return response.data;
  }

  async search(query: string): Promise<RecipeList> {
    const response = await StoreManager.get<RecipeList>(Endpoints.Recipes.search, {
      queryParams: [{ name: 'q', value: query }],
    });
    return response.data;
  }
}
