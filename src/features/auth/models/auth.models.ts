// auth.models.ts
//
// DTOs have moved to src/data/dtos/auth.dto.ts.
// Re-exported here for backward compatibility.

export type { LoginRequest, ContractDTO as Contract, LoginDataDTO as LoginData } from '@/data/dtos/auth.dto';

// ─── Convenience type alias ───────────────────────────────────────────────────
// LoginResponse = ApiResponse<LoginDataDTO>
// You get this automatically from useLogin() — no manual typing needed.

export type { ApiResponse } from '@/network/types/network.types';