import type { ICartRepository } from '@/domain/repositories/cart.repository';
import type { Cart, CartList } from '@/domain/entities/cart.entity';
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';

export class CartRepositoryImpl implements ICartRepository {
  async getByUser(userId: number): Promise<CartList> {
    const response = await StoreManager.get<CartList>(`${Endpoints.Carts.getAll}/user/${userId}`);
    return response.data;
  }

  async getById(id: number): Promise<Cart> {
    const response = await StoreManager.get<Cart>(`${Endpoints.Carts.getAll}/${id}`);
    return response.data;
  }
}
