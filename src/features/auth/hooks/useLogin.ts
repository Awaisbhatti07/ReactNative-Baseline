import { useMutation } from '@tanstack/react-query';
import { authRepository } from '@/data/index';
import { useSessionStore } from '@/network/store/sessionStore';
import type { LoginResponse } from '@/domain/entities/auth.entity';

export function useLogin() {
  const store = useSessionStore.getState;

  return useMutation<LoginResponse, unknown, { username: string; password: string }>({
    mutationFn: ({ username, password }) => authRepository.login(username, password),
    onSuccess: (data) => {
      const s = store();
      s.setAccessToken(data.accessToken);
      s.setRefreshToken(data.refreshToken);
      s.setUserId(data.id);
      s.setLoggedIn(true);
    },
  });
}
