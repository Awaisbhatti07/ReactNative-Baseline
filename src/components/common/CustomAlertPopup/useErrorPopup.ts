/**
 * useErrorPopup.ts
 * Reusable hook for the error popup pattern repeated in
 * LoginScreen, HomeScreen, and ContractDetailScreen.
 *
 * Eliminates the duplicated [errorPopup, setErrorPopup] + dismiss + render.
 *
 * Usage:
 *   const { showError, errorMessage, dismissError, isVisible } = useErrorPopup();
 *
 *   // In mutation options:
 *   onError: (err) => showError(err.message),
 *
 *   // In JSX — use with CustomAlertPopup:
 *   <CustomAlertPopup
 *     visible={isVisible}
 *     type="error"
 *     heading="Error"
 *     description={errorMessage}
 *     primaryButton={{ label: 'OK', onPress: dismissError }}
 *     onClose={dismissError}
 *   />
 */

import { useState, useCallback } from 'react';

interface UseErrorPopupReturn {
  /** Display the popup with a message. */
  showError:    (message: string) => void;
  /** Dismiss the popup and clear the message. */
  dismissError: () => void;
  /** The current error message (empty string when hidden). */
  errorMessage: string;
  /** True when the popup should be visible. */
  isVisible:    boolean;
}

export function useErrorPopup(): UseErrorPopupReturn {
  const [errorMessage, setErrorMessage] = useState('');

  const showError = useCallback((message: string) => {
    setErrorMessage(message);
  }, []);

  const dismissError = useCallback(() => {
    setErrorMessage('');
  }, []);

  return {
    showError,
    dismissError,
    errorMessage,
    isVisible: errorMessage.length > 0,
  };
}
