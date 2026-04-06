/**
 * auth.repository.ts
 * Repository interface (contract) for authentication operations.
 *
 * Feature hooks depend on this interface — never on the concrete implementation.
 * This allows:
 *   • Easy mocking in unit tests (no network calls needed)
 *   • Swapping the data source without touching any screen or hook
 *   • Clear boundary between domain logic and data access
 */

import type { User } from '@/domain/entities/auth.entity';

export interface IAuthRepository {
  /** Authenticate and return the user profile on success. */
  login(userName: string, password: string): Promise<User>;
}
