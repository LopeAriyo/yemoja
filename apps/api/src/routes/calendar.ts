import { z } from '@hono/zod-openapi';
import { DayLog, MarkerInput, Month, PeriodDay, PeriodInput, Task, TaskInput } from '@yemoja/contract';
import { and, eq } from 'drizzle-orm';

import { createRouter, done, Done, fail, route } from '../api';
import { OPTIONS } from '../content/options';
import * as table from '../db/schema';
import { getCycleDay, getLastDay, getPredictedPeriods } from '../domain/cycle';
import { addDays, daysBetween, range } from '../domain/dates';
import { getHistory, getUpcoming } from '../domain/history';
import type { Dossier } from '../domain/dossier';
import { getMoodByDay } from '../domain/moods';
import { insertPeriod, ownedBy } from '../store';

const LONGEST_PERIOD = 14;
const DAYS_AHEAD = 180;
const Created = z.object({ id: z.string() });

export const calendar = createRouter();
const tag = 'Calendar';

route(
  calendar,
  'get',
  '/calendar',
  {
    tag,
    summary: 'Cycle, moods, symptoms and tasks. Every month, unless one is named.',
    query: z.object({
      month: z
        .string()
        .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
        .optional(),
    }),
    result: Month,
  },
  async ({ query, getDossier }) => {
    const { periods, entries, tasks, markers, cycle, today } = await getDossier();
    const logged = [...periods.map(({ startDate }) => startDate), ...entries.map(({ date }) => date)];
    const earliest = logged.reduce((a, b) => (a < b ? a : b), today);
    const first = `${query.month ?? earliest.slice(0, 7)}-01`;
    const lastMonth = query.month ?? addDays(today, DAYS_AHEAD).slice(0, 7);
    const last = addDays(`${addDays(`${lastMonth}-01`, 31).slice(0, 7)}-01`, -1);
    const moods = getMoodByDay(entries);
    const isInside = (date: string) => date >= first && date <= last;
    const flows = new Map(periods.flatMap(({ days }) => days).map(({ date, flow }) => [date, flow]));
    const prediction = cycle?.prediction ?? null;
    // Only the likeliest period is marked. Marking every day it could start would
    // look like one period lasting weeks. A late one moves along with today.
    const predictedPeriods = getPredictedPeriods(periods, today);

    return {
      days: range(first, last).map((date) => ({
        date,
        cycleDay: date <= today ? getCycleDay(date, periods) : null,
        flow: flows.get(date) ?? null,
        mood: moods.get(date) ?? null,
        isPredicted: predictedPeriods.some(({ startDate, endDate }) => date >= startDate && date <= endDate),
        symptoms: [
          ...new Set(
            entries
              .filter((entry) => entry.date === date)
              .flatMap(({ selections }) => selections)
              .flatMap(({ option }) => (OPTIONS.get(option)?.isSymptom ? [OPTIONS.get(option)!.name] : [])),
          ),
        ],
        taskCount: tasks.filter(({ dueDate }) => dueDate === date).length,
        markerCount: markers.filter((marker) => marker.date === date).length,
      })),
      periods: periods.filter(({ startDate, endDate }) => startDate <= last && (endDate ?? today) >= first),
      tasks: tasks.filter(({ dueDate }) => isInside(dueDate)),
      markers: markers.filter(({ date }) => isInside(date)),
      entries: entries.filter(({ date }) => isInside(date)),
      prediction,
      predictedPeriods,
    };
  },
);

const Search = z.object({ search: z.string().max(100).optional() });

route(
  calendar,
  'get',
  '/history',
  {
    tag,
    summary: 'Every past day with something logged, newest first',
    query: Search,
    result: z.array(DayLog),
  },
  async ({ query, getDossier }) => getHistory(await getDossier(), query.search),
);

route(
  calendar,
  'get',
  '/upcoming',
  { tag, summary: 'Tasks still to come, soonest first', query: Search, result: z.array(Task) },
  async ({ query, getDossier }) => getUpcoming(await getDossier(), query.search),
);

