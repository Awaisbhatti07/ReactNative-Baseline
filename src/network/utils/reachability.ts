/**
 * reachability.ts
 * Tracks real internet connectivity, not just whether a network interface is up.
 *
 * Problem: Android reports isConnected = true the moment WiFi or cellular is
 * available — before verifying actual WAN access. This causes false positives
 * that would let requests fire with no real connection.
 *
 * Fix: useNativeReachability: false forces NetInfo to ping a URL rather than
 * trusting the Android signal. We use Google's generate_204 endpoint (HTTP 204,
 * empty body) — the same URL Android OS uses for captive portal detection.
 *
 * NetInfo.configure() runs as a module-level side effect on first import
 * (during NetworkProvider mount) so it is always ready before any API call.
 */

import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

NetInfo.configure({
  useNativeReachability:   false,
  reachabilityUrl:         'https://clients3.google.com/generate_204',
  reachabilityTest:        async (response) => response.status === 204,
  reachabilityShortTimeout: 5 * 1000,  // re-ping every 5 s while offline (fast recovery)
  reachabilityLongTimeout:  60 * 1000, // re-ping every 60 s while online (background check)
  reachabilityRequestTimeout: 10 * 1000, // treat ping as failed after 10 s
});

class InternetReachability {
  private static instance: InternetReachability;
  private isConnectedFlag: boolean = true;
  private isInternetReachableFlag: boolean | null = null;
  private unsubscribeListener: (() => void) | null = null;

  private constructor() {}

  static getInstance(): InternetReachability {
    if (!InternetReachability.instance) {
      InternetReachability.instance = new InternetReachability();
    }
    return InternetReachability.instance;
  }

  /** Call once in NetworkProvider on mount. */
  startListening(): void {
    this.unsubscribeListener = NetInfo.addEventListener((state: NetInfoState) => {
      this.isConnectedFlag        = state.isConnected         ?? false;
      this.isInternetReachableFlag = state.isInternetReachable ?? null;
    });
  }

  /** Call when NetworkProvider unmounts. */
  stopListening(): void {
    this.unsubscribeListener?.();
    this.unsubscribeListener = null;
  }

  /**
   * Called by the Axios request interceptor before every API call.
   * Fetches a fresh state rather than relying solely on the cached listener value.
   *
   *   isConnected = false          → no network interface at all → return false
   *   isInternetReachable = false  → network up but no WAN access → return false
   *   isInternetReachable = null   → first ping still in progress → allow through
   *                                  (axiosInstance Layer 2 handles failures)
   */
  async isInternetAvailable(): Promise<boolean> {
    try {
      const state = await NetInfo.fetch();
      this.isConnectedFlag         = state.isConnected         ?? false;
      this.isInternetReachableFlag = state.isInternetReachable ?? null;

      if (!this.isConnectedFlag)                   return false;
      if (this.isInternetReachableFlag === false)   return false;
      return true;
    } catch {
      return true; // NetInfo itself failed — don't block the request
    }
  }

  get isConnected(): boolean {
    return this.isConnectedFlag;
  }
}

export const internetReachability = InternetReachability.getInstance();

