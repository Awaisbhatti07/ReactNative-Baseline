/**
 * src/domain/index.ts
 * Barrel export for the domain layer.
 */

// ─── Entities ─────────────────────────────────────────────────────────────────
export type { User, UserContract }      from './entities/auth.entity';
export type { ContractDetail, Asset }   from './entities/contract.entity';

// ─── Repository interfaces ────────────────────────────────────────────────────
export type { IAuthRepository }         from './repositories/auth.repository';
export type { IContractRepository }     from './repositories/contract.repository';
