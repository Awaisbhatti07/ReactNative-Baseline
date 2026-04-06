import React, { useEffect, useRef } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/network/services/queryClient';
import { useSessionStore } from '@/network/store/sessionStore';
import { internetReachability } from '@/network/utils/reachability';
import { networkEvents } from '@/network/utils/networkEvents';
import { EVENT_NO_INTERNET } from '@/constants/events';

interface NetworkProviderProps {
  children: React.ReactNode;
  onSessionReady?: (isLoggedIn: boolean) => void;
  onNoInternet?: (message: string) => void;
}

export function NetworkProvider({
  children,
  onSessionReady,
  onNoInternet,
}: NetworkProviderProps) {
  const hydrate = useSessionStore((s) => s.hydrate);
  const didMount = useRef(false);

  useEffect(() => {
    if (didMount.current) return;
    didMount.current = true;

    async function setup() {
      await hydrate();
      onSessionReady?.(useSessionStore.getState().isLoggedIn);
    }

    setup();
    internetReachability.startListening();

    const handleNoInternet = ({ message }: { message: string }) => onNoInternet?.(message);
    networkEvents.on(EVENT_NO_INTERNET, handleNoInternet);

    return () => {
      internetReachability.stopListening();
      networkEvents.off(EVENT_NO_INTERNET, handleNoInternet);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

export function useLogoutConfirm(): () => void {
  return () => networkEvents.notifyLogout('Manual logout requested');
}
