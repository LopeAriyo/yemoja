import type { Persona, Quiz, Session, SessionInput } from '@yemoja/contract';

/** Stands in for the API, the one thing these tests cannot reach. */
export interface Call {
  method: string;
  path: string;
  body?: unknown;
}

type Reply = unknown | ((body: unknown) => unknown);

export const AMARA: Persona = {
  id: 'amara',
  name: 'Amara',
  age: 26,
  focus: 'PMOS with regular cycles',
  story: 'Marketing coordinator.',
};

export const QUIZ: Quiz = {
  signs: [
    { id: 'acne', label: 'Acne' },
    { id: 'bloating', label: 'Bloating' },
  ],
};

export const createSession = (body: unknown): Session => {
  const input = body as SessionInput;
  const persona =
    'quiz' in input
      ? {
          id: `own-${input.quiz.name}`,
          name: input.quiz.name,
          age: input.quiz.age,
          focus: 'Regular cycles',
          story: 'Heavy periods.',
        }
      : AMARA;
  return { id: 'session-1', persona, today: '2026-12-16', expiresAt: '2026-12-17T10:00:00Z' };
};

/** Answers by method and path. Anything not listed fails the way the API would. */
export function mockServer(replies: Record<string, Reply>) {
  const calls: Call[] = [];
  globalThis.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const path = String(url).replace(/^https?:\/\/[^/]+/, '');
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body });
    const key = `${method} ${path}`;
    const isKnown = key in replies;
    const reply = replies[key];
    const data = isKnown
      ? typeof reply === 'function'
        ? reply(body)
        : reply
      : { error: `No reply for ${key}` };
    return { ok: isKnown, status: isKnown ? 200 : 404, json: async () => data } as Response;
  }) as typeof fetch;
  return calls;
}
