import type { Cart, CartList } from '../entities/cart.entity';

export interface ICartRepository {
  getByUser(userId: number): Promise<CartList>;
  getById(id: number): Promise<Cart>;
}
