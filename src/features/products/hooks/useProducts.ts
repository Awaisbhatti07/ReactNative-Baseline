import { useGet } from '@/network/hooks/useApi';
import type { ProductList } from '@/domain/entities/product.entity';
import { Endpoints } from '@/constants/endpoints';

export function useProducts(limit = 20, skip = 0) {
  return useGet<ProductList>({
    queryKey: ['products', limit, skip],
    endpoint: Endpoints.Products.getAll,
    options: {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    },
  });
}

export function useProductSearch(query: string) {
  return useGet<ProductList>({
    queryKey: ['products', 'search', query],
    endpoint: Endpoints.Products.search,
    options: {
      queryParams: [{ name: 'q', value: query }],
    },
    queryOptions: {
      enabled: query.length > 0,
    },
  });
}

export function useProductCategories() {
  return useGet<string[]>({
    queryKey: ['products', 'categories'],
    endpoint: Endpoints.Products.categoryList,
  });
}

export function useProductsByCategory(category: string) {
  return useGet<ProductList>({
    queryKey: ['products', 'category', category],
    endpoint: `${Endpoints.Products.getAll}/category/${category}`,
    queryOptions: {
      enabled: category.length > 0,
    },
  });
}
