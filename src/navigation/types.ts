/**
 * navigation/types.ts
 * Centralised ParamList definitions, typed screen props, and navigation hooks
 * for every navigator level in the app.
 */

import type { NavigatorScreenParams } from '@react-navigation/native';
import type {
  NativeStackScreenProps,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

// ─── Root Stack ──────────────────────────────────────────────────────────────

export type RootStackParamList = {
  Splash: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppStackParamList>;
};

// ─── Auth Stack ──────────────────────────────────────────────────────────────

export type AuthStackParamList = {
  Login: undefined;
};

// ─── App Stack (post-auth) ───────────────────────────────────────────────────

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  Settings: undefined;
  Quotes: undefined;
};

// ─── Main Tab Navigator ─────────────────────────────────────────────────────

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  RecipesTab: NavigatorScreenParams<RecipesStackParamList>;
  PostsTab: NavigatorScreenParams<PostsStackParamList>;
  TodosTab: NavigatorScreenParams<TodosStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

// ─── Per-Tab Stacks ──────────────────────────────────────────────────────────

export type HomeStackParamList = {
  Home: undefined;
  ProductDetail: { productId: number };
};

export type RecipesStackParamList = {
  RecipeList: undefined;
  RecipeDetail: { recipeId: number };
};

export type PostsStackParamList = {
  PostList: undefined;
  PostDetail: { postId: number };
};

export type TodosStackParamList = {
  TodoList: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
};

// ─── Screen Props ────────────────────────────────────────────────────────────

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type AppStackScreenProps<T extends keyof AppStackParamList> =
  NativeStackScreenProps<AppStackParamList, T>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  NativeStackScreenProps<HomeStackParamList, T>;

export type RecipesStackScreenProps<T extends keyof RecipesStackParamList> =
  NativeStackScreenProps<RecipesStackParamList, T>;

export type PostsStackScreenProps<T extends keyof PostsStackParamList> =
  NativeStackScreenProps<PostsStackParamList, T>;

export type TodosStackScreenProps<T extends keyof TodosStackParamList> =
  NativeStackScreenProps<TodosStackParamList, T>;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> =
  NativeStackScreenProps<ProfileStackParamList, T>;

/** Settings lives inside AppStack — alias for convenience. */
export type SettingsStackScreenProps<T extends keyof Pick<AppStackParamList, 'Settings'>> =
  NativeStackScreenProps<AppStackParamList, T>;

// ─── Typed Navigation Hooks ─────────────────────────────────────────────────

export function useAppNavigation() {
  return useNavigation<NativeStackNavigationProp<AppStackParamList>>();
}

export function useAuthNavigation() {
  return useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
}

export function useHomeNavigation() {
  return useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
}

export function useRecipesNavigation() {
  return useNavigation<NativeStackNavigationProp<RecipesStackParamList>>();
}

export function usePostsNavigation() {
  return useNavigation<NativeStackNavigationProp<PostsStackParamList>>();
}

export function useTodosNavigation() {
  return useNavigation<NativeStackNavigationProp<TodosStackParamList>>();
}

export function useProfileNavigation() {
  return useNavigation<NativeStackNavigationProp<ProfileStackParamList>>();
}
