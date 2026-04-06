// ─────────────────────────────────────────────────────────────────────────────
// auth.service.ts
// Login API service layer.
//
// Mirrors Swift pattern:
//   func login(params, success, failure) {
//     if dataMode == .localDatabase { LocalManager... }
//     else { RemoteManager... }
//   }
//
// This file is the single place where:
//   • The endpoint path lives        → Endpoints.Auth.login
//   • The auth policy is set         → 'exclude' (no token before login)
//   • The local mock filename lives  → 'LoginJSON'
//   • The request body is built      → buildLoginRequest()
// ─────────────────────────────────────────────────────────────────────────────

import { StoreManager } from '@/network/services/storeManager';
import { Endpoints } from '@/constants/endpoints';
import AppConfig from '@/network/config/env.config';
import type { ApiResponse } from '@/network/types/network.types';
import type { LoginRequest, LoginDataDTO } from '@/data/dtos/auth.dto';

// ─── Default login request values ─────────────────────────────────────────────
// Credentials are read from env.config.ts so they differ per environment
// and are never hardcoded in feature code.

function getLoginDefaults(): Omit<LoginRequest, 'userName' | 'password'> {
  return {
    userType: 'account_web',
    clientType: 'account_web',
    clientId: AppConfig.clientId,
    clientSecret: AppConfig.clientSecret,
    clientVersion: '1',
    path: 'api/login/login',
  };
}

/**
 * Builds the complete login request body.
 * Merges credentials with fixed defaults.
 */
export function buildLoginRequest(
  userName: string,
  password: string,
): LoginRequest {
  return {
    userName,
    password,
    ...getLoginDefaults(),
  };
}

/**
 * Calls the login API via StoreManager.
 * Automatically routes to local JSON mock or remote server
 * based on StoreManager.dataMode.
 *
 */
export async function loginService(
  userName: string,
  password: string,
): Promise<ApiResponse<LoginDataDTO>> {
  const body = buildLoginRequest(userName, password);

  return StoreManager.post<LoginDataDTO>(
    Endpoints.Auth.login,
    body as unknown as Record<string, unknown>,
    {
      localFileName: 'LoginJSON', // Used when dataMode === 'local'
    },
  );
}