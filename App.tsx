/**
 * App.tsx
 *
 * The root of the entire application.
 *
 * PROVIDER ORDER (outermost → innermost)
 * ───────────────────────────────────────
 * SafeAreaProvider  — must be outermost for safe-area insets to work correctly
 *   ThemeProvider   — provides colors/spacing to all components via useTheme()
 *     NetworkProvider — SSL pinning, session hydration, internet monitoring
 *       BannerProvider — manages global banner notification queue
 *         NetworkEventHandler — global toast + session-expiry/logout popups
 *         RootNavigator       — the entire navigation tree
 *         BannerHost          — renders banners above ALL content (last child)
 *
 * WHY THIS ORDER?
 * ───────────────
 * • SafeAreaProvider wraps everything so every screen can use useSafeAreaInsets()
 * • ThemeProvider is second so NetworkEventHandler (which renders themed popups)
 *   can call useTheme() — it crashes if rendered outside ThemeProvider
 * • NetworkProvider is inside ThemeProvider for the same reason
 * • BannerProvider wraps the rest so any screen can call useBanner() anywhere
 * • NetworkEventHandler subscribes to network events after NetworkProvider mounts
 * • RootNavigator is the main content — depends on session hydration + theme
 * • BannerHost is the LAST child so it renders on top of the navigator and
 *   all other UI — banners slide in above everything including modals
 *
 * LOGIN / LOGOUT NAVIGATION NOTE
 * ───────────────────────────────
 * Do NOT call NavigationService.resetToApp() after login or resetToAuth() after
 * logout from within mutation callbacks. RootNavigator watches isLoggedIn from
 * Zustand and swaps Auth ↔ App automatically when the value changes.
 * Dispatching RESET before the target screen is mounted causes:
 *   "The action RESET was not handled by any navigator"
 *
 * NavigationService.resetToAuth() in onNavigateToLogin below is safe because
 * it is only called AFTER the user taps OK on the session-expiry popup — by
 * which point isLoggedIn is already false and Auth is already mounted.
 */

import React from 'react';
import { SafeAreaProvider }    from 'react-native-safe-area-context';
import { ThemeProvider }       from '@/theme/ThemeContext';
import { NetworkProvider }     from '@/network/services/NetworkProvider';
import { NetworkEventHandler } from '@/network/NetworkEventHandler';
import { BannerProvider }      from '@/components/common/Banner/BannerContext';
import { BannerHost }          from '@/components/common/Banner/BannerNotification';
import { NavigationService }   from '@/navigation/NavigationService';
import RootNavigator           from '@/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NetworkProvider
          pinnedHostname="ntademoapp01.netsoltech.com"
          // onSessionReady is handled by RootNavigator reading isLoggedIn from the store
        >
          <BannerProvider>
            {/* Global network event handling — toast + session/logout popups */}
            <NetworkEventHandler
              onNavigateToLogin={() => NavigationService.resetToAuth()}
            />
            {/* The entire navigation tree */}
            <RootNavigator />
            {/* BannerHost MUST be the last child so banners render above
                the navigator, modals, and all other screen content         */}
            <BannerHost />
          </BannerProvider>
        </NetworkProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}