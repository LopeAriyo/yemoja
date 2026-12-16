import type { SessionInput } from '@yemoja/contract';

import { createApp } from '../src/app';
import { createDatabase } from '../src/db/client';

export const TODAY = '2026-12-15';

/** Starting Postgres is the slow part, and sandboxes never see each other. */
const database = createDatabase();

/** A whole server in memory, with the date held still unless a test moves it. */
export async function createClient(who: string | SessionInput, startAt = `${TODAY}T10:00:00Z`) {
  const clock = { now: new Date(startAt) };
  const app = createApp({ db: await database, now: () => clock.now });
  let token = '';

  const send = async (method: string, path: string, body?: unknown) => {
    const response = await app.request(path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Timezone': 'Europe/London',
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    return {
      status: response.status,
      response,
      data: response.headers.get('Content-Type')?.includes('json') ? await response.json() : null,
    };
  };
  const call = async <T>(method: string, path: string, body?: unknown): Promise<T> => {
    const { status, data } = await send(method, path, body);
    if (status !== 200) throw new Error(`${method} ${path} gave ${status}: ${JSON.stringify(data)}`);
    return data as T;
  };

  token = (
    await call<{ id: string }>('POST', '/sessions', typeof who === 'string' ? { personaId: who } : who)
  ).id;
  return { app, clock, send, call };
}
