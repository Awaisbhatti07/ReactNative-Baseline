import type { IAuthRepository } from '@/domain/repositories/auth.repository';
import type { LoginResponse, User, AuthTokens } from '@/domain/entities/auth.entity';
import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';

export class AuthRepositoryImpl implements IAuthRepository {
  async login(username: string, password: string): Promise<LoginResponse> {
    const response = await StoreManager.post<LoginResponse>(Endpoints.Auth.login, {
      username,
      password,
      expiresInMins: 60,
    });
    return response.data;
  }

  async getMe(token: string): Promise<User> {
    const response = await StoreManager.get<User>(Endpoints.Auth.me);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const response = await StoreManager.post<AuthTokens>(Endpoints.Auth.refresh, {
      refreshToken,
      expiresInMins: 60,
    });
    return response.data;
  }
}
