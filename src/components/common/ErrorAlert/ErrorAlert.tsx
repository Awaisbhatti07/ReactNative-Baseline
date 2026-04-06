/**
 * ErrorAlert.tsx
 * Combines useErrorPopup() + CustomAlertPopup into a single drop-in component.
 *
 * Eliminates the duplicated render of CustomAlertPopup with error type,
 * heading, and dismiss wiring found in LoginScreen, HomeScreen, and
 * ContractDetailScreen.
 *
 * Usage:
 *   const errorAlert = useErrorAlert();
 *
 *   // Show when a mutation fails:
 *   onError: (err) => errorAlert.show(err.message),
 *
 *   // Render once at the bottom of your screen:
 *   <ErrorAlert {...errorAlert} />
 *
 *   // Or with extra actions:
 *   <ErrorAlert
 *     {...errorAlert}
 *     heading="Failed to Load"
 *     primaryLabel="Retry"
 *     onPrimary={() => { errorAlert.dismiss(); retry(); }}
 *     secondaryLabel="Go Back"
 *     onSecondary={goBack}
 *   />
 */

import React from 'react';
import { useState, useCallback } from 'react';
import CustomAlertPopup from '@/components/common/CustomAlertPopup/CustomAlertPopup';

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface ErrorAlertState {
  message:   string;
  isVisible: boolean;
  show:      (message: string) => void;
  dismiss:   () => void;
}

export function useErrorAlert(): ErrorAlertState {
  const [message, setMessage] = useState('');

  const show = useCallback((msg: string) => setMessage(msg), []);
  const dismiss = useCallback(() => setMessage(''), []);

  return { message, isVisible: message.length > 0, show, dismiss };
}

// ─── Component ────────────────────────────────────────────────────────────────

interface ErrorAlertProps extends ErrorAlertState {
  heading?:        string;
  primaryLabel?:   string;
  onPrimary?:      () => void;
  secondaryLabel?: string;
  onSecondary?:    () => void;
}

export function ErrorAlert({
  message,
  isVisible,
  dismiss,
  heading = 'Error',
  primaryLabel = 'OK',
  onPrimary,
  secondaryLabel,
  onSecondary,
}: ErrorAlertProps) {
  const handlePrimary = onPrimary ?? dismiss;
  const handleClose   = onSecondary ?? dismiss;

  return (
    <CustomAlertPopup
      visible={isVisible}
      type="error"
      heading={heading}
      description={message}
      primaryButton={{ label: primaryLabel, onPress: handlePrimary }}
      secondaryButton={secondaryLabel ? { label: secondaryLabel, onPress: onSecondary! } : undefined}
      onClose={handleClose}
    />
  );
}
