import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';

import type * as schema from './schema';

/** Any Postgres, so the same code runs on PGlite locally and on the hosted database. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
