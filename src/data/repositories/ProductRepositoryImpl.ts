import type { IProductRepository } from '@/domain/repositories/product.repository';
import type { Product, ProductList } from '@/domain/entities/product.entity';
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';

export class ProductRepositoryImpl implements IProductRepository {
  async getAll(limit = 20, skip = 0): Promise<ProductList> {
    const response = await StoreManager.get<ProductList>(Endpoints.Products.getAll, {
      queryParams: [
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    });
    return response.data;
  }

  async getById(id: number): Promise<Product> {
    const response = await StoreManager.get<Product>(`${Endpoints.Products.getAll}/${id}`);
    return response.data;
  }

  async search(query: string, limit = 20, skip = 0): Promise<ProductList> {
    const response = await StoreManager.get<ProductList>(Endpoints.Products.search, {
      queryParams: [
        { name: 'q', value: query },
        { name: 'limit', value: String(limit) },
        { name: 'skip', value: String(skip) },
      ],
    });
    return response.data;
  }

  async getCategories(): Promise<string[]> {
    const response = await StoreManager.get<string[]>(Endpoints.Products.categoryList);
    return response.data;
  }

  async getByCategory(category: string): Promise<ProductList> {
    const response = await StoreManager.get<ProductList>(
      `${Endpoints.Products.getAll}/category/${category}`,
    );
    return response.data;
  }
}
