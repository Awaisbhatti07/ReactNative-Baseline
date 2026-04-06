import { useGet } from '@/network/hooks/useApi';
import type { User } from '@/domain/entities/auth.entity';
import type { CartList } from '@/domain/entities/cart.entity';
import { Endpoints } from '@/constants/endpoints';
import { useSessionStore, selectUserId } from '@/network/store/sessionStore';

export function useProfile() {
  const userId = useSessionStore(selectUserId);

  return useGet<User>({
    queryKey: ['profile', userId],
    endpoint: `${Endpoints.Users.getAll}/${userId}`,
    queryOptions: {
      enabled: userId !== null && userId > 0,
    },
  });
}

export function useUserCarts() {
  const userId = useSessionStore(selectUserId);

  return useGet<CartList>({
    queryKey: ['carts', userId],
    endpoint: `${Endpoints.Carts.getAll}/user/${userId}`,
    queryOptions: {
      enabled: userId !== null && userId > 0,
    },
  });
}
