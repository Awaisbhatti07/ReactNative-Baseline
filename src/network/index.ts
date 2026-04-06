// ─── Hooks ────────────────────────────────────────────────────────────────────
export { useGet, usePost, usePatch, useDelete, useMultipartPost } from './hooks/useApi';

// ─── Services ─────────────────────────────────────────────────────────────────
export { NetworkProvider, useLogoutConfirm } from './services/NetworkProvider';
export { default as apiClient } from './services/apiClient';
export { StoreManager } from './services/storeManager';
export { queryClient } from './services/queryClient';
export { axiosInstance } from './services/axiosInstance';

// ─── Store ────────────────────────────────────────────────────────────────────
export {
  useSessionStore,
  selectAccessToken,
  selectRefreshToken,
  selectUserId,
  selectIsLoggedIn,
  selectLogout,
  selectSetLoggedIn,
} from './store/sessionStore';

// ─── Events ───────────────────────────────────────────────────────────────────
export { networkEvents } from './utils/networkEvents';
export { internetReachability } from './utils/reachability';

// ─── Config ───────────────────────────────────────────────────────────────────
export { AppConfig } from './config/env.config';
export type { Environment, EnvironmentConfig } from './config/env.config';

// ─── Types ────────────────────────────────────────────────────────────────────
export type {
  ApiResponse,
  RequestOptions,
  MultipartRequestOptions,
  FileAttachment,
  QueryParam,
  TimeoutPolicy,
  SessionState,
  SessionActions,
  DataMode,
} from './types/network.types';

// ─── Event Handler ────────────────────────────────────────────────────────────
export { NetworkEventHandler } from './NetworkEventHandler';
