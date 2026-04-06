// ─────────────────────────────────────────────────────────────────────────────
// useLogin.ts
// React Query mutation hook for the Login API.
//
// Responsibilities:
//   1. Calls the auth repository on mutate()
//   2. On success → sets isLoggedIn = true in Zustand (tokens saved by interceptor)
//   3. On error  → exposes typed NetworkError for UI display
//
// Now uses the repository pattern — depends on IAuthRepository interface,
// not on the concrete service. This makes the hook unit-testable without
// any network calls.
//
// Usage:
//   const { login, isPending, error } = useLogin();
//   login({ userName: 'user', password: 'pass' });
// ─────────────────────────────────────────────────────────────────────────────

import { useMutation } from '@tanstack/react-query';
import { useSessionStore } from '@/network/store/sessionStore';
import { authRepository }  from '@/data/index';
import type { NetworkError } from '@/constants/errorCodes';
import type { User }         from '@/domain/entities/auth.entity';
import { isGloballyHandledError } from '@/constants/errorCodes';

// ─── Hook Input ───────────────────────────────────────────────────────────────

export interface LoginCredentials {
  userName: string;
  password: string;
}

// ─── Hook Options ─────────────────────────────────────────────────────────────

export interface UseLoginOptions {
  /** Called after successful login with the domain User entity */
  onSuccess?: (user: User) => void;
  /** Called on login failure with a typed NetworkError */
  onError?: (error: NetworkError) => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useLogin(options?: UseLoginOptions) {
  const setLoggedIn = useSessionStore((s) => s.setLoggedIn);

  const mutation = useMutation<User, NetworkError, LoginCredentials>({
    mutationFn: ({ userName, password }) =>
      authRepository.login(userName, password),

    onSuccess: (user) => {
      // _context and _authToken are saved by the response interceptor.
      // We only flip the login flag — RootNavigator swaps stacks automatically.
      setLoggedIn(true);
      options?.onSuccess?.(user);
    },

    onError: (error) => {
      if (isGloballyHandledError(error)) return;
      options?.onError?.(error);
    },
  });

  return {
    login:      mutation.mutate,
    loginAsync: mutation.mutateAsync,
    isPending:  mutation.isPending,
    error:      mutation.error,
    isSuccess:  mutation.isSuccess,
    /** The authenticated User entity, or null before login. */
    user:       mutation.data ?? null,
    reset:      mutation.reset,
  };
}