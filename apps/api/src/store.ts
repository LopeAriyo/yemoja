import type { Entry, EntryInput, Moment, PeriodInput } from '@yemoja/contract';
import { and, desc, eq, lt } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

import { describeDetail, getTemplate, isOneOf, MEASURES, OPTIONS, TEMPLATES } from './content/options';
import { toPublicPersona, type PersonaConfig } from './content/personas';
import type { Database } from './db/client';
import * as table from './db/schema';
import { getCycle, getCycleDay } from './domain/cycle';
import { localNow } from './domain/dates';
import type { Dossier } from './domain/dossier';
import { detectPatterns } from './domain/patterns';
import { createSeed } from './domain/seed';

const SESSION_HOURS = 24;

export type SessionRow = typeof table.sessions.$inferSelect;
type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export async function insertPeriod(tx: Transaction, sessionId: string, { days, ...period }: PeriodInput) {
  const [row] = await tx
    .insert(table.periods)
    .values({ ...period, sessionId })
    .returning();
  if (days.length)
    await tx.insert(table.periodDays).values(days.map((day) => ({ ...day, periodId: row!.id })));
  return row!.id;
}

export async function insertEntry(tx: Transaction, sessionId: string, { voice, ...entry }: EntryInput) {
  const [row] = await tx
    .insert(table.entries)
    .values({ ...entry, sessionId })
    .returning();
  if (voice) await tx.insert(table.voiceNotes).values({ ...voice, entryId: row!.id });
  return row!.id;
}

async function seed(tx: Transaction, sessionId: string, persona: PersonaConfig, today: string) {
  const { periods, entries, tasks, markers } = createSeed(persona, today);
  for (const period of periods) await insertPeriod(tx, sessionId, period);
  for (const entry of entries) await insertEntry(tx, sessionId, entry);
  await tx.insert(table.tasks).values(tasks.map((task) => ({ ...task, sessionId })));
  if (markers.length)
    await tx.insert(table.markers).values(markers.map((marker) => ({ ...marker, sessionId })));
  await tx.insert(table.journals).values(
    TEMPLATES.map(({ id }) => ({
      sessionId,
      templateId: id,
      isActive: persona.journals.includes(id),
      hiddenOptions: [],
    })),
  );
}

export async function createSession(db: Database, persona: PersonaConfig, timezone: string, now: Date) {
  await db.delete(table.sessions).where(lt(table.sessions.expiresAt, now));

  return db.transaction(async (tx) => {
    const expiresAt = new Date(now.getTime() + SESSION_HOURS * 3_600_000);
    const [session] = await tx.insert(table.sessions).values({ persona, timezone, expiresAt }).returning();
    await seed(tx, session!.id, persona, localNow(now, timezone).date);
    return session!;
  });
}

export async function findSession(db: Database, id: string, now: Date): Promise<SessionRow | null> {
  const session = await db.query.sessions.findFirst({ where: eq(table.sessions.id, id) });
  return session && session.expiresAt > now ? session : null;
}

const MOMENT_NAMES: Record<Moment, string> = { morning: 'Morning', evening: 'Evening' };

function describeEntry(
  { selections: logged, ...rest }: Omit<Entry, 'tags' | 'mood' | 'journalName' | 'cycleDay'>,
  cycleDay: number | null,
): Entry {
  // A choice that has since been renamed or removed is skipped, not shown as a gap.
  const entry = { ...rest, selections: logged.filter(({ option }) => OPTIONS.has(option)) };
  const mood = entry.selections.find(({ option }) => isOneOf('mood', option));
  return {
    ...entry,
    cycleDay,
    journalName: entry.moment
      ? MOMENT_NAMES[entry.moment]
      : (getTemplate(entry.journalId)?.name ?? entry.journalId),
    mood: mood ? (OPTIONS.get(mood.option)?.label ?? null) : null,
    tags: [
      ...[...MEASURES.values()].flatMap(({ id, describe }) => {
        const value = entry.measures[id];
        return value === undefined ? [] : [describe(value)];
      }),
      ...entry.selections
        .filter((selection) => selection !== mood)
        .map(({ option, details }) => {
          const words = Object.entries(details).map(([detail, choice]) =>
            describeDetail(option, detail, choice),
          );
          return [OPTIONS.get(option)?.name, ...words].filter(Boolean).join(', ');
        }),
    ],
  };
}

export async function loadDossier(db: Database, session: SessionRow, now: Date): Promise<Dossier> {
  const { date: today, hour } = localNow(now, session.timezone);
  const mine = (source: { sessionId: AnyPgColumn }) => eq(source.sessionId, session.id);

  // One after another, because PGlite runs a single connection anyway.
  const periodRows = await db
    .select()
    .from(table.periods)
    .where(mine(table.periods))
    .orderBy(table.periods.startDate);
  const dayRows = await db
    .select({ day: table.periodDays })
    .from(table.periodDays)
    .innerJoin(table.periods, eq(table.periods.id, table.periodDays.periodId))
    .where(mine(table.periods))
    .orderBy(table.periodDays.date);
  const entryRows = await db
    .select()
    .from(table.entries)
    .leftJoin(table.voiceNotes, eq(table.voiceNotes.entryId, table.entries.id))
    .where(mine(table.entries))
    .orderBy(desc(table.entries.date), desc(table.entries.createdAt), table.entries.journalId);
  const tasks = await db.select().from(table.tasks).where(mine(table.tasks)).orderBy(table.tasks.dueDate);
  const markers = await db
    .select()
    .from(table.markers)
    .where(mine(table.markers))
    .orderBy(table.markers.date);
  const mutes = await db.select().from(table.patternMutes).where(mine(table.patternMutes));

  const periods = periodRows.map(({ sessionId: _, ...period }) => ({
    ...period,
    days: dayRows
      .filter(({ day }) => day.periodId === period.id)
      .map(({ day: { periodId: _id, ...day } }) => day),
  }));
  const entries = entryRows.map(
    ({ entries: { sessionId: _, createdAt: _createdAt, ...entry }, voice_notes: voice }) =>
      describeEntry(
        { ...entry, voice: voice && { transcript: voice.transcript, scriptId: voice.scriptId } },
        getCycleDay(entry.date, periods),
      ),
  );

  return {
    persona: toPublicPersona(session.persona),
    today,
    hour,
    periods,
    entries,
    tasks: tasks.map(({ sessionId: _, ...task }) => task),
    markers: markers.map(({ sessionId: _, ...marker }) => marker),
    cycle: getCycle(periods, today),
    patterns: detectPatterns(periods, entries),
    mutedPatterns: new Set(mutes.map(({ patternKey }) => patternKey)),
  };
}

export const ownedBy = (
  source: { id: AnyPgColumn; sessionId: AnyPgColumn },
  session: SessionRow,
  id: string,
) => and(eq(source.id, id), eq(source.sessionId, session.id));
