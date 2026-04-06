/**
 * constants.ts
 *
 * App-wide constants that are NOT sensitive.
 * Secrets (tokens, URLs, client credentials) live in env.config.ts.
 */

// Service path segment — appended between baseURL and endpoint.
export const SERVICE_PATH = '/MACNT/api/';

export const KEYCHAIN_SERVICE         = 'com.yourapp.network';
export const KEYCHAIN_KEY_BASE_URL    = 'savedBaseURL';
export const KEYCHAIN_KEY_CONTEXT     = 'sessionContext';
export const KEYCHAIN_KEY_AUTH_TOKEN  = 'sessionAuthToken';

// The exact header key names the server reads on incoming requests.
export const HEADER_CONTEXT      = '_context';      // Session token, sent with every request
export const HEADER_AUTH_TOKEN   = '_authToken';    // HMAC-signed token, sent on post-login requests
export const HEADER_CONTENT_TYPE = 'Content-Type';

// Multipart form boundary string for file upload requests.
export const MULTIPART_BOUNDARY = '----WebKitFormBoundary7MA4YWxkTrZu0gW';

// Controls whether API calls hit the real server or load from local JSON files.
// 'remote' is always used in production.
// 'local' is used during development or when the server is unavailable.
export const DATA_MODE = {
  remote: 'remote',
  local: 'local',
} as const;

export type DataMode = (typeof DATA_MODE)[keyof typeof DATA_MODE];