/**
 * sessionStore.ts
 * Zustand store for session state: context token, auth token, server URL, login flag.
 *
 * Token flow:
 *   App opens   → hydrate() restores Keychain → initialContext used on first request.
 *   Login       → response interceptor calls setContext() + setAuthToken() with server values.
 *   Later calls → updated context injected automatically by the request interceptor.
 *
 * Storage strategy (SECURITY):
 *   context / authToken / baseURL → Keychain (encrypted, hardware-backed where available)
 *   Nothing sensitive is stored in MMKV or AsyncStorage.
 *
 * Why Keychain for all tokens:
 *   MMKV stores data in an unencrypted file on disk. On rooted/jailbroken devices
 *   any app or shell process can read MMKV contents and extract session tokens.
 *   Keychain (iOS) / Keystore (Android) encrypts at rest and is isolated per-app.
 */

import { create } from 'zustand';
import * as Keychain from 'react-native-keychain';
import type { SessionState, SessionActions } from '@/network/types/network.types';
import {
  KEYCHAIN_SERVICE,
  KEYCHAIN_KEY_CONTEXT,
  KEYCHAIN_KEY_AUTH_TOKEN,
} from '@/constants/constants';
import AppConfig from '@/network/config/env.config';

// ─── Keychain helpers ─────────────────────────────────────────────────────────
// Each secret uses a dedicated Keychain service to keep entries isolated.

async function saveToKeychain(key: string, value: string): Promise<void> {
  try {
    await Keychain.setGenericPassword(key, value, { service: `${KEYCHAIN_SERVICE}.${key}` });
  } catch (e) {
    console.warn(`[Keychain] Failed to save ${key}:`, e);
  }
}

async function loadFromKeychain(key: string): Promise<string | null> {
  try {
    const result = await Keychain.getGenericPassword({ service: `${KEYCHAIN_SERVICE}.${key}` });
    return result ? result.password : null;
  } catch {
    return null;
  }
}

async function removeFromKeychain(key: string): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: `${KEYCHAIN_SERVICE}.${key}` });
  } catch {
    // silently ignore — entry may not exist
  }
}

// ─── Store ────────────────────────────────────────────────────────────────────

type SessionStore = SessionState & SessionActions;

export const useSessionStore = create<SessionStore>((set) => ({

  context:    AppConfig.initialContext,
  authToken:  null,
  baseURL:    AppConfig.baseURL,
  isLoggedIn: false,

  /** Called by the response interceptor on every successful response (sliding session). */
  setContext: (context: string) => {
    set({ context });
    saveToKeychain(KEYCHAIN_KEY_CONTEXT, context);
  },

  /** Called by the response interceptor after login or token refresh. */
  setAuthToken: (authToken: string) => {
    set({ authToken });
    saveToKeychain(KEYCHAIN_KEY_AUTH_TOKEN, authToken);
  },

  /** Called from Settings when the user changes server or region. */
  setBaseURL: (url: string) => {
    set({ baseURL: url });
    saveToKeychain('baseURL', url);
  },

  /** Called by useLogin after a successful login — RootNavigator reacts automatically. */
  setLoggedIn: (isLoggedIn: boolean) => {
    set({ isLoggedIn });
  },

  /** Called on manual logout or HTTP 401 — resets session state and clears Keychain secrets. */
  logout: () => {
    set({ context: AppConfig.initialContext, authToken: null, isLoggedIn: false });
    removeFromKeychain(KEYCHAIN_KEY_CONTEXT);
    removeFromKeychain(KEYCHAIN_KEY_AUTH_TOKEN);
  },

  /**
   * Runs once on app launch inside NetworkProvider.
   * All reads are async Keychain calls now (encrypted storage).
   */
  hydrate: async () => {
    try {
      const [savedContext, savedAuthToken, savedBaseURL] = await Promise.all([
        loadFromKeychain(KEYCHAIN_KEY_CONTEXT),
        loadFromKeychain(KEYCHAIN_KEY_AUTH_TOKEN),
        loadFromKeychain('baseURL'),
      ]);

      set({
        context:   savedContext   ?? AppConfig.initialContext,
        authToken: savedAuthToken ?? null,
        baseURL:   savedBaseURL   ?? AppConfig.baseURL,
      });

      if (__DEV__) console.log('[SessionStore] Hydrated successfully');
    } catch (e) {
      console.warn('[SessionStore] Hydration failed:', e);
    }
  },
}));

// ─── Selectors ────────────────────────────────────────────────────────────────
// Pass these to useSessionStore() to avoid re-renders when unrelated state changes.
// Usage: const isLoggedIn = useSessionStore(selectIsLoggedIn);

export const selectContext      = (s: SessionStore) => s.context;
export const selectAuthToken    = (s: SessionStore) => s.authToken;
export const selectBaseURL      = (s: SessionStore) => s.baseURL;
export const selectIsLoggedIn   = (s: SessionStore) => s.isLoggedIn;
export const selectLogout       = (s: SessionStore) => s.logout;
export const selectSetContext   = (s: SessionStore) => s.setContext;
export const selectSetAuthToken = (s: SessionStore) => s.setAuthToken;
export const selectSetBaseURL   = (s: SessionStore) => s.setBaseURL;
export const selectSetLoggedIn  = (s: SessionStore) => s.setLoggedIn;

