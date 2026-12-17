import { readdir, readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

import { createDatabase } from '../src/db/client';
import { createHandler } from '../src/hosting';

const LOCAL = new URL('../drizzle/', import.meta.url);
const HOSTED = new URL('../../../netlify/database/migrations/', import.meta.url);

describe('hosting', () => {
  it('serves the API under /api', async () => {
    const handle = createHandler(await createDatabase());
    const response = await handle(new Request('https://yemoja.test/api/personas'), { ip: '203.0.113.1' });
    expect(response.status).toBe(200);
    expect(await response.json()).toHaveLength(9);
  });

  it('limits new demos by the address Netlify reports', async () => {
    const handle = createHandler(await createDatabase());
    const start = (ip: string) =>
      handle(
        new Request('https://yemoja.test/api/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ personaId: 'amara' }),
        }),
        { ip },
      );
    for (let started = 0; started < 30; started += 1) await start('203.0.113.2');
    expect((await start('203.0.113.2')).status).toBe(429);
    expect((await start('203.0.113.3')).status).toBe(200);
  });

  it('gives the hosted database the same tables as the local one', async () => {
    // Netlify needs timestamps in the names, so the files are matched in order.
    const read = async (folder: URL) => {
      const names = (await readdir(folder)).filter((name) => name.endsWith('.sql')).sort();
      return Promise.all(names.map((name) => readFile(new URL(name, folder), 'utf8')));
    };
    const local = await read(LOCAL);
    expect(local.length).toBeGreaterThan(0);
    expect(await read(HOSTED)).toEqual(local);
  });
});
