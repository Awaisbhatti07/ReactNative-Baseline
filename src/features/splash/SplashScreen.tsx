// SplashScreen.tsx
// Shown briefly on app launch while the session is being hydrated from storage.

import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { YStack, Text } from 'tamagui';

export default function SplashScreen() {
  const opacity  = useRef(new Animated.Value(0)).current;
  const scale    = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
  const timeout = setTimeout(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, 3000);

  return () => clearTimeout(timeout);
}, []);

  return (
    <YStack flex={1} backgroundColor="#0A0A0A" alignItems="center" justifyContent="center">
      <Animated.View style={{ alignItems: 'center', opacity, transform: [{ scale }] }}>
        <Text fontSize={64} fontWeight="800" color="#FFFFFF" letterSpacing={-2}>
          NFS
        </Text>
        <Text
          fontSize={16}
          fontWeight="400"
          color="#888888"
          letterSpacing={4}
          textTransform="uppercase"
          marginTop={4}
        >
          Components
        </Text>
      </Animated.View>
    </YStack>
  );
}