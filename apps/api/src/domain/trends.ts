import type { CycleBar, CycleStat, Trend } from '@yemoja/contract';

import { MEASURES } from '../content/options';
import { CYCLES_TO_LEARN_FROM, getAverages, getCycle, getPastCycles } from './cycle';
import { addDays, range } from './dates';
import type { Dossier } from './dossier';
import { getMoodByDay } from './moods';

/** What the NHS calls usual. Sources are in docs/clinical-sources.md. */
const USUAL_CYCLE = { min: 21, max: 35 };
const USUAL_PERIOD = { min: 2, max: 7 };
/**
 * FIGO's limits on the gap between the shortest and longest cycle. It gives
 * none under 18 or over 45, when cycles often vary.
 */
const USUAL_VARIATION = [
  { from: 18, to: 25, days: 9 },
  { from: 26, to: 41, days: 7 },
  { from: 42, to: 45, days: 9 },
];
const CYCLES_TO_VARY = 2;

const TREND_LABELS: Record<string, string> = {
  sleep_hours: 'Sleep',
  temperature: 'Temperature',
  weight: 'Weight',
};

/** Newest first, starting with the one in progress. */
export function getCycleBars({ periods, entries, today }: Dossier): CycleBar[] {
  const moodByDay = getMoodByDay(entries);
  const flowByDay = new Map(periods.flatMap(({ days }) => days).map(({ date, flow }) => [date, flow]));
  const getPeriodDays = (startDate: string, length: number) => {
    const dates = range(startDate, addDays(startDate, length - 1));
    return {
      flows: dates.map((date) => flowByDay.get(date) ?? null),
      moods: dates.map((date) => moodByDay.get(date) ?? null),
    };
  };

  const past = getPastCycles(periods).map(
    ({ startDate, nextStart, length, periodLength, ovulationDay }): CycleBar => ({
      startDate,
      endDate: addDays(nextStart, -1),
      length,
      periodLength,
      ovulationDay,
      ...getPeriodDays(startDate, periodLength),
      today: null,
    }),
  );
  const cycle = getCycle(periods, today);
  if (!cycle) return past.reverse();

  const daysIn = (phase: string) => cycle.days.filter((day) => day.phase === `${phase} Phase`);
  const startDate = cycle.days[0]!.date;
  const periodLength = daysIn('Menstrual').length;
  const ovulation = daysIn('Ovulation');
  return [
    {
      startDate,
      endDate: null,
      length: cycle.length,
      periodLength,
      ovulationDay: ovulation[Math.floor(ovulation.length / 2)]?.day ?? periodLength,
      ...getPeriodDays(startDate, periodLength),
      today: cycle.today,
    },
    ...past.reverse(),
  ];
}

/** The averages, how much cycles vary, and whether each is typical. */
export function getCycleStats({ periods, persona }: Dossier): CycleStat[] {
  const cycles = getPastCycles(periods).slice(-CYCLES_TO_LEARN_FROM);
  const averages = getAverages(periods);
  if (!averages.cycle || !averages.period) return [];

  const compare = (values: number[], { min, max }: typeof USUAL_CYCLE) => {
    const within = values.filter((value) => value >= min && value <= max).length;
    return {
      note: `${within} of your last ${values.length} ${within === 1 ? 'was' : 'were'} ${min} to ${max} days`,
      isTypical: within === values.length,
    };
  };
  const lengths = cycles.map(({ length }) => length);
  const shortest = Math.min(...lengths);
  const longest = Math.max(...lengths);
  const limit = USUAL_VARIATION.find(({ from, to }) => persona.age >= from && persona.age <= to)?.days;

  return [
    { id: 'cycle', label: 'Average cycle length', days: averages.cycle, ...compare(lengths, USUAL_CYCLE) },
    ...(cycles.length < CYCLES_TO_VARY
      ? []
      : [
          {
            id: 'variation' as const,
            label: 'Cycle variation',
            days: longest - shortest,
            note: `Your shortest was ${shortest} days and your longest ${longest}${limit ? `. Up to ${limit} days apart is typical at your age` : ''}`,
            isTypical: limit ? longest - shortest <= limit : null,
          },
        ]),
    {
      id: 'period',
      label: 'Average period length',
      days: averages.period,
      ...compare(
        cycles.map(({ periodLength }) => periodLength),
        USUAL_PERIOD,
      ),
    },
  ];
}

/** Only measures logged on these dates. Says what was logged, never whether it is good. */
export function getTrends({ entries }: Dossier, dates: string[]): Trend[] {
  return [...MEASURES.values()].flatMap(({ id, unit }) => {
    const byDay = new Map(
      entries.flatMap(({ date, measures }) => {
        const value = measures[id];
        return value === undefined ? [] : [[date, value] as const];
      }),
    );
    const days = dates.map((date) => ({ date, value: byDay.get(date) ?? null }));
    const values = days.flatMap(({ value }) => (value === null ? [] : [value]));
    if (values.length === 0) return [];
    const average = Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
    return [
      {
        id,
        unit,
        label: TREND_LABELS[id] ?? id,
        // An average night means something. An average weight or temperature does not.
        summary:
          id === 'sleep_hours'
            ? `${average} hours on average`
            : `Last logged ${values.at(-1)}${unit === '°C' ? '' : ' '}${unit}`,
        days,
      },
    ];
  });
}
