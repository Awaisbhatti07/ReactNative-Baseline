/**
 * network.types.ts
 * All TypeScript types for the network layer. Import from here directly.
 *
 * Types you'll use in feature code:
 *   ApiResponse<T>          — what you get back after every successful API call
 *   RequestOptions          — optional settings for get() / post() calls
 *   MultipartRequestOptions — RequestOptions + fields + files for uploads
 *   FileAttachment          — a single file in a multipart upload
 *
 * Types handled internally (you won't use these directly):
 *   ApiEnvelope<T>  — raw server response before unwrapping by axiosInstance
 *   SessionState    — Zustand session store shape
 *   SessionActions  — Zustand session store methods
 */

// ─── Request options ──────────────────────────────────────────────────────────

/** 'standard' = 60s (default) | 'limited' = 15s for quick calls */
export type TimeoutPolicy = 'standard' | 'limited';

/** A single URL query param. e.g. { name: 'page', value: '2' } → ?page=2 */
export interface QueryParam {
  name:  string;
  value: string;
}

/** Optional settings accepted by every public API method. All fields are optional. */
export interface RequestOptions {
  timeoutPolicy?:    TimeoutPolicy;
  queryParams?:      QueryParam[];
  /** When true, request uses signalRBaseURL instead of the standard baseURL */
  useSignalRBaseURL?: boolean;
  /** AbortController signal for manual request cancellation */
  signal?:           AbortSignal;
}

// ─── File uploads ─────────────────────────────────────────────────────────────

/** A single file attachment for multipart uploads. */
export interface FileAttachment {
  /** Form field name the server expects, e.g. 'photo', 'document' */
  fieldName: string;
  /** Device file path from an image/document picker */
  uri:       string;
  /** Filename as it appears on the server, e.g. 'avatar.jpg' */
  fileName:  string;
  /** MIME type, e.g. 'image/jpeg', 'application/pdf' */
  mimeType:  string;
  /** Provide instead of uri if you already have the file as a base64 string */
  base64?:   string;
}

/** Options for multipart POST requests. Extends RequestOptions so timeout/abort still apply. */
export interface MultipartRequestOptions extends RequestOptions {
  /** Text/number fields — appended before files in the form body */
  fields: Record<string, string | number | boolean>;
  /** Files to attach. Pass an empty array for fields-only multipart requests. */
  files:  FileAttachment[];
}

// ─── Server response shapes ───────────────────────────────────────────────────

/**
 * Raw server envelope — every response is wrapped in this shape.
 * You never handle this in feature code; axiosInstance unwraps it into ApiResponse<T>.
 *
 * Example server response:
 *   { statusCode: 200, message: "Success", errorMsg: "Success", localizedKey: "ALM-10060", data: {...} }
 */
export interface ApiEnvelope<T = unknown> {
  statusCode:   number;
  errorMsg:     string;
  message:      string;
  localizedKey: string;
  data:         T;
}

/**
 * What you receive after every successful API call. The envelope is already unwrapped.
 *
 *   response.data         → your typed payload (T)
 *   response.message      → server message — good for success toast text
 *   response.localizedKey → i18n key for translated messages
 *   response.httpStatus   → raw HTTP status code (200, 201, etc.)
 */
export interface ApiResponse<T = unknown> {
  data:         T;
  message:      string;
  localizedKey: string;
  statusCode:   number;
  httpStatus:   number;
  headers:      Record<string, string>;
}

/** Internal type used between axiosInstance and apiClient. Don't use in feature code. */
export interface NetworkResponse<T = unknown> {
  data:    T;
  status:  number;
  headers: Record<string, string>;
}

// ─── Session store ────────────────────────────────────────────────────────────

/** State held in the Zustand session store. */
export interface SessionState {
  /** Session token — starts as INITIAL_CONTEXT, updated after each successful response. */
  context:    string | null;
  /** Auth token received after login — persisted in MMKV. */
  authToken:  string | null;
  /** Server base URL — persisted in Keychain, can differ per region or environment. */
  baseURL:    string | null;
  isLoggedIn: boolean;
}

/** Methods on the Zustand session store. */
export interface SessionActions {
  setContext:   (context: string)  => void;
  setAuthToken: (authToken: string) => void;
  setBaseURL:   (url: string)      => void;
  setLoggedIn:  (loggedIn: boolean) => void;
  logout:       ()                 => void;
  hydrate:      ()                 => Promise<void>;
}

// ─── Misc ─────────────────────────────────────────────────────────────────────

export type EventStatus = 'SUCCESS' | 'FAILURE';

export interface APICallEvent {
  url:          string;
  requestBody:  string;
  responseBody: string;
  error:        string;
  status:       EventStatus;
}

export type DataMode = 'remote' | 'local';

export interface StoreManagerOptions {
  localFileName?:  string;
  requestOptions?: RequestOptions;
}
