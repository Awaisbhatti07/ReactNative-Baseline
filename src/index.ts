/**
 * src/index.ts
 * Project-wide barrel export.
 * Re-exports public APIs from all layers for convenient imports.
 */

// ─── Domain ───────────────────────────────────────────────────────────────────
export type {
  User,
  UserAddress,
  UserCompany,
  AuthTokens,
  LoginResponse,
  Product,
  ProductDimensions,
  ProductReview,
  ProductMeta,
  ProductList,
  Cart,
  CartProduct,
  CartList,
  Recipe,
  RecipeList,
  Post,
  PostReactions,
  PostList,
  Comment,
  CommentUser,
  CommentList,
  Todo,
  TodoList,
  Quote,
  QuoteList,
  IAuthRepository,
  IProductRepository,
  ICartRepository,
  IRecipeRepository,
  IPostRepository,
  ITodoRepository,
  IQuoteRepository,
} from './domain';

// ─── Data ─────────────────────────────────────────────────────────────────────
export {
  authRepository,
  productRepository,
  cartRepository,
  recipeRepository,
  postRepository,
  todoRepository,
  quoteRepository,
} from './data';

// ─── Network ──────────────────────────────────────────────────────────────────
export {
  useGet,
  usePost,
  usePatch,
  useDelete,
  useMultipartPost,
  NetworkProvider,
  StoreManager,
  queryClient,
  useSessionStore,
  networkEvents,
  AppConfig,
  NetworkEventHandler,
} from './network';

export type {
  ApiResponse,
  RequestOptions,
  SessionState,
} from './network';

// ─── Navigation ───────────────────────────────────────────────────────────────
export {
  RootNavigator,
  NavigationService,
  useAppNavigation,
  useAuthNavigation,
  useHomeNavigation,
  useRecipesNavigation,
  usePostsNavigation,
  useTodosNavigation,
  useProfileNavigation,
} from './navigation';

export type {
  RootStackParamList,
  AuthStackParamList,
  AppStackParamList,
  MainTabParamList,
  HomeStackParamList,
  RecipesStackParamList,
  PostsStackParamList,
  TodosStackParamList,
  ProfileStackParamList,
} from './navigation';
