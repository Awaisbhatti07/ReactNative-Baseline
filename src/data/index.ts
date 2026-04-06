import type { IAuthRepository } from '@/domain/repositories/auth.repository';
import type { IProductRepository } from '@/domain/repositories/product.repository';
import type { ICartRepository } from '@/domain/repositories/cart.repository';
import type { IRecipeRepository } from '@/domain/repositories/recipe.repository';
import type { IPostRepository } from '@/domain/repositories/post.repository';
import type { ITodoRepository } from '@/domain/repositories/todo.repository';
import type { IQuoteRepository } from '@/domain/repositories/quote.repository';

import { AuthRepositoryImpl } from './repositories/AuthRepositoryImpl';
import { ProductRepositoryImpl } from './repositories/ProductRepositoryImpl';
import { CartRepositoryImpl } from './repositories/CartRepositoryImpl';
import { RecipeRepositoryImpl } from './repositories/RecipeRepositoryImpl';
import { PostRepositoryImpl } from './repositories/PostRepositoryImpl';
import { TodoRepositoryImpl } from './repositories/TodoRepositoryImpl';
import { QuoteRepositoryImpl } from './repositories/QuoteRepositoryImpl';

export const authRepository: IAuthRepository = new AuthRepositoryImpl();
export const productRepository: IProductRepository = new ProductRepositoryImpl();
export const cartRepository: ICartRepository = new CartRepositoryImpl();
export const recipeRepository: IRecipeRepository = new RecipeRepositoryImpl();
export const postRepository: IPostRepository = new PostRepositoryImpl();
export const todoRepository: ITodoRepository = new TodoRepositoryImpl();
export const quoteRepository: IQuoteRepository = new QuoteRepositoryImpl();
