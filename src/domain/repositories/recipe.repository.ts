import type { Recipe, RecipeList } from '../entities/recipe.entity';

export interface IRecipeRepository {
  getAll(limit?: number, skip?: number): Promise<RecipeList>;
  getById(id: number): Promise<Recipe>;
  search(query: string): Promise<RecipeList>;
}
