/**
 * App.tsx
 * Root component with the correct provider hierarchy.
 *
 * Provider order is significant — do not rearrange:
 *   SafeAreaProvider → ThemeProvider → NetworkProvider → RootNavigator
 */

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '@/theme/ThemeContext';
import { NetworkProvider } from '@/network/services/NetworkProvider';
import { NetworkEventHandler } from '@/network/NetworkEventHandler';
import { RootNavigator } from '@/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NetworkProvider>
          <NetworkEventHandler />
          <RootNavigator />
        </NetworkProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
