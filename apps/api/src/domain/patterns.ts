import type { Entry, Pattern, Period } from '@yemoja/contract';

import { OPTIONS } from '../content/options';
import { getPastCycles, type PastCycle } from './cycle';
import { addDays } from './dates';

/** The same symptom, in the same window, in at least 3 of the last 5 cycles. */
const CYCLES_CHECKED = 5;
const CYCLES_NEEDED = 3;

type LoggedDay = Pick<Entry, 'date' | 'selections'>;

/** Each window is measured from a period that really started, never a guess. */
const WINDOWS = [
  {
    id: 'before',
    title: 'before your period',
    evidence: 'in the 5 days before your period',
    from: ({ nextStart }: PastCycle) => addDays(nextStart, -5),
    to: ({ nextStart }: PastCycle) => addDays(nextStart, -1),
  },
  {
    id: 'during',
    title: 'during your period',
    evidence: 'in the first 5 days of your period',
    from: ({ startDate }: PastCycle) => startDate,
    to: ({ startDate }: PastCycle) => addDays(startDate, 4),
  },
  {
    id: 'middle',
    title: 'in the middle of your cycle',
    evidence: 'between 12 and 16 days before your period',
    from: ({ nextStart }: PastCycle) => addDays(nextStart, -16),
    to: ({ nextStart }: PastCycle) => addDays(nextStart, -12),
  },
] as const;

export type WindowId = (typeof WINDOWS)[number]['id'];

export interface DetectedPattern extends Omit<Pattern, 'isMuted'> {
  symptom: string;
  label: string;
  window: WindowId;
}

export function detectPatterns(periods: Period[], entries: LoggedDay[]): DetectedPattern[] {
  const cycles = getPastCycles(periods)
    .filter((cycle) => entries.some(({ date }) => date >= cycle.startDate && date < cycle.nextStart))
    .slice(-CYCLES_CHECKED);
  if (cycles.length < CYCLES_NEEDED) return [];

  const patterns: DetectedPattern[] = [];
  for (const { id, name: label, isSymptom } of OPTIONS.values()) {
    if (!isSymptom) continue;
    const dates = new Set(
      entries
        .filter(({ selections }) => selections.some(({ option }) => option === id))
        .map(({ date }) => date),
    );

    const candidates = WINDOWS.map((window) => ({
      window,
      hits: cycles
        .map((cycle) => ({
          startDate: cycle.startDate,
          dates: [...dates].filter((date) => date >= window.from(cycle) && date <= window.to(cycle)).sort(),
        }))
        .filter((cycle) => cycle.dates.length > 0),
    })).filter(({ hits }) => hits.length >= CYCLES_NEEDED);

    // One symptom can qualify in two windows. Show where it is strongest.
    const days = ({ hits }: (typeof candidates)[number]) =>
      hits.reduce((sum, hit) => sum + hit.dates.length, 0);
    const best = candidates.sort((a, b) => b.hits.length - a.hits.length || days(b) - days(a))[0];
    if (!best) continue;

    patterns.push({
      key: `${id}:${best.window.id}`,
      symptom: id,
      label,
      window: best.window.id,
      title: `${label} ${best.window.title}`,
      evidence: `Logged in ${best.hits.length} of your last ${cycles.length} cycles, ${best.window.evidence}`,
      cycles: best.hits,
    });
  }
  return patterns.sort((a, b) => b.cycles.length - a.cycles.length);
}
