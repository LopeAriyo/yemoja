import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';

const id = () =>
  text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

export const sessions = pgTable('sessions', {
  id: id(),
  timezone: text('timezone').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});
