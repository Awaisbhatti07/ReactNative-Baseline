import type { Product, ProductList } from '../entities/product.entity';

export interface IProductRepository {
  getAll(limit?: number, skip?: number): Promise<ProductList>;
  getById(id: number): Promise<Product>;
  search(query: string, limit?: number, skip?: number): Promise<ProductList>;
  getCategories(): Promise<string[]>;
  getByCategory(category: string): Promise<ProductList>;
}
