/**
 * axiosInstance.ts
 * Core HTTP engine — all API calls flow through here.
 * Use StoreManager or apiClient in feature code; never import this file directly.
 *
 * Request interceptor (runs before every outgoing call):
 *   1. Block immediately if the device is offline.
 *   2. Inject the _context session token from the Zustand store.
 *   3. Apply the correct timeout (standard 60 s or limited 15 s).
 *
 * Response interceptor — success path:
 *   1. Refresh _context and _authToken from response headers (sliding session).
 *   2. Detect session expiry: statusCode 400 inside HTTP 200 → clear session + notify.
 *   3. Reject business errors (non-success statusCode inside the envelope).
 *   4. Unwrap the server envelope → consistent ApiResponse<T> for all callers.
 *
 * Response interceptor — error path:
 *   Handles SSL pinning failure, request timeout, Android OS-level SSL errors,
 *   DNS failure, connection refused, and HTTP 4xx / 5xx (session cleared on 401).
 *
 * SSL pinning is initialised globally by NetworkProvider before any request is
 * made — no per-request configuration is needed here.
 */

import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from 'axios';
import AppConfig                from '@/network/config/env.config';
import { useSessionStore }      from '@/network/store/sessionStore';
import { networkEvents }        from '@/network/utils/networkEvents';
import { internetReachability } from '@/network/utils/reachability';
import { HEADER_CONTEXT, HEADER_AUTH_TOKEN } from '@/constants/constants';
import {
  SessionErrorCode,
  StatusCode,
  buildSSLError,
  buildNetworkError,
  buildSessionExpiredError,
} from '@/constants/errorCodes';
import type { ApiEnvelope, ApiResponse } from '@/network/types/network.types';

/** Stamped onto every request by apiClient so the interceptor can apply the correct timeout. */
export interface RequestMetadata {
  timeoutPolicy: 'standard' | 'limited';
  endpointPath:  string;
}

