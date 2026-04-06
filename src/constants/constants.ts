export const KEYCHAIN_SERVICE = 'com.dummyjson.app';
export const KEYCHAIN_KEY_ACCESS_TOKEN = 'accessToken';
export const KEYCHAIN_KEY_REFRESH_TOKEN = 'refreshToken';
export const KEYCHAIN_KEY_USER_ID = 'userId';

export const DATA_MODE = {
  remote: 'remote',
  local: 'local',
} as const;

export type DataMode = (typeof DATA_MODE)[keyof typeof DATA_MODE];
