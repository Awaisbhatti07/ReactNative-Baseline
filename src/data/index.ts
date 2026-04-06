/**
 * src/data/index.ts
 * Barrel export for the data layer.
 *
 * Provides singleton repository instances so the entire app shares one
 * instance per repository — consistent with how StoreManager works.
 */

import { AuthRepositoryImpl }     from './repositories/AuthRepositoryImpl';
import { ContractRepositoryImpl } from './repositories/ContractRepositoryImpl';
import type { IAuthRepository }     from '@/domain/repositories/auth.repository';
import type { IContractRepository } from '@/domain/repositories/contract.repository';

// ─── Singleton instances ──────────────────────────────────────────────────────
// One instance per repository — created once, reused everywhere.
// If you need to swap implementations (e.g. for testing), replace the export.

export const authRepository: IAuthRepository         = new AuthRepositoryImpl();
export const contractRepository: IContractRepository = new ContractRepositoryImpl();

// ─── DTOs ─────────────────────────────────────────────────────────────────────
export type { LoginRequest, ContractDTO, LoginDataDTO }                from './dtos/auth.dto';
export type { ContractDetailRequest, AssetDetailDTO, ContractDetailDataDTO } from './dtos/contract.dto';

// ─── Mappers ──────────────────────────────────────────────────────────────────
export { mapLoginDataToUser }    from './mappers/auth.mapper';
export { mapContractDetailDTO }  from './mappers/contract.mapper';
