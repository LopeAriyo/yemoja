import type { Entry } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { createClient } from './client';

describe('demo sessions', () => {
  it('ALL-1: expire after a day and keep each visitor apart', async () => {
    const client = await createClient('amara');
    expect((await client.send('GET', '/session')).status).toBe(200);
    client.clock.now = new Date('2026-12-16T10:00:01Z');
    expect((await client.send('GET', '/session')).status).toBe(401);
  });

  it('turns away a missing session, an unknown persona and a flood of requests', async () => {
    const { app, send } = await createClient('amara');
    expect((await app.request('/session')).status).toBe(401);
    expect((await send('POST', '/sessions', { personaId: 'nobody' })).status).toBe(422);
    let last = 0;
    for (let index = 0; index < 305; index++) last = (await app.request('/personas')).status;
    expect(last).toBe(429);
  });

  it('cannot read or change another visitor’s data', async () => {
    const { app, call } = await createClient('amara');
    const other = (await (
      await app.request('/sessions', { method: 'POST', body: JSON.stringify({ personaId: 'hannah' }) })
    ).json()) as { id: string };
    const [entry] = await call<Entry[]>('GET', '/entries');
    const asOther = { headers: { Authorization: `Bearer ${other.id}` } };
    expect((await app.request(`/entries/${entry!.id}`, asOther)).status).toBe(404);
    await app.request(`/entries/${entry!.id}`, { ...asOther, method: 'DELETE' });
    expect((await call<Entry>('GET', `/entries/${entry!.id}`)).id).toBe(entry!.id);
  });
});
