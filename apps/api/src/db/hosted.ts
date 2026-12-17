import { getConnectionString } from '@netlify/database';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

import type { Database } from './database';
import * as schema from './schema';

/** Netlify's Postgres. Netlify applies the migrations itself when it deploys. */
export function connectToHostedDatabase(): Database {
  return drizzle(new pg.Pool({ connectionString: getConnectionString() }), { schema });
}
