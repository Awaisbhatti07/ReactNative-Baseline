/**
 * src/features/app/screens/ModalScreen.tsx
 * Slides up as an iOS sheet above the tab bar.
 * Navigate here: navigation.navigate('Modal', { title: 'Hello', content: 'World' })
 */
import React from 'react';
import PlaceholderScreen   from '@/features/shared/PlaceholderScreen';
import type { AppScreenProps } from '@/navigation/types';

type Props = AppScreenProps<'Modal'>;

export default function ModalScreen({ navigation, route }: Props) {
  return <PlaceholderScreen title={route.params.title} />;
}