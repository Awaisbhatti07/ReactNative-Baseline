import type { Product, ProductList } from '@/domain/entities/product.entity';

export function mapProduct(dto: Product): Product {
  return dto;
}

export function mapProductList(dto: ProductList): ProductList {
  return dto;
}
