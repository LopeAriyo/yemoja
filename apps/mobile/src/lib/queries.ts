import { useQuery } from '@tanstack/react-query';
import type { Persona } from '@yemoja/contract';

import { request } from './api';

const get = <Result>(path: string) => ({
  queryKey: [path],
  queryFn: () => request<Result>('GET', path),
});

export const usePersonas = () => useQuery(get<Persona[]>('/personas'));
