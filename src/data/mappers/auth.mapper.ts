import type { LoginResponse, User, AuthTokens } from '@/domain/entities/auth.entity';

export function mapLoginResponse(dto: LoginResponse): LoginResponse {
  return dto;
}

export function mapUser(dto: User): User {
  return dto;
}

export function mapAuthTokens(dto: AuthTokens): AuthTokens {
  return dto;
}
