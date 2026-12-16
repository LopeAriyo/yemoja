import { useQuery } from '@tanstack/react-query';
import type { Persona, Quiz } from '@yemoja/contract';

import { request } from './api';
import { loadOwnAccounts } from './accounts';

const get = <Result>(path: string) => ({
  queryKey: [path],
  queryFn: () => request<Result>('GET', path),
});

export const usePersonas = () => useQuery(get<Persona[]>('/personas'));
export const useQuiz = () => useQuery(get<Quiz>('/quiz'));
/** The accounts signed up for on this device, newest first. */
export const useOwnAccounts = () => useQuery({ queryKey: ['own-accounts'], queryFn: loadOwnAccounts });
