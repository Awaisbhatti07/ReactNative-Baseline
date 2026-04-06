/**
 * TabStacks.tsx
 * Native stack navigators for each bottom tab.
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ProductListScreen from '@/features/products/screens/ProductListScreen';
import ProductDetailScreen from '@/features/products/screens/ProductDetailScreen';
import RecipeListScreen from '@/features/recipes/screens/RecipeListScreen';
import RecipeDetailScreen from '@/features/recipes/screens/RecipeDetailScreen';
import PostListScreen from '@/features/posts/screens/PostListScreen';
import PostDetailScreen from '@/features/posts/screens/PostDetailScreen';
import TodoListScreen from '@/features/todos/screens/TodoListScreen';
import ProfileScreen from '@/features/profile/screens/ProfileScreen';

import type {
  HomeStackParamList,
  RecipesStackParamList,
  PostsStackParamList,
  TodosStackParamList,
  ProfileStackParamList,
} from './types';

// ─── Home (Products) ────────────────────────────────────────────────────────

const HomeStack = createNativeStackNavigator<HomeStackParamList>();

export function HomeTabStack() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={ProductListScreen} />
      <HomeStack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </HomeStack.Navigator>
  );
}

// ─── Recipes ─────────────────────────────────────────────────────────────────

const RecipesStack = createNativeStackNavigator<RecipesStackParamList>();

export function RecipesTabStack() {
  return (
    <RecipesStack.Navigator screenOptions={{ headerShown: false }}>
      <RecipesStack.Screen name="RecipeList" component={RecipeListScreen} />
      <RecipesStack.Screen
        name="RecipeDetail"
        component={RecipeDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </RecipesStack.Navigator>
  );
}

// ─── Posts ────────────────────────────────────────────────────────────────────

const PostsStack = createNativeStackNavigator<PostsStackParamList>();

export function PostsTabStack() {
  return (
    <PostsStack.Navigator screenOptions={{ headerShown: false }}>
      <PostsStack.Screen name="PostList" component={PostListScreen} />
      <PostsStack.Screen
        name="PostDetail"
        component={PostDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </PostsStack.Navigator>
  );
}

// ─── Todos ───────────────────────────────────────────────────────────────────

const TodosStack = createNativeStackNavigator<TodosStackParamList>();

export function TodosTabStack() {
  return (
    <TodosStack.Navigator screenOptions={{ headerShown: false }}>
      <TodosStack.Screen name="TodoList" component={TodoListScreen} />
    </TodosStack.Navigator>
  );
}

// ─── Profile ─────────────────────────────────────────────────────────────────

const ProfileStack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileTabStack() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
    </ProfileStack.Navigator>
  );
}
