import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { fileURLToPath } from 'node:url';

import * as schema from './schema';

const MIGRATIONS = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** Postgres running inside this process. Without a folder it lives in memory. */
export async function createDatabase(folder?: string) {
  const db = drizzle(new PGlite(folder), { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  return db;
}

export type Database = Awaited<ReturnType<typeof createDatabase>>;
