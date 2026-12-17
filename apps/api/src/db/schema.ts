import type {
  Card,
  Collection,
  Flow,
  Helpful,
  MarkerInput,
  Measures,
  Moment,
  Recurrence,
  ReportSection,
  ReviewItem,
  Selection,
  SuggestionState,
  TaskStatus,
  TaskType,
} from '@yemoja/contract';
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

import type { PersonaConfig } from '../content/personas';

const id = () =>
  text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

/** Everything a visitor touches hangs off their sandbox, and goes with it. */
const sessionId = () =>
  text('session_id')
    .notNull()
    .references(() => sessions.id, { onDelete: 'cascade' });

export const sessions = pgTable('sessions', {
  id: id(),
  /** Kept whole, because someone made in the quiz exists nowhere else. */
  persona: jsonb('persona').$type<PersonaConfig>().notNull(),
  timezone: text('timezone').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export const periods = pgTable(
  'periods',
  { id: id(), sessionId: sessionId(), startDate: date('start_date').notNull(), endDate: date('end_date') },
  (table) => [index().on(table.sessionId)],
);

export const periodDays = pgTable(
  'period_days',
  {
    periodId: text('period_id')
      .notNull()
      .references(() => periods.id, { onDelete: 'cascade' }),
    date: date('date').notNull(),
    flow: text('flow').$type<Flow>().notNull(),
    collections: jsonb('collections').$type<Collection[]>().notNull(),
    clots: boolean('clots').notNull(),
  },
  (table) => [primaryKey({ columns: [table.periodId, table.date] })],
);

export const journals = pgTable(
  'journals',
  {
    sessionId: sessionId(),
    templateId: text('template_id').notNull(),
    isActive: boolean('is_active').notNull(),
    hiddenOptions: jsonb('hidden_options').$type<string[]>().notNull(),
  },
  (table) => [primaryKey({ columns: [table.sessionId, table.templateId] })],
);

export const entries = pgTable(
  'entries',
  {
    id: id(),
    sessionId: sessionId(),
    date: date('date').notNull(),
    journalId: text('journal_id').notNull(),
    selections: jsonb('selections').$type<Selection[]>().notNull(),
    note: text('note').notNull(),
    measures: jsonb('measures').$type<Measures>().notNull().default({}),
    moment: text('moment').$type<Moment>(),
    helpful: text('helpful').$type<Helpful>(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.sessionId, table.date)],
);

export const voiceNotes = pgTable('voice_notes', {
  entryId: text('entry_id')
    .primaryKey()
    .references(() => entries.id, { onDelete: 'cascade' }),
  transcript: text('transcript').notNull(),
  scriptId: text('script_id'),
});

export const tasks = pgTable(
  'tasks',
  {
    id: id(),
    sessionId: sessionId(),
    type: text('type').$type<TaskType>().notNull(),
    title: text('title').notNull(),
    dueDate: date('due_date').notNull(),
    recurrence: text('recurrence').$type<Recurrence>().notNull(),
    status: text('status').$type<TaskStatus>().notNull(),
    notes: text('notes').notNull(),
    conversationId: text('conversation_id').references(() => conversations.id, { onDelete: 'set null' }),
  },
  (table) => [index().on(table.sessionId)],
);

export const markers = pgTable(
  'change_markers',
  {
    id: id(),
    sessionId: sessionId(),
    date: date('date').notNull(),
    kind: text('kind').$type<MarkerInput['kind']>().notNull(),
    action: text('action').$type<MarkerInput['action']>().notNull(),
    name: text('name').notNull(),
  },
  (table) => [index().on(table.sessionId)],
);

/** Patterns are worked out on every read, so only the muting is stored. */
export const patternMutes = pgTable(
  'pattern_mutes',
  { sessionId: sessionId(), patternKey: text('pattern_key').notNull() },
  (table) => [primaryKey({ columns: [table.sessionId, table.patternKey] })],
);

export const suggestionStates = pgTable(
  'suggestion_states',
  {
    sessionId: sessionId(),
    key: text('key').notNull(),
    state: text('state').$type<SuggestionState>().notNull(),
    /** The day a snoozed card comes back. */
    until: date('until'),
  },
  (table) => [primaryKey({ columns: [table.sessionId, table.key] })],
);

export const reports = pgTable(
  'reports',
  {
    id: id(),
    sessionId: sessionId(),
    from: date('from_date').notNull(),
    to: date('to_date').notNull(),
    sections: jsonb('sections').$type<ReportSection[]>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.sessionId)],
);

export interface FlowState {
  flow: string | null;
  step: string | null;
  /** What has been answered so far. */
  data: Record<string, string>;
  chips: { id: string; label: string }[];
  review: { items: ReviewItem[] } | null;
}

export const conversations = pgTable(
  'conversations',
  {
    id: id(),
    sessionId: sessionId(),
    title: text('title').notNull(),
    date: date('date').notNull(),
    state: jsonb('state').$type<FlowState>().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index().on(table.sessionId)],
);

export const messages = pgTable(
  'messages',
  {
    id: id(),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    from: text('from').$type<'yemoja' | 'user'>().notNull(),
    text: text('text').notNull(),
    card: jsonb('card').$type<Card>(),
  },
  (table) => [index().on(table.conversationId)],
);
