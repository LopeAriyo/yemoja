import { z } from '@hono/zod-openapi';
import { CycleView, Insights, Report, ReportInput } from '@yemoja/contract';
import { desc, eq } from 'drizzle-orm';

import { createRouter, done, Done, fail, route } from '../api';
import { OPTIONS } from '../content/options';
import * as table from '../db/schema';
import { CYCLES_TO_LEARN_FROM, getPastCycles, getPhaseOn, PHASES } from '../domain/cycle';
import { getConnections } from '../domain/connections';
import { getCycleView } from '../domain/cycle-view';
import { buildReport, renderReport } from '../domain/report';
import { getCycleBars, getCycleStats } from '../domain/trends';
import { ownedBy } from '../store';

export const insights = createRouter();
const tag = 'Insights';
const SYMPTOMS_SHOWN = 6;

route(
  insights,
  'get',
  '/insights',
  { tag, summary: 'Trends, patterns and their evidence', result: Insights },
  async ({ getDossier }) => {
    const dossier = await getDossier();
    const { periods, entries, patterns, mutedPatterns, today } = dossier;
    const past = getPastCycles(periods).slice(-CYCLES_TO_LEARN_FROM);
    const symptomsFrom = past[0]?.startDate ?? periods[0]?.startDate ?? today;
    const phaseOf = new Map(entries.map(({ date }) => [date, getPhaseOn(date, periods)]));

    return {
      stats: getCycleStats(dossier),
      statCycles: past.length,
      connections: getConnections(dossier),
      cycles: getCycleBars(dossier),
      phases: [...PHASES],
      symptomsFrom,
      symptoms: [...OPTIONS.values()]
        .filter(({ isSymptom }) => isSymptom)
        .map(({ id, name: label }) => {
          const dates = new Set(
            entries
              .filter(
                ({ date, selections }) =>
                  date >= symptomsFrom && selections.some(({ option }) => option === id),
              )
              .map(({ date }) => date),
          );
          return {
            id,
            label,
            counts: PHASES.map((phase) => [...dates].filter((date) => phaseOf.get(date) === phase).length),
          };
        })
        .filter(({ counts }) => counts.some((count) => count > 0))
        .sort((a, b) => Math.max(...b.counts) - Math.max(...a.counts))
        .slice(0, SYMPTOMS_SHOWN),
      patterns: patterns.map(({ key, title, evidence, cycles: hits }) => ({
        key,
        title,
        evidence,
        cycles: hits,
        isMuted: mutedPatterns.has(key),
      })),
    };
  },
);

route(
  insights,
  'get',
  '/insights/cycle',
  {
    tag,
    summary: 'One cycle day by day. Null before any period is logged',
    query: z.object({
      back: z.coerce
        .number()
        .int()
        .min(0)
        .max(520)
        .default(0)
        .openapi({ description: 'How many cycles to step back' }),
    }),
    result: CycleView.nullable(),
  },
  async ({ query, getDossier }) => getCycleView(await getDossier(), Number(query.back)),
);

const ReportSummary = Report.pick({ id: true, from: true, to: true, title: true });

route(
  insights,
  'get',
  '/reports',
  { tag, summary: 'Saved doctor reports', result: z.array(ReportSummary) },
  async ({ db, session, getDossier }) => {
    const { persona } = await getDossier();
    const rows = await db
      .select()
      .from(table.reports)
      .where(eq(table.reports.sessionId, session.id))
      .orderBy(desc(table.reports.createdAt));
    return rows.map(({ id, from, to }) => ({
      id,
      from,
      to,
      title: `${persona.name}’s cycle and symptom report`,
    }));
  },
);

function checkReport({ from, to }: ReportInput, today: string) {
  if (to < from) fail(422, 'The end date needs to be after the start date.');
  if (from > today) fail(422, 'Those dates haven’t happened yet.');
}

route(
  insights,
  'post',
  '/reports',
  { tag, summary: 'Create a doctor report', body: ReportInput, result: Report },
  async ({ db, session, body, getDossier }) => {
    const dossier = await getDossier();
    checkReport(body, dossier.today);
    const [row] = await db
      .insert(table.reports)
      .values({ ...body, sessionId: session.id })
      .returning();
    return buildReport({ ...body, id: row!.id }, dossier);
  },
);

type Loader = Pick<Parameters<Parameters<typeof route>[4]>[0], 'db' | 'session' | 'id' | 'getDossier'>;

export async function getReport({ db, session, id, getDossier }: Loader) {
  const [row] = await db
    .select()
    .from(table.reports)
    .where(ownedBy(table.reports, session, id));
  if (!row) fail(404, 'That report has gone.');
  return buildReport({ id: row.id, from: row.from, to: row.to, sections: row.sections }, await getDossier());
}

route(
  insights,
  'get',
  '/reports/{id}',
  { tag, summary: 'Preview a doctor report', result: Report },
  getReport,
);

route(
  insights,
  'put',
  '/reports/{id}',
  { tag, summary: 'Adjust a report before exporting', body: ReportInput, result: Report },
  async (request) => {
    const { db, session, id, body, getDossier } = request;
    checkReport(body, (await getDossier()).today);
    await db
      .update(table.reports)
      .set(body)
      .where(ownedBy(table.reports, session, id));
    return getReport(request);
  },
);

route(
  insights,
  'delete',
  '/reports/{id}',
  { tag, summary: 'Delete a report', result: Done },
  async ({ db, session, id }) => {
    await db.delete(table.reports).where(ownedBy(table.reports, session, id));
    return done;
  },
);

export { renderReport };
