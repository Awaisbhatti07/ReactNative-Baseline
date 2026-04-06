// ─────────────────────────────────────────────────────────────────────────────
// usePullToRefresh.tsx
// Generic pull-to-refresh hook for any mutation-based fetch.
//
// Works with ScrollView, FlatList, SectionList — anything that accepts
// a `refreshControl` prop.
//
// Usage (ScrollView):
//   const { refreshControl } = usePullToRefresh({
//     isPending,
//     reset,
//     onRefresh: () => fetchDetail({ contractId, businessPartnerId }),
//   });
//   <ScrollView refreshControl={<RefreshControl {...refreshControl} />}>
//
// Usage (FlatList):
//   <FlatList refreshControl={<RefreshControl {...refreshControl} />} ... />
// ─────────────────────────────────────────────────────────────────────────────

import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl }                            from 'react-native';
import { useTheme }                                  from '@/theme/ThemeContext';

interface UsePullToRefreshOptions {
  /** isPending from the mutation hook — used to detect when fetch settles. */
  isPending: boolean;
  /** reset from the mutation hook — clears stale error before re-fetching. */
  reset: () => void;
  /** The function that triggers the actual data fetch. */
  onRefresh: () => void;
  /** Override the spinner colour (defaults to theme primary). */
  tintColor?: string;
}

interface UsePullToRefreshResult {
  /** Spread into <RefreshControl {...refreshControlProps} /> */
  refreshControlProps: React.ComponentProps<typeof RefreshControl>;
  /** True while the pull-to-refresh spinner is active. */
  isRefreshing: boolean;
}

export function usePullToRefresh({
  isPending,
  reset,
  onRefresh,
  tintColor,
}: UsePullToRefreshOptions): UsePullToRefreshResult {
  const { colors } = useTheme();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Tracks whether the current pending cycle was triggered by a pull-to-refresh
  // so we don't stop the spinner on the initial load's isPending → false.
  const refreshTriggered = useRef(false);

  const handleRefresh = useCallback(() => {
    refreshTriggered.current = true;
    setIsRefreshing(true);
    reset();
    onRefresh();
  }, [reset, onRefresh]);

  // Stop the spinner once the mutation settles (success or error).
  useEffect(() => {
    if (refreshTriggered.current && !isPending) {
      setIsRefreshing(false);
      refreshTriggered.current = false;
    }
  }, [isPending]);

  const spinnerColor = tintColor ?? colors.primary;

  return {
    isRefreshing,
    refreshControlProps: {
      refreshing: isRefreshing,
      onRefresh:  handleRefresh,
      tintColor:  spinnerColor,   // iOS
      colors:     [spinnerColor], // Android
    },
  };
}