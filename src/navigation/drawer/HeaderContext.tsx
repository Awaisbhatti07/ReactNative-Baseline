/**
 * HeaderContext.tsx
 * Per-screen header configuration system for AppHeader.
 *
 * Each screen calls useHeaderConfig() to set its title, menu button visibility,
 * and right-side icon. The hook uses useFocusEffect so the header is updated
 * whenever a screen gains focus — including when the user navigates back.
 * This prevents stale config from a previous screen persisting in the header.
 *
 * Usage:
 *   useHeaderConfig({ title: 'Dashboard', showMenuButton: true, rightIcon: 'notifications' });
 *   useHeaderConfig({ title: 'Contract Detail', showMenuButton: false, rightIcon: 'none' });
 *   useHeaderConfig({ visible: false }); // hides the header entirely
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { useFocusEffect } from '@react-navigation/native';

// ─── Types ────────────────────────────────────────────────────────────────────

export type HeaderRightIcon = 'notifications' | 'more' | 'none';

export interface HeaderOptions {
  /** Whether the header bar is rendered at all. Default: true */
  visible: boolean;
  /** Text displayed in the center of the header. */
  title: string;
  /** Shows the ☰ hamburger button on the left. Default: true */
  showMenuButton: boolean;
  /** Icon/action rendered on the right side. Default: 'notifications' */
  rightIcon: HeaderRightIcon;
  /** Optional custom handler for right icon taps. Falls back to navigating to Notifications. */
  onRightPress?: () => void;
}

const DEFAULT_OPTIONS: HeaderOptions = {
  visible:        true,
  title:          '',
  showMenuButton: true,
  rightIcon:      'notifications',
  onRightPress:   undefined,
};

// ─── Context ──────────────────────────────────────────────────────────────────

interface HeaderContextValue {
  options:      HeaderOptions;
  setOptions:   (patch: Partial<HeaderOptions>) => void;
  resetOptions: () => void;
}

export const HeaderContext = createContext<HeaderContextValue>({
  options:      DEFAULT_OPTIONS,
  setOptions:   () => {},
  resetOptions: () => {},
});

export function HeaderProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptionsState] = useState<HeaderOptions>(DEFAULT_OPTIONS);

  const setOptions = useCallback((patch: Partial<HeaderOptions>) => {
    setOptionsState(prev => ({ ...prev, ...patch }));
  }, []);

  const resetOptions = useCallback(() => {
    setOptionsState(DEFAULT_OPTIONS);
  }, []);

  const value = useMemo(
    () => ({ options, setOptions, resetOptions }),
    [options, setOptions, resetOptions],
  );

  return (
    <HeaderContext.Provider value={value}>
      {children}
    </HeaderContext.Provider>
  );
}

// ─── Per-screen hook ──────────────────────────────────────────────────────────

/**
 * Configures the shared AppHeader for the calling screen.
 * Fires on mount and on every back-navigation to this screen,
 * so the header always reflects the currently focused screen.
 */
export function useHeaderConfig(config: Partial<HeaderOptions>): void {
  const { setOptions } = useContext(HeaderContext);

  useFocusEffect(
    useCallback(() => {
      setOptions(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(config)]),
  );
}