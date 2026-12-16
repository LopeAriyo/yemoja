import { z } from '@hono/zod-openapi';
import { CycleView, Insights } from '@yemoja/contract';

import { createRouter, route } from '../api';
import { OPTIONS } from '../content/options';
import { CYCLES_TO_LEARN_FROM, getPastCycles, getPhaseOn, PHASES } from '../domain/cycle';
import { getConnections } from '../domain/connections';
import { getCycleView } from '../domain/cycle-view';
import { getCycleBars, getCycleStats } from '../domain/trends';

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
