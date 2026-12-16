import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';

import { createRouter, fail } from './api';
import type { Database } from './db/client';
import { createLimiter } from './limits';

interface AppOptions {
  db: Database;
  /** Passed in so tests can hold the date still. */
  now?: () => Date;
  /** Who is calling, for rate limiting. */
  getAddress?: (context: { env: unknown }) => string;
  /** Rate limits, on unless a test turns them off. */
  isLimited?: boolean;
}

export function createApp({
  db,
  now = () => new Date(),
  getAddress = () => 'local',
  isLimited = true,
}: AppOptions) {
  const app = createRouter();
  const isWithinLimit = createLimiter({ requests: 300, seconds: 60 });

  app.onError((error, context) => {
    if (error instanceof HTTPException) return context.json({ error: error.message }, error.status);
    console.error(error);
    return context.json({ error: 'Something went wrong on our side. Try again in a moment.' }, 500);
  });
  app.notFound((context) => context.json({ error: 'Not found.' }, 404));

  app.use(cors({ origin: '*', allowHeaders: ['Authorization', 'Content-Type', 'X-Timezone'] }));
  app.use(bodyLimit({ maxSize: 64 * 1024, onError: () => fail(413, 'That’s too much to send in one go.') }));
  app.use(async (context, next) => {
    if (isLimited && !isWithinLimit(getAddress(context), now()))
      fail(429, 'That’s a lot at once. Try again in a minute.');
    context.set('db', db);
    context.set('now', now);
    await next();
  });

  app.doc('/openapi.json', { openapi: '3.1.0', info: { title: 'Yemoja API', version: '1.0.0' } });

  return app;
}
