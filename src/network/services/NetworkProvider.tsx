/**
 * NetworkProvider.tsx
 * Root setup component for the network layer. Wrap the app with this once in App.tsx.
 *
 * On mount:
 *   1. Initialises SSL public key pinning before any API call is made.
 *   2. Hydrates the session from MMKV / Keychain so returning users stay logged in.
 *   3. Starts the internet reachability listener.
 *   4. Wraps children with QueryClientProvider for the React Query cache.
 *
 * EVENT_LOGOUT and EVENT_SESSION_EXPIRED are not handled here because
 * CustomAlertPopup requires useTheme(), and NetworkProvider renders outside
 * ThemeProvider. Those events are handled by NetworkEventHandler, which lives
 * inside ThemeProvider in App.tsx.
 *
 * Usage:
 *   <NetworkProvider pinnedHostname="api.yourserver.com" onSessionReady={...}>
 *     <ThemeProvider>...</ThemeProvider>
 *   </NetworkProvider>
 */

import React, { useEffect, useRef } from 'react';
import { QueryClientProvider }      from '@tanstack/react-query';
import { initializeSslPinning }     from 'react-native-ssl-public-key-pinning';
import { queryClient }              from '@/network/services/queryClient';
import { useSessionStore }          from '@/network/store/sessionStore';
import { internetReachability }     from '@/network/utils/reachability';
import { networkEvents }            from '@/network/utils/networkEvents';
import { EVENT_NO_INTERNET }        from '@/constants/events';
import AppConfig                    from '@/network/config/env.config';

interface NetworkProviderProps {
  children: React.ReactNode;
  /**
   * Bare hostname for SSL pinning — no scheme or trailing slash.
   * e.g. 'api.yourserver.com'  ✅    'https://api.yourserver.com/'  ❌
   * Only used when AppConfig.sslPinningEnabled is true.
   */
  pinnedHostname?: string;
  /** Called once after session hydration. Use to navigate to App or Login. */
  onSessionReady?: (isLoggedIn: boolean) => void;
  /** Called when a request is blocked due to no internet. Show a toast or banner here. */
  onNoInternet?: (message: string) => void;
}

export function NetworkProvider({
  children,
  pinnedHostname,
  onSessionReady,
  onNoInternet,
}: NetworkProviderProps) {
  const hydrate  = useSessionStore((s) => s.hydrate);
  const didMount = useRef(false); // prevents double-run in React Strict Mode

  useEffect(() => {
    if (didMount.current) return;
    didMount.current = true;

    async function setup() {
      // SSL pinning must be initialised before any API call.
      // react-native-ssl-public-key-pinning patches the native HTTP layer globally —
      // no per-request configuration is needed after this point.
      if (AppConfig.sslPinningEnabled && pinnedHostname && AppConfig.sslPinningCerts.length > 0) {
        try {
          await initializeSslPinning({
            [pinnedHostname]: {
              includeSubdomains: true,
              publicKeyHashes:   AppConfig.sslPinningCerts,
            },
          });
          if (__DEV__) console.log('[NetworkProvider] SSL pinning ready for:', pinnedHostname);
        } catch (e) {
          console.warn('[NetworkProvider] SSL pinning init failed:', e);
        }
      }

      // Restore previous session from MMKV (context, authToken) and Keychain (baseURL).
      await hydrate();
      onSessionReady?.(useSessionStore.getState().isLoggedIn);
    }

    setup();
    internetReachability.startListening();

    const handleNoInternet = ({ message }: { message: string }) => onNoInternet?.(message);
    networkEvents.on(EVENT_NO_INTERNET, handleNoInternet);

    return () => {
      internetReachability.stopListening();
      networkEvents.off(EVENT_NO_INTERNET, handleNoInternet);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

/**
 * Returns a callback that triggers the logout confirmation flow.
 * Use this on logout buttons in Settings or Profile — no logout logic needed in the screen.
 * Fires EVENT_LOGOUT on the network bus → NetworkEventHandler shows the confirmation popup.
 *
 * Usage:
 *   const confirmLogout = useLogoutConfirm();
 *   <CustomButton title="Log Out" onPress={confirmLogout} />
 */
export function useLogoutConfirm(): () => void {
  return () => networkEvents.notifyLogout('Manual logout requested');
}