function createAxiosInstance(): AxiosInstance {
  const instance = axios.create({
    timeout: AppConfig.requestTimeout,
    headers: { 'Content-Type': 'application/json' },
  });

  // ─── Request interceptor ───────────────────────────────────────────────────

  instance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {

      // Block if offline — no point waiting for a timeout to fire.
      const isOnline = await internetReachability.isInternetAvailable();
      if (!isOnline) {
        networkEvents.notifyNoInternet();
        return Promise.reject(buildNetworkError(600, 'No internet connection.'));
      }

      const store = useSessionStore.getState();
      const meta  = (config as AxiosRequestConfig & { metadata?: RequestMetadata }).metadata;

      // Inject _context — starts as INITIAL_CONTEXT, updated after each successful response.
      if (store.context) config.headers.set(HEADER_CONTEXT, store.context);

      // Override the instance-level timeout with the per-request policy from apiClient.
      config.timeout = meta?.timeoutPolicy === 'limited'
        ? AppConfig.limitedRequestTimeout
        : AppConfig.requestTimeout;

      if (__DEV__ && AppConfig.enableRequestLogging) {
        console.log('\n── REQUEST ──', config.method?.toUpperCase(), config.url);
        console.log('Body:', config.data);
      }

      return config;
    },
    (error: AxiosError) => Promise.reject(error),
  );

  // ─── Response interceptor ──────────────────────────────────────────────────

  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      const store           = useSessionStore.getState();
      const responseHeaders = response.headers as Record<string, string>;

      // Refresh _context if the server returned an updated token (sliding session).
      const newContext = responseHeaders[HEADER_CONTEXT] ?? responseHeaders['_context'];
      if (newContext) store.setContext(newContext);

      // Refresh _authToken — sent by the server on login and token refresh.
      // Check multiple casings because HTTP headers are case-insensitive.
      const newAuthToken =
        responseHeaders[HEADER_AUTH_TOKEN] ??
        responseHeaders['_authtoken']      ??
        responseHeaders['_authToken'];
      if (newAuthToken) store.setAuthToken(newAuthToken);

      // Non-envelope responses (SignalR, plain text) have no 'statusCode' field — pass through.
      const raw        = response.data as Record<string, unknown>;
      const isEnvelope = raw !== null && typeof raw === 'object' && 'statusCode' in raw;

      if (!isEnvelope) {
        if (__DEV__ && AppConfig.enableRequestLogging) console.log('── RAW RESPONSE ──', response.data);
        return response;
      }

      const envelope = raw as unknown as ApiEnvelope<unknown>;

      // Session expiry: server returns HTTP 200 with statusCode 400 inside the envelope.
      if (envelope.statusCode === SessionErrorCode.sessionExpired) {
        const message      = envelope.message || envelope.errorMsg || 'Session expired.';
        const sessionError = buildSessionExpiredError(message);
        networkEvents.notifySessionExpired(sessionError.message);
        networkEvents.notifyLogout(sessionError.message);
        store.logout();
        return Promise.reject(sessionError);
      }

      // Business error: HTTP 200 but the server reported failure inside the envelope.
      const isSuccess =
        envelope.statusCode === StatusCode.success ||
        envelope.statusCode === StatusCode.stringErrorCode;

      if (!isSuccess) {
        if (__DEV__ && AppConfig.enableRequestLogging) {
          console.warn('── ENVELOPE ERROR ──', envelope.statusCode, envelope.message);
        }
        return Promise.reject(
          buildNetworkError(envelope.statusCode, envelope.message || envelope.errorMsg),
        );
      }

      // Unwrap envelope → ApiResponse<T> so every caller receives a consistent shape.
      const apiResponse: ApiResponse<unknown> = {
        data:         envelope.data,
        message:      envelope.message      ?? envelope.errorMsg ?? '',
        localizedKey: envelope.localizedKey ?? '',
        statusCode:   envelope.statusCode,
        httpStatus:   response.status,
        headers:      responseHeaders,
      };

      if (__DEV__ && AppConfig.enableRequestLogging) {
        console.log('── RESPONSE ──', response.config.url, '|', envelope.message);
        console.log('── RESPONSE DATA ──', response.data);
      }

      response.data = apiResponse;
      return response;
    },

    (error: AxiosError) => {

      // Pre-check rejections (e.g. no internet) arrive as plain NetworkError objects,
      // not AxiosErrors — they are already fully formed, so return immediately.
      if ((error as unknown as { type?: string }).type !== undefined) {
        return Promise.reject(error);
      }

      // On Android, the real error detail is in error.request._response (Java exception string).
      // error.message is always just "Network Error" on Android and is not useful.
      const nativeError: string =
        (error.request as { _response?: string } | undefined)?._response ?? '';

      if (__DEV__ && AppConfig.enableRequestLogging) {
        console.error('── ERROR ──', error.config?.url, error.code, error.response?.status ?? 'no response');
        if (nativeError) console.error('Native:', nativeError);
      }

      // SSL pinning failure.
      // Android: SSLPeerUnverifiedException containing "Certificate pinning failure".
      // iOS: request cancelled → ERR_CANCELED / NSURLErrorCancelled (-999).
      if (
        error.code === 'ERR_CANCELED'                           ||
        (error as AxiosError & { code?: number }).code === -999 ||
        nativeError.includes('Certificate pinning failure')
      ) {
        return Promise.reject(buildSSLError(error));
      }

      // Request timeout.
      if (error.code === 'ECONNABORTED') {
        return Promise.reject(buildNetworkError(1001, 'Request timed out. Please try again.', error));
      }

      // Android OS-level SSL failure (no error.response — occurs before any HTTP exchange).
      // Common causes: missing intermediate cert, TLS/cipher mismatch, hostname mismatch.
      if (
        nativeError.includes('CertPathValidatorException')                    ||
        nativeError.includes('SSLHandshakeException')                         ||
        nativeError.includes('SSLPeerUnverifiedException')                    ||
        nativeError.includes('Trust anchor for certification path not found') ||
        nativeError.includes('ssl') || nativeError.includes('SSL')
      ) {
        return Promise.reject(buildSSLError(error, true));
      }

      // DNS failure / internet lost mid-request (Layer 2 defence).
      // Catches cases the pre-request check missed: connection dropped mid-flight,
      // or the first reachability ping was still in progress at app start.
      if (
        nativeError.includes('UnknownHostException')   ||
        nativeError.includes('Unable to resolve host') ||
        (error.message === 'Network Error' && !error.response && !nativeError) // iOS
      ) {
        networkEvents.notifyNoInternet();
        return Promise.reject(buildNetworkError(StatusCode.noInternet, 'No internet connection.', error));
      }

      // Server unreachable or connection refused.
      if (
        nativeError.includes('ECONNREFUSED')     ||
        nativeError.includes('ConnectException') ||
        nativeError.includes('Connection refused')
      ) {
        return Promise.reject(buildNetworkError(undefined, 'Connection refused. The server may be down.', error));
      }

      // HTTP errors (401, 404, 500, etc.) — error.response is populated here.
      const statusCode = error.response?.status;
      const errorBody  = error.response?.data as Record<string, unknown> | undefined;

      // For app-level errors (400) use the server's message — it is user-facing.
      // For infrastructure errors (500, 503, etc.) use a generic message — server body is technical.
      const isAppLevelError = statusCode === StatusCode.generalException;
      const serverMessage   = isAppLevelError
        ? (errorBody?.message  as string | undefined) ??
          (errorBody?.errorMsg as string | undefined) ??
          (errorBody?.Message  as string | undefined)
        : undefined;

      const networkError = buildNetworkError(statusCode, serverMessage, error);

      // HTTP 401 — session rejected by the server; clear session and redirect to Login.
      if (statusCode === StatusCode.unauthorized) {
        const store = useSessionStore.getState();
        networkEvents.notifySessionExpired(networkError.message);
        networkEvents.notifyLogout(networkError.message);
        store.logout();
        return Promise.reject(networkError);
      }

      return Promise.reject(networkError);
    },
  );

  return instance;
}

export const axiosInstance = createAxiosInstance();

