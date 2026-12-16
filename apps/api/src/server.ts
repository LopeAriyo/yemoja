import { serve } from '@hono/node-server';
import { getConnInfo } from '@hono/node-server/conninfo';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { createApp } from './app';
import { createDatabase } from './db/client';

const port = Number(process.env.PORT ?? 8787);
/** For the browser tests, which start from nothing and all call from one address. */
const isTest = process.env.IN_MEMORY === 'true';
const folder = isTest ? undefined : fileURLToPath(new URL('../.data', import.meta.url));

if (folder) await mkdir(folder, { recursive: true });
const app = createApp({
  db: await createDatabase(folder),
  isLimited: !isTest,
  getAddress: (context) =>
    getConnInfo(context as Parameters<typeof getConnInfo>[0]).remote.address ?? 'unknown',
});
serve({ fetch: app.fetch, port }, () => console.log(`Yemoja API on http://localhost:${port}`));
