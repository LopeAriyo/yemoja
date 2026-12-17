import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { fileURLToPath } from 'node:url';

import type { Database } from './database';

import * as schema from './schema';

export type { Database } from './database';

const MIGRATIONS = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** Postgres running inside this process. Without a folder it lives in memory. */
export async function createDatabase(folder?: string): Promise<Database> {
  const db = drizzle(new PGlite(folder), { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  return db;
}
