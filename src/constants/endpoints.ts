export const Endpoints = {
  Auth: {
    login:   'auth/login',
    me:      'auth/me',
    refresh: 'auth/refresh',
  },
  Products: {
    getAll:       'products',
    search:       'products/search',
    categories:   'products/categories',
    categoryList: 'products/category-list',
  },
  Carts: {
    getAll: 'carts',
  },
  Recipes: {
    getAll: 'recipes',
    search: 'recipes/search',
    tags:   'recipes/tags',
  },
  Posts: {
    getAll: 'posts',
    search: 'posts/search',
  },
  Comments: {
    byPost: 'comments/post',
  },
  Todos: {
    getAll: 'todos',
  },
  Quotes: {
    getAll:  'quotes',
    random:  'quotes/random',
  },
  Users: {
    getAll: 'users',
    search: 'users/search',
  },
} as const;
