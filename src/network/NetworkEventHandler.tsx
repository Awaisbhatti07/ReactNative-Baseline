/**
 * NetworkEventHandler.tsx
 * Subscribes to network events and renders the appropriate UI feedback.
 * Mount this once inside <ThemeProvider> in App.tsx.
 *
 * Axios interceptors detect problems (no internet, session expiry, 401) but
 * cannot touch the UI — they fire events on the networkEvents bus instead.
 * This component lives in the UI tree, subscribes to those events, and responds
 * with a toast (non-blocking) or an alert popup (blocking).
 *
 * Must be inside <ThemeProvider> because CustomAlertPopup calls useTheme().
 * NetworkProvider renders outside ThemeProvider, so popup rendering lives here.
 *
 * Events handled:
 *   EVENT_NO_INTERNET     → warning toast (auto-dismisses, non-blocking)
 *   EVENT_SESSION_EXPIRED → error popup, user must tap OK to proceed to Login
 *   EVENT_LOGOUT          → same error popup, guarded against stacking
 *
 * Usage:
 *   <NetworkEventHandler onNavigateToLogin={() => NavigationService.resetToAuth()} />
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTheme }        from '@/theme/ThemeContext';
import { useSessionStore } from '@/network/store/sessionStore';
import { networkEvents }   from '@/network/utils/networkEvents';
import { EVENT_LOGOUT, EVENT_SESSION_EXPIRED, EVENT_NO_INTERNET } from '@/constants/events';
import CustomAlertPopup    from '@/components/common/CustomAlertPopup/CustomAlertPopup';
import Toast               from '@/components/common/Toast/Toast';
import { useToast }        from '@/components/common/Toast/useToast';

interface AlertPopupState {
  heading:     string;
  description: string;
  onConfirm:   () => void;
}

interface NetworkEventHandlerProps {
  /** Called after the user dismisses a session/logout popup — navigate to Login here. */
  onNavigateToLogin: () => void;
}

export function NetworkEventHandler({ onNavigateToLogin }: NetworkEventHandlerProps) {
  const { colors } = useTheme();
  const logout     = useSessionStore((s) => s.logout);
  const { toastProps, showToast } = useToast();

  const [alertPopup, setAlertPopup] = useState<AlertPopupState | null>(null);
  const dismissPopup = useCallback(() => setAlertPopup(null), []);

  useEffect(() => {

    // Non-blocking warning toast — fires when the device is offline.
    const handleNoInternet = ({ message }: { message: string }) => {
      showToast({
        label:           message || 'No internet connection.',
        backgroundColor: colors.warning,
        position:        'bottom',
        duration:        3500,
      });
    };

    // Blocking popup — server returned statusCode 400 inside an HTTP 200 envelope.
    // The session is already cleared by axiosInstance at this point.
    const handleSessionExpired = (_payload: { message: string }) => {
      setAlertPopup({
        heading:     'Session Expired',
        description: 'Your session has expired. Please log in again to continue.',
        onConfirm:   () => { dismissPopup(); onNavigateToLogin(); },
      });
    };

    // Blocking popup — HTTP 401 or manual logout.
    // Guarded: if a popup is already visible (e.g. session-expired), keep it — don't stack.
    // onConfirm calls logout() which flips isLoggedIn in Zustand. RootNavigator
    // detects the change and switches to Auth automatically — no imperative reset needed.
    const handleLogout = (_payload: { message: string }) => {
      setAlertPopup((current) => {
        if (current !== null) return current;
        return {
          heading:     'Signed Out',
          description: 'You have been signed out. Please log in again to continue.',
          onConfirm:   () => { dismissPopup(); logout(); },
        };
      });
    };

    networkEvents.on(EVENT_NO_INTERNET,     handleNoInternet);
    networkEvents.on(EVENT_SESSION_EXPIRED, handleSessionExpired);
    networkEvents.on(EVENT_LOGOUT,          handleLogout);

    return () => {
      networkEvents.off(EVENT_NO_INTERNET,     handleNoInternet);
      networkEvents.off(EVENT_SESSION_EXPIRED, handleSessionExpired);
      networkEvents.off(EVENT_LOGOUT,          handleLogout);
    };
  }, [colors.warning, dismissPopup, logout, onNavigateToLogin, showToast]);

  return (
    <>
      {/* No-internet toast — floats above all screens and auto-dismisses. */}
      <Toast {...toastProps} />

      {/* Session/logout popup — blocks interaction until the user taps OK. */}
      <CustomAlertPopup
        visible={alertPopup !== null}
        type="error"
        heading={alertPopup?.heading ?? ''}
        description={alertPopup?.description ?? ''}
        primaryButton={{ label: 'OK', onPress: alertPopup?.onConfirm ?? dismissPopup }}
      />
    </>
  );
}
