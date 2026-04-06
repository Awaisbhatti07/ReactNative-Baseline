import type { User, LoginResponse, AuthTokens } from '../entities/auth.entity';

export interface IAuthRepository {
  login(username: string, password: string): Promise<LoginResponse>;
  getMe(token: string): Promise<User>;
  refreshToken(refreshToken: string): Promise<AuthTokens>;
}
