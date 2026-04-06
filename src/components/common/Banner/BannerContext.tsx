/*
 * BannerContext
 *
 * Global banner state manager. Wrap your app root once with <BannerProvider>,
 * then call useBanner() from any screen or component to show banners.
 *
 * Setup in App.tsx (do this once):
 *
 * <BannerProvider>
 *   <YourNavigator />
 *   <BannerHost />   ← must be the last child so it renders above everything
 * </BannerProvider>
 *
 * Usage from any screen:
 *
 * const { show, dismiss, dismissAll } = useBanner();
 *
 * // Show a banner — returns the generated ID
 * show({ type: 'success', title: 'Done', message: 'File saved.' });
 *
 * // Show a persistent banner (duration: 0 disables auto-dismiss)
 * const id = show({ type: 'error', title: 'Failed', message: 'Try again.', duration: 0 });
 *
 * // Dismiss a specific banner by ID
 * dismiss(id);
 *
 * // Dismiss all visible banners at once
 * dismissAll();
 */

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { BannerConfig } from './BannerNotification';

// ─────────────────────────────────────────────────────────────
// Context shape
// ─────────────────────────────────────────────────────────────

type BannerContextValue = {
  // The current list of visible banners — consumed by BannerHost to render each item
  banners: BannerConfig[];
  // Creates a new banner and adds it to the queue. Returns the generated ID.
  // ID is generated internally — caller only needs to pass the display config.
  show: (config: Omit<BannerConfig, 'id'>) => string;
  // Removes a single banner by its ID — called automatically on dismiss or timeout
  dismiss: (id: string) => void;
  // Clears all banners at once — useful for screen transitions or logout flows
  dismissAll: () => void;
};

// Initialized as null so useBanner() can detect when it's called outside the provider
const BannerContext = createContext<BannerContextValue | null>(null);

// ─────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────

// Manages the banner queue in local state. Place once inside your root App / layout.
// Multiple banners can be visible simultaneously — they stack vertically in BannerHost.
export function BannerProvider({ children }: { children: React.ReactNode }) {
  const [banners, setBanners] = useState<BannerConfig[]>([]);

  // Generates a unique ID combining timestamp and random string to avoid collisions
  // when multiple banners are triggered in rapid succession
  const show = useCallback((config: Omit<BannerConfig, 'id'>) => {
    const id = `banner_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    setBanners((prev) => [...prev, { ...config, id }]);
    return id;
  }, []);

  // Filters out the target banner by ID — does not affect other visible banners
  const dismiss = useCallback(
    (id: string) => setBanners((prev) => prev.filter((b) => b.id !== id)),
    [],
  );

  const dismissAll = useCallback(() => setBanners([]), []);

  const value = useMemo(
    () => ({ banners, show, dismiss, dismissAll }),
    [banners, show, dismiss, dismissAll],
  );

  return (
    <BannerContext.Provider value={value}>
      {children}
    </BannerContext.Provider>
  );
}

// ─────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────

// Returns the full banner API: { banners, show, dismiss, dismissAll }.
// Throws a descriptive error if called outside <BannerProvider> to prevent silent failures.
export function useBanner(): BannerContextValue {
  const ctx = useContext(BannerContext);
  if (!ctx) throw new Error('useBanner() must be used inside <BannerProvider>');
  return ctx;
}