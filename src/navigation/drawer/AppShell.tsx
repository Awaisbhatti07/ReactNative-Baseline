/**
 * AppShell.tsx
 * Persistent authenticated shell — wraps every tab screen with AppHeader and SideDrawer.
 *
 * Two drawer modes (change DRAWER_MODE to switch):
 *   'overlay' → drawer floats over the content area, below the header.
 *   'push'    → content shifts right in sync with the drawer.
 */

import React from 'react';
import { Animated } from 'react-native';
import { YStack } from 'tamagui';
import { DrawerProvider, useDrawer } from './DrawerContext';
import { HeaderProvider }            from './HeaderContext';
import AppHeader                     from './AppHeader';
import SideDrawer, { DRAWER_WIDTH }  from './SideDrawer';

const DRAWER_MODE: 'push' | 'overlay' = 'overlay';

function ShellInner({ children }: { children: React.ReactNode }) {
  const { animValue } = useDrawer();

  const contentTranslateX = DRAWER_MODE === 'push'
    ? animValue.interpolate({ inputRange: [0, 1], outputRange: [0, DRAWER_WIDTH] })
    : 0;

  if (DRAWER_MODE === 'push') {
    return (
      <YStack flex={1}>
        <SideDrawer startsAtTop />
        <Animated.View style={{ flex: 1, transform: [{ translateX: contentTranslateX }] }}>
          <HeaderProvider>
            <AppHeader />
            <Animated.View style={{ flex: 1 }}>
              {children}
            </Animated.View>
          </HeaderProvider>
        </Animated.View>
      </YStack>
    );
  }

  return (
    <YStack flex={1}>
      <HeaderProvider>
        <AppHeader />
        <Animated.View style={{ flex: 1 }}>
          {children}
          <SideDrawer startsAtTop={false} />
        </Animated.View>
      </HeaderProvider>
    </YStack>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <DrawerProvider>
      <ShellInner>
        {children}
      </ShellInner>
    </DrawerProvider>
  );
}