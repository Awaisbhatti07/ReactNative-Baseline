/**
 * queryClient.ts
 * Shared React Query client for the entire app.
 * Provided to the component tree via <QueryClientProvider> in NetworkProvider.
 *
 * Cache is cleared on logout so the next user cannot see a previous user's data.
 */

import { QueryClient } from '@tanstack/react-query';
import { networkEvents } from '@/network/utils/networkEvents';
import { EVENT_LOGOUT }  from '@/constants/events';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry:                2,
      retryDelay:           (attempt) => Math.min(1000 * 2 ** attempt, 10000), // exponential back-off, capped at 10 s
      refetchOnWindowFocus: false,    // not applicable on mobile
      staleTime:            30_000,   // data stays fresh for 30 s — avoids a spinner on quick back-navigation
      gcTime:               5 * 60 * 1000, // retain unused cache for 5 min before freeing memory
    },
    mutations: {
      retry: 0, // never auto-retry mutations — duplicate side effects (double charge, double submit) must be avoided
    },
  },
});

networkEvents.on(EVENT_LOGOUT, () => {
  queryClient.clear();
});

