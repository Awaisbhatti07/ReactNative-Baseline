import { create } from 'zustand';
import * as Keychain from 'react-native-keychain';
import type { SessionState, SessionActions } from '@/network/types/network.types';
import {
  KEYCHAIN_SERVICE,
  KEYCHAIN_KEY_ACCESS_TOKEN,
  KEYCHAIN_KEY_REFRESH_TOKEN,
  KEYCHAIN_KEY_USER_ID,
} from '@/constants/constants';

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
    // silently ignore
  }
}

type SessionStore = SessionState & SessionActions;

export const useSessionStore = create<SessionStore>((set) => ({
  accessToken: null,
  refreshToken: null,
  userId: null,
  isLoggedIn: false,
  isHydrated: false,

  setAccessToken: (accessToken: string) => {
    set({ accessToken });
    saveToKeychain(KEYCHAIN_KEY_ACCESS_TOKEN, accessToken);
  },

  setRefreshToken: (refreshToken: string) => {
    set({ refreshToken });
    saveToKeychain(KEYCHAIN_KEY_REFRESH_TOKEN, refreshToken);
  },

  setUserId: (userId: number) => {
    set({ userId });
    saveToKeychain(KEYCHAIN_KEY_USER_ID, String(userId));
  },

  setLoggedIn: (isLoggedIn: boolean) => {
    set({ isLoggedIn });
  },

  logout: () => {
    set({ accessToken: null, refreshToken: null, userId: null, isLoggedIn: false });
    removeFromKeychain(KEYCHAIN_KEY_ACCESS_TOKEN);
    removeFromKeychain(KEYCHAIN_KEY_REFRESH_TOKEN);
    removeFromKeychain(KEYCHAIN_KEY_USER_ID);
  },

  hydrate: async () => {
    try {
      const [savedAccessToken, savedRefreshToken, savedUserId] = await Promise.all([
        loadFromKeychain(KEYCHAIN_KEY_ACCESS_TOKEN),
        loadFromKeychain(KEYCHAIN_KEY_REFRESH_TOKEN),
        loadFromKeychain(KEYCHAIN_KEY_USER_ID),
      ]);

      const hasSession = savedAccessToken !== null && savedRefreshToken !== null;

      set({
        accessToken: savedAccessToken,
        refreshToken: savedRefreshToken,
        userId: savedUserId ? Number(savedUserId) : null,
        isLoggedIn: hasSession,
        isHydrated: true,
      });

      if (__DEV__) console.log('[SessionStore] Hydrated —', hasSession ? 'session found' : 'no session');
    } catch (e) {
      console.warn('[SessionStore] Hydration failed:', e);
      set({ isHydrated: true });
    }
  },
}));

export const selectAccessToken  = (s: SessionStore) => s.accessToken;
export const selectRefreshToken = (s: SessionStore) => s.refreshToken;
export const selectUserId       = (s: SessionStore) => s.userId;
export const selectIsLoggedIn   = (s: SessionStore) => s.isLoggedIn;
export const selectLogout       = (s: SessionStore) => s.logout;
export const selectSetLoggedIn  = (s: SessionStore) => s.setLoggedIn;
