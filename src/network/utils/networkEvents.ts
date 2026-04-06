/**
 * networkEvents.ts
 * App-wide event bus for network-layer notifications.
 *
 * Axios interceptors fire events here instead of touching UI directly.
 * UI components (NetworkEventHandler) and services subscribe and react.
 *
 * Events:
 *   EVENT_NO_INTERNET     — device had no connectivity before or during a request
 *   EVENT_SESSION_EXPIRED — server returned statusCode 400 inside an HTTP 200 envelope
 *   EVENT_LOGOUT          — HTTP 401 received or manual logout triggered
 *
 * Usage:
 *   networkEvents.on(EVENT_LOGOUT, ({ message }) => NavigationService.resetToAuth());
 *   // Always clean up in the component's teardown:
 *   return () => networkEvents.off(EVENT_LOGOUT, handler);
 */

import { EventEmitter } from 'eventemitter3';
import { EVENT_NO_INTERNET, EVENT_LOGOUT, EVENT_SESSION_EXPIRED } from '@/constants/events';

export interface NoInternetPayload     { message: string; }
export interface LogoutPayload         { message: string; }
export interface SessionExpiredPayload { message: string; }

type NetworkEventMap = {
  [EVENT_NO_INTERNET]:     [NoInternetPayload];
  [EVENT_LOGOUT]:          [LogoutPayload];
  [EVENT_SESSION_EXPIRED]: [SessionExpiredPayload];
};

class NetworkEventBus extends EventEmitter<NetworkEventMap> {

  /** Fired by the request interceptor (before send) and response interceptor (DNS failure). */
  notifyNoInternet(message: string = 'No Internet Connection'): void {
    this.emit(EVENT_NO_INTERNET, { message });
  }

  /** Fired on HTTP 401 or when the user initiates a logout. */
  notifyLogout(message: string = 'Session expired, please login again'): void {
    this.emit(EVENT_LOGOUT, { message });
  }

  /** Fired alongside notifyLogout() when the server returns statusCode 400 in a 200 response. */
  notifySessionExpired(message: string = 'Session expired, please login again'): void {
    this.emit(EVENT_SESSION_EXPIRED, { message });
  }
}

/** Singleton — all parts of the app share the same bus instance. */
export const networkEvents = new NetworkEventBus();

