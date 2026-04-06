/*
 * useToast
 *
 * Lightweight hook that manages the state driving the Toast component.
 * Keeps all toast logic out of the screen component — the screen only
 * calls showToast() and spreads toastProps onto <Toast />.
 *
 * Setup:
 *
 * const { toastProps, showToast } = useToast();
 *
 * // Trigger a toast from a button press, API response, or any event
 * showToast({ label: 'Saved!', backgroundColor: colors.success });
 *
 * // Place <Toast /> once at the bottom of the screen's return block.
 * // It must always be mounted — never conditionally render it.
 * <Toast {...toastProps} />
 *
 * Notes:
 *   - toastProps.onHide is wired to hideToast internally, so the Toast component
 *     automatically resets visible to false after its exit animation completes.
 *   - hideToast is also exported if you need to dismiss a toast programmatically
 *     before its duration expires (e.g. on screen unmount or a navigation event).
 */

import { useState, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

// Internal state shape — extends ShowToastOptions with the visible flag
interface ToastState {
  visible: boolean;
  label: string;
  backgroundColor?: string;
  textColor?: string;
  duration?: number;
  position?: 'top' | 'bottom';
}

// What the caller passes to showToast() — id is not needed, visible is managed internally
interface ShowToastOptions {
  label: string;
  backgroundColor?: string; // defaults to dark semi-transparent pill inside Toast
  textColor?: string;        // defaults to textOnPrimary from theme inside Toast
  duration?: number;         // how long the toast stays visible in ms — defaults to 2500
  position?: 'top' | 'bottom'; // defaults to 'top'
}

// ─────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────

export function useToast() {
  // Single state object so all toast properties update atomically in one render —
  // avoids a flash between individual setState calls for label, color, etc.
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    label:   '',
  });

  // Creates a new toast by merging the caller's options into state and setting visible: true.
  // Memoized so it doesn't cause re-renders in components that receive it as a prop.
  const showToast = useCallback((options: ShowToastOptions) => {
    setToast({
      visible:         true,
      label:           options.label,
      backgroundColor: options.backgroundColor,
      textColor:       options.textColor,
      duration:        options.duration,
      position:        options.position,
    });
  }, []);

  // Sets visible to false while preserving the rest of the state so the exit animation
  // still has the correct label and colors during the fade-out. Called automatically
  // by Toast via onHide after the animation completes.
  const hideToast = useCallback(() => {
    setToast(prev => ({ ...prev, visible: false }));
  }, []);

  return {
    // Spread directly onto <Toast {...toastProps} /> — includes onHide wired to hideToast
    toastProps: {
      ...toast,
      onHide: hideToast,
    },
    showToast,
    // Exported in case you need to dismiss the toast early (e.g. on navigation or unmount)
    hideToast,
  };
}