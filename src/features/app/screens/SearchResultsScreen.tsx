/**
 * SearchResultsScreen.tsx  (UPDATED — full-screen above tabs)
 */
import React from 'react';
import PlaceholderScreen from '@/features/shared/PlaceholderScreen';
import type { AppScreenProps } from '@/navigation/types';

type Props = AppScreenProps<'SearchResults'>;

export default function SearchResultsScreen(_props: Props) {
  const { route } = _props;
  return <PlaceholderScreen title={`Results: ${route.params.query}`} showMenuButton={false} />;
}
