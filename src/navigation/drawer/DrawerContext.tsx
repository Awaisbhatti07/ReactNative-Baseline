/**
 * DrawerContext.tsx
 * Provides the open/close state and shared Animated.Value for the side drawer.
 *
 * The Animated.Value (0 = closed, 1 = open) drives every visual aspect of the
 * transition: panel translate, overlay opacity, and content shift in push mode.
 * Sharing one value keeps all animations perfectly in sync.
 *
 * Wrap once:  <DrawerProvider> … </DrawerProvider>  inside AppShell.
 * Consume:    const { openDrawer, closeDrawer, isOpen, animValue } = useDrawer();
 */

import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
} from 'react';
import { Animated } from 'react-native';

const ANIMATION_DURATION_MS = 300;

interface DrawerContextValue {
  isOpen:      boolean;
  animValue:   Animated.Value; // 0 = closed, 1 = open
  openDrawer:  () => void;
  closeDrawer: () => void;
}

const DrawerContext = createContext<DrawerContextValue | null>(null);

export function DrawerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const animValue = useRef(new Animated.Value(0)).current;

  const openDrawer = useCallback(() => {
    setIsOpen(true);
    Animated.timing(animValue, {
      toValue:         1,
      duration:        ANIMATION_DURATION_MS,
      useNativeDriver: true,
    }).start();
  }, [animValue]);

  const closeDrawer = useCallback(() => {
    Animated.timing(animValue, {
      toValue:         0,
      duration:        ANIMATION_DURATION_MS,
      useNativeDriver: true,
    }).start(() => setIsOpen(false));
  }, [animValue]);

  return (
    <DrawerContext.Provider value={{ isOpen, animValue, openDrawer, closeDrawer }}>
      {children}
    </DrawerContext.Provider>
  );
}

export function useDrawer(): DrawerContextValue {
  const ctx = useContext(DrawerContext);
  if (!ctx) throw new Error('useDrawer() must be used inside <DrawerProvider>');
  return ctx;
}
