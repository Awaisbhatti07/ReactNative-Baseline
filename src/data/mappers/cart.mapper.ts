import type { Cart, CartList } from '@/domain/entities/cart.entity';

export function mapCart(dto: Cart): Cart {
  return dto;
}

export function mapCartList(dto: CartList): CartList {
  return dto;
}
