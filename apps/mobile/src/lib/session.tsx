import AsyncStorage from '@react-native-async-storage/async-storage';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Session, SessionInput } from '@yemoja/contract';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { ApiError, request, setToken } from './api';
import { saveOwnAccount } from './accounts';

const STORAGE_KEY = 'yemoja-session';

interface SessionContextValue {
  /** Undefined until storage has been read. */
  session: Session | null | undefined;
  /** Signs in as someone on the list, or signs up with the quiz. */
  start: (input: SessionInput) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession needs a SessionProvider above it');
  return value;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  const [client] = useState(() => {
    // The server ends a demo after a day, and says so with a 401.
    const onError = (error: Error) => {
      if (error instanceof ApiError && error.status === 401) void keep(null);
    };
    return new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
      defaultOptions: {
        queries: {
          retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status >= 400),
        },
      },
    });
  });

  async function keep(next: Session | null) {
    setToken(next?.id ?? null);
    client.clear();
    setSession(next);
    if (next) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else await AsyncStorage.removeItem(STORAGE_KEY);
  }

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        const saved = stored ? (JSON.parse(stored) as Session) : null;
        setToken(saved?.id ?? null);
        setSession(saved);
      })
      .catch((error: unknown) => {
        console.error('Could not read the saved session', error);
        setSession(null);
      });
  }, []);

  const value: SessionContextValue = {
    session,
    start: async (input) => {
      const next = await request<Session>('POST', '/sessions', input);
      if ('quiz' in input) await saveOwnAccount({ persona: next.persona, quiz: input.quiz });
      await keep(next);
    },
    signOut: async () => {
      // Left behind, it would expire by itself, so a failure here can wait.
      await request('DELETE', '/session').catch(() => undefined);
      await keep(null);
    },
  };

  return (
    <QueryClientProvider client={client}>
      <SessionContext value={value}>{children}</SessionContext>
    </QueryClientProvider>
  );
}
