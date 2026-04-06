/**
 * errorCodes.ts
 *
 * Single source of truth for all error and status codes in the network layer.
 *
 * Structure:
 *   StatusCode      — standard HTTP codes + custom app-level codes (600, 1001)
 *   SessionErrorCode — server-defined code that means "session expired" (400)
 *   NetworkError    — the typed error object every catch block receives
 *   buildNetworkError() — maps a status code to a typed NetworkError
 *   buildSSLError()     — creates an error specifically for SSL pinning failures
 *   buildSessionExpiredError() — creates an error for code 400
 *
 * How errors flow to your screen:
 *   Server responds → axiosInstance interceptor detects the code
 *   → calls the matching builder here → rejects with a NetworkError
 *   → your hook's onError receives it → you show error.message in the UI
 */

// Standard HTTP status codes plus two custom codes this app uses.
// 600 = no internet (fired before the request even leaves the device)
// 1001 = request timed out
export const StatusCode = {
  success:            200,
  stringErrorCode:    201,  // Server success with a string payload instead of an object
  generalException:   400,
  unauthorized:       401,
  notFound:           404,
  internalError:      500,
  badGateway:         502,
  serviceUnavailable: 503,
  gatewayTimeout:     504,
  noInternet:         600,  // Custom: device had no connectivity before sending
  requestTimeout:     1001, // Custom: Axios timeout reached
} as const;

export type StatusCodeType = (typeof StatusCode)[keyof typeof StatusCode];

// The server sends this code inside the response body when your session ends.
// It arrives as envelope.statusCode = 400, not as an HTTP status code.
// When detected, the interceptor clears the session and broadcasts EVENT_LOGOUT.
export const SessionErrorCode = {
  sessionExpired: 400,
} as const;

export type SessionErrorCodeType = (typeof SessionErrorCode)[keyof typeof SessionErrorCode];

// Every error thrown by this network layer is one of these string types.
// Use this in your catch blocks to show the right message or navigate accordingly.
export type NetworkErrorType =
  | 'NO_INTERNET'
  | 'SSL_PINNING_FAILURE'
  | 'SSL_CERT_ERROR'       // Android OS rejected the server certificate chain
  | 'DNS_ERROR'            // Hostname could not be resolved
  | 'CONNECTION_REFUSED'   // Server actively refused the connection
  | 'SESSION_EXPIRED'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'SERVER_ERROR'
  | 'BAD_GATEWAY'
  | 'SERVICE_UNAVAILABLE'
  | 'GATEWAY_TIMEOUT'
  | 'TIMEOUT'
  | 'GENERAL_EXCEPTION'
  | 'UNKNOWN';

// The structured error object your screens receive in onError callbacks.
// Always check error.type to handle specific cases, use error.message for display.
export interface NetworkError {
  type: NetworkErrorType;
  message: string;         // Human-readable — safe to show directly in the UI
  statusCode?: number;
  originalError?: unknown; // The raw Axios error, available if you need low-level details
}

/**
 * Maps a numeric status code to a typed NetworkError.
 * Called by the response interceptor for every failed response.
 */
export function buildNetworkError(
  statusCode: number | undefined,
  message?: string,
  originalError?: unknown,
): NetworkError {
  switch (statusCode) {
    case StatusCode.unauthorized:
      return { type: 'UNAUTHORIZED', message: message ?? 'Unauthorized. Please login again.', statusCode, originalError };
    case StatusCode.notFound:
      return { type: 'NOT_FOUND', message: message ?? 'The requested resource was not found.', statusCode, originalError };
    case StatusCode.internalError:
      return { type: 'SERVER_ERROR', message: message ?? 'Internal server error. Please try again later.', statusCode, originalError };
    case StatusCode.badGateway:
      return { type: 'BAD_GATEWAY', message: message ?? 'Bad gateway. Please try again later.', statusCode, originalError };
    case StatusCode.serviceUnavailable:
      return { type: 'SERVICE_UNAVAILABLE', message: message ?? 'Service is temporarily unavailable.', statusCode, originalError };
    case StatusCode.gatewayTimeout:
      return { type: 'GATEWAY_TIMEOUT', message: message ?? 'Gateway timeout. Please try again.', statusCode, originalError };
    case StatusCode.generalException:
      return { type: 'GENERAL_EXCEPTION', message: message ?? 'A general error occurred.', statusCode, originalError };
    case StatusCode.noInternet:
      return { type: 'NO_INTERNET', message: message ?? 'No internet connection.', statusCode, originalError };
    case StatusCode.requestTimeout:
      return { type: 'TIMEOUT', message: message ?? 'Request timed out. Please try again.', statusCode, originalError };
    case SessionErrorCode.sessionExpired:
      return { type: 'SESSION_EXPIRED', message: message ?? 'Session expired, please login again.', statusCode, originalError };
    default:
      return { type: 'UNKNOWN', message: message ?? 'An unexpected error occurred.', statusCode, originalError };
  }
}

/**
 * Creates a NetworkError for SSL certificate verification failures.
 * type = 'SSL_PINNING_FAILURE' when the app's pinned cert didn't match.
 * type = 'SSL_CERT_ERROR' when Android OS rejected the server's cert chain
 *        (e.g. missing intermediate, expired cert, hostname mismatch).
 */
export function buildSSLError(originalError?: unknown, isCertChainError = false): NetworkError {
  return {
    type: isCertChainError ? 'SSL_CERT_ERROR' : 'SSL_PINNING_FAILURE',
    message: isCertChainError
      ? 'Secure connection failed. The server certificate could not be verified. Please contact support.'
      : "Connection failed: The server\u2019s security certificate could not be verified.",
    originalError,
  };
}

/** Creates a NetworkError for the no-internet case. */
export function buildNoInternetError(): NetworkError {
  return {
    type: 'NO_INTERNET',
    message: 'No internet connection.',
    statusCode: StatusCode.noInternet,
  };
}

/** Creates a NetworkError for server-side session expiry (code 400). */
export function buildSessionExpiredError(message?: string): NetworkError {
  return {
    type: 'SESSION_EXPIRED',
    message: message ?? 'Session expired, please login again.',
    statusCode: SessionErrorCode.sessionExpired,
  };
}

export function isGloballyHandledError(error: NetworkError): boolean {
  return (
    error.type === 'SESSION_EXPIRED' ||
    error.type === 'UNAUTHORIZED'    ||
    error.type === 'NO_INTERNET'
  );
}