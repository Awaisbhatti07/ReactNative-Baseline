import { useGet } from '@/network/hooks/useApi';
import type { Product } from '@/domain/entities/product.entity';
import { Endpoints } from '@/constants/endpoints';

export function useProductDetail(id: number) {
  return useGet<Product>({
    queryKey: ['product', id],
    endpoint: `${Endpoints.Products.getAll}/${id}`,
    queryOptions: {
      enabled: id > 0,
    },
  });
}