function checkPeriod({ startDate, endDate, days }: PeriodInput, { periods, today }: Dossier, ownId?: string) {
  if (startDate > today) fail(422, 'A period can’t start in the future.');
  if (endDate && endDate < startDate) fail(422, 'The end date needs to be after the start date.');
  if (endDate && endDate > today) fail(422, 'A period can’t end in the future.');
  if (daysBetween(startDate, endDate ?? startDate) >= LONGEST_PERIOD) {
    fail(422, `A period can be up to ${LONGEST_PERIOD} days long here.`);
  }
  const end = endDate ?? today;
  if (days.some(({ date }) => date < startDate || date > end))
    fail(422, 'Every day needs to be inside the period.');
  if (new Set(days.map(({ date }) => date)).size !== days.length)
    fail(422, 'Each day can only be logged once.');

  for (const other of periods) {
    if (other.id === ownId) continue;
    const otherEnd = getLastDay(other);
    if (startDate <= otherEnd && end >= other.startDate)
      fail(422, 'That overlaps with a period you’ve already logged.');
  }
}

route(
  calendar,
  'post',
  '/periods',
  { tag, summary: 'Log a period', body: PeriodInput, result: Created },
  async ({ db, session, body, getDossier }) => {
    checkPeriod(body, await getDossier());
    return { id: await db.transaction((tx) => insertPeriod(tx, session.id, body)) };
  },
);

route(
  calendar,
  'put',
  '/periods/{id}',
  { tag, summary: 'Change a period', body: PeriodInput, result: Done },
  async ({ db, session, id, body, getDossier }) => {
    const dossier = await getDossier();
    if (!dossier.periods.some((period) => period.id === id)) fail(404, 'That period has gone.');
    checkPeriod(body, dossier, id);
    const { days, ...period } = body;
    await db.transaction(async (tx) => {
      await tx
        .update(table.periods)
        .set(period)
        .where(ownedBy(table.periods, session, id));
      await tx.delete(table.periodDays).where(eq(table.periodDays.periodId, id));
      if (days.length)
        await tx.insert(table.periodDays).values(days.map((day) => ({ ...day, periodId: id })));
    });
    return done;
  },
);

/** A gap this short is the same period, such as a day nobody logged. */
const SAME_PERIOD_GAP = 2;

route(
  calendar,
  'post',
  '/period-days',
  {
    tag,
    summary: 'Track one day. Carries on the current period, or starts one.',
    body: PeriodDay,
    result: Done,
  },
  async ({ db, session, body, getDossier }) => {
    const dossier = await getDossier();
    if (body.date > dossier.today) fail(422, 'You can’t log a day that hasn’t happened yet.');
    const current = dossier.periods.find(
      (period) =>
        body.date >= period.startDate && daysBetween(getLastDay(period), body.date) <= SAME_PERIOD_GAP,
    );
    const next = dossier.periods.find(
      ({ startDate }) => startDate > body.date && daysBetween(body.date, startDate) <= SAME_PERIOD_GAP,
    );
    if (!current && next) {
      // It began earlier than first logged, so the same period now starts here.
      checkPeriod({ ...next, startDate: body.date, days: [body, ...next.days] }, dossier, next.id);
      await db.transaction(async (tx) => {
        await tx
          .update(table.periods)
          .set({ startDate: body.date })
          .where(ownedBy(table.periods, session, next.id));
        await tx.insert(table.periodDays).values({ ...body, periodId: next.id });
      });
      return done;
    }
    if (!current) {
      const period = {
        startDate: body.date,
        endDate: body.date < dossier.today ? body.date : null,
        days: [body],
      };
      checkPeriod(period, dossier);
      await db.transaction((tx) => insertPeriod(tx, session.id, period));
      return done;
    }
    const days = [...current.days.filter(({ date }) => date !== body.date), body];
    const endDate = current.endDate && current.endDate < body.date ? body.date : current.endDate;
    checkPeriod({ startDate: current.startDate, endDate, days }, dossier, current.id);
    await db.transaction(async (tx) => {
      await tx
        .update(table.periods)
        .set({ endDate })
        .where(ownedBy(table.periods, session, current.id));
      await tx
        .insert(table.periodDays)
        .values({ ...body, periodId: current.id })
        .onConflictDoUpdate({ target: [table.periodDays.periodId, table.periodDays.date], set: body });
    });
    return done;
  },
);

