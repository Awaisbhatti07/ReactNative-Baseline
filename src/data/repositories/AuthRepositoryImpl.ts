/**
 * AuthRepositoryImpl.ts
 * Concrete implementation of IAuthRepository.
 *
 * Calls the existing auth service (StoreManager → API) and maps the raw
 * DTO to a domain User entity before returning.
 *
 * The hook layer only sees IAuthRepository — it never imports this file.
 * Swap this implementation to use GraphQL, Firebase, or in-memory fakes
 * for testing without changing any hook or screen.
 */

import type { IAuthRepository }      from '@/domain/repositories/auth.repository';
import type { User }                 from '@/domain/entities/auth.entity';
import { loginService }              from '@/features/auth/services/auth.service';
import { mapLoginDataToUser }        from '@/data/mappers/auth.mapper';

export class AuthRepositoryImpl implements IAuthRepository {
  async login(userName: string, password: string): Promise<User> {
    const response = await loginService(userName, password);
    return mapLoginDataToUser(response.data);
  }
}
