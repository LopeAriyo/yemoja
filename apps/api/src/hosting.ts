import { Hono } from 'hono';

import { createApp } from './app';
import type { Database } from './db/database';

/** The part of Netlify's request context the API uses. */
interface Visitor {
  ip: string;
}

/** The API on Netlify, under /api, so the web app can call it from the same address. */
export function createHandler(db: Database) {
  const api = createApp({ db, getAddress: (context) => (context.env as Visitor).ip });
  const app = new Hono().route('/api', api);
  return (request: Request, visitor: Visitor) => app.fetch(request, visitor);
}