/** The `{id}` is the date. Clearing an edge moves where the period starts or ends. */
route(
  calendar,
  'delete',
  '/period-days/{id}',
  { tag, summary: 'Clear one tracked day', result: Done },
  async ({ db, session, id: date, getDossier }) => {
    const { periods } = await getDossier();
    const period = periods.find(({ days }) => days.some((day) => day.date === date));
    if (!period) return done;
    const left = period.days.filter((day) => day.date !== date);
    const isMine = ownedBy(table.periods, session, period.id);
    await db.transaction(async (tx) => {
      if (left.length === 0) {
        await tx.delete(table.periods).where(isMine);
        return;
      }
      await tx
        .delete(table.periodDays)
        .where(and(eq(table.periodDays.periodId, period.id), eq(table.periodDays.date, date)));
      if (date === period.startDate)
        await tx.update(table.periods).set({ startDate: left[0]!.date }).where(isMine);
      if (date === period.endDate)
        await tx
          .update(table.periods)
          .set({ endDate: left.at(-1)!.date })
          .where(isMine);
    });
    return done;
  },
);

route(
  calendar,
  'delete',
  '/periods/{id}',
  { tag, summary: 'Delete a period', result: Done },
  async ({ db, session, id }) => {
    await db.delete(table.periods).where(ownedBy(table.periods, session, id));
    return done;
  },
);

route(
  calendar,
  'get',
  '/tasks/{id}',
  { tag, summary: 'One health task', result: Task },
  async ({ id, getDossier }) =>
    (await getDossier()).tasks.find((task) => task.id === id) ?? fail(404, 'That task has gone.'),
);

route(
  calendar,
  'post',
  '/tasks',
  { tag, summary: 'Add a health task', body: TaskInput, result: Created },
  async ({ db, session, body }) => {
    const [row] = await db
      .insert(table.tasks)
      .values({ ...body, sessionId: session.id })
      .returning();
    return { id: row!.id };
  },
);

function getNextDate(date: string, recurrence: TaskInput['recurrence']): string | null {
  if (recurrence === 'none') return null;
  if (recurrence === 'daily') return addDays(date, 1);
  if (recurrence === 'weekly') return addDays(date, 7);
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  const months = recurrence === 'monthly' ? 1 : 12;
  // The last day of a shorter month stands in for a day it does not have.
  const lastDay = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10);
}

route(
  calendar,
  'put',
  '/tasks/{id}',
  { tag, summary: 'Change a health task, or mark it done', body: TaskInput, result: Done },
  async ({ db, session, id, body }) => {
    await db.transaction(async (tx) => {
      const [before] = await tx
        .select()
        .from(table.tasks)
        .where(ownedBy(table.tasks, session, id));
      if (!before) fail(404, 'That task has gone.');
      await tx
        .update(table.tasks)
        .set(body)
        .where(ownedBy(table.tasks, session, id));

      const nextDate = getNextDate(body.dueDate, body.recurrence);
      if (body.status === 'done' && before.status !== 'done' && nextDate) {
        await tx
          .insert(table.tasks)
          .values({ ...body, sessionId: session.id, dueDate: nextDate, status: 'to_do' });
      }
    });
    return done;
  },
);

route(
  calendar,
  'delete',
  '/tasks/{id}',
  { tag, summary: 'Delete a health task', result: Done },
  async ({ db, session, id }) => {
    await db.delete(table.tasks).where(ownedBy(table.tasks, session, id));
    return done;
  },
);

route(
  calendar,
  'post',
  '/markers',
  { tag, summary: 'Add a medication or contraception change', body: MarkerInput, result: Created },
  async ({ db, session, body }) => {
    const [row] = await db
      .insert(table.markers)
      .values({ ...body, sessionId: session.id })
      .returning();
    return { id: row!.id };
  },
);

route(
  calendar,
  'put',
  '/markers/{id}',
  { tag, summary: 'Edit a change marker', body: MarkerInput, result: Done },
  async ({ db, session, id, body }) => {
    const rows = await db
      .update(table.markers)
      .set(body)
      .where(ownedBy(table.markers, session, id))
      .returning();
    if (rows.length === 0) fail(404, 'That change has gone.');
    return done;
  },
);

route(
  calendar,
  'delete',
  '/markers/{id}',
  { tag, summary: 'Delete a change marker', result: Done },
  async ({ db, session, id }) => {
    await db.delete(table.markers).where(ownedBy(table.markers, session, id));
    return done;
  },
);
