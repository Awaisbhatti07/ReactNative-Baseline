import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '@/theme/ThemeContext';
import { useSessionStore } from '@/network/store/sessionStore';
import { networkEvents } from '@/network/utils/networkEvents';
import { EVENT_LOGOUT, EVENT_SESSION_EXPIRED, EVENT_NO_INTERNET } from '@/constants/events';
import CustomAlertPopup from '@/components/common/CustomAlertPopup/CustomAlertPopup';
import Toast from '@/components/common/Toast/Toast';
import { useToast } from '@/components/common/Toast/useToast';

interface AlertPopupState {
  heading: string;
  description: string;
  onConfirm: () => void;
}

interface NetworkEventHandlerProps {
  onNavigateToLogin?: () => void;
}

export function NetworkEventHandler({ onNavigateToLogin }: NetworkEventHandlerProps) {
  const { colors } = useTheme();
  const logout = useSessionStore((s) => s.logout);
  const { toastProps, showToast } = useToast();

  const [alertPopup, setAlertPopup] = useState<AlertPopupState | null>(null);
  const dismissPopup = useCallback(() => setAlertPopup(null), []);

  useEffect(() => {
    const handleNoInternet = ({ message }: { message: string }) => {
      showToast({
        label: message || 'No internet connection.',
        backgroundColor: colors.warning,
        position: 'bottom',
        duration: 3500,
      });
    };

    const handleSessionExpired = (_payload: { message: string }) => {
      setAlertPopup({
        heading: 'Session Expired',
        description: 'Your session has expired. Please log in again.',
        onConfirm: () => { dismissPopup(); logout(); onNavigateToLogin?.(); },
      });
    };

    const handleLogout = (_payload: { message: string }) => {
      setAlertPopup((current) => {
        if (current !== null) return current;
        return {
          heading: 'Signed Out',
          description: 'You have been signed out. Please log in again.',
          onConfirm: () => { dismissPopup(); logout(); },
        };
      });
    };

    networkEvents.on(EVENT_NO_INTERNET, handleNoInternet);
    networkEvents.on(EVENT_SESSION_EXPIRED, handleSessionExpired);
    networkEvents.on(EVENT_LOGOUT, handleLogout);

    return () => {
      networkEvents.off(EVENT_NO_INTERNET, handleNoInternet);
      networkEvents.off(EVENT_SESSION_EXPIRED, handleSessionExpired);
      networkEvents.off(EVENT_LOGOUT, handleLogout);
    };
  }, [colors.warning, dismissPopup, logout, onNavigateToLogin, showToast]);

  return (
    <>
      <Toast {...toastProps} />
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
