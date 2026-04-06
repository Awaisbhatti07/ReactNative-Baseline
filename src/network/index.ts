/**
 * network/index.ts
 * Barrel export for the entire network layer.
 *
 * Import from here when accessing network utilities from feature code:
 *   import { useGet, usePost, StoreManager, networkEvents } from '@/network';
 *   import type { ApiResponse, NetworkError } from '@/network';
 */

// ─── Hooks ────────────────────────────────────────────────────────────────────
export { useGet, usePost, usePatch, useDelete, useMultipartPost } from './hooks/useApi';
export { usePullToRefresh }                                       from './hooks/usePullToRefresh';

// ─── Services ─────────────────────────────────────────────────────────────────
export { NetworkProvider, useLogoutConfirm } from './services/NetworkProvider';
export { StoreManager }                      from './services/storeManager';
export { default as apiClient }              from './services/apiClient';
export { queryClient }                       from './services/queryClient';

// ─── Store ────────────────────────────────────────────────────────────────────
export {
  useSessionStore,
  selectContext,
  selectAuthToken,
  selectBaseURL,
  selectIsLoggedIn,
  selectLogout,
  selectSetContext,
  selectSetAuthToken,
  selectSetBaseURL,
  selectSetLoggedIn,
} from './store/sessionStore';

// ─── Event bus ────────────────────────────────────────────────────────────────
export { networkEvents }        from './utils/networkEvents';
export { internetReachability } from './utils/reachability';

// ─── UI ───────────────────────────────────────────────────────────────────────
export { NetworkEventHandler } from './NetworkEventHandler';

// ─── Config ───────────────────────────────────────────────────────────────────
export { AppConfig }                            from './config/env.config';
export type { Environment, EnvironmentConfig }  from './config/env.config';

// ─── Types ────────────────────────────────────────────────────────────────────
export type {
  ApiResponse,
  ApiEnvelope,
  RequestOptions,
  MultipartRequestOptions,
  FileAttachment,
  QueryParam,
  TimeoutPolicy,
  SessionState,
  SessionActions,
  DataMode,
  StoreManagerOptions,
} from './types/network.types';

export type {
  NoInternetPayload,
  LogoutPayload,
  SessionExpiredPayload,
} from './utils/networkEvents';
