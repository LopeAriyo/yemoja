import type { Cycle, Period, Prediction } from '@yemoja/contract';

import { addDays, daysBetween, formatDay } from './dates';

/**
 * Ovulation is counted back from the end because the luteal phase is the
 * steady part, about 14 days, while the first half is what varies.
 */
const LUTEAL_DAYS = 14;
/** Cycles that differ by more than this get a range instead of a date. */
const IRREGULAR_SPREAD = 7;
/** Used only until a first full cycle has been logged. */
const DEFAULT_CYCLE = 28;
const DEFAULT_PERIOD = 5;
export const CYCLES_TO_LEARN_FROM = 6;

export const PHASES = ['Menstrual', 'Follicular', 'Ovulation', 'Luteal'] as const;
export type Phase = (typeof PHASES)[number];

export interface PastCycle {
  startDate: string;
  /** The day the next period started. */
  nextStart: string;
  length: number;
  periodLength: number;
  /** An estimate. */
  ovulationDay: number;
}

const mean = (values: number[]) => Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);

const byStart = (periods: Period[]) => [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate));

const ovulationOf = (length: number, periodLength: number) =>
  Math.max(periodLength + 2, length - LUTEAL_DAYS);

/** A period nobody closed ends on the last day that was logged. */
export const getLastDay = ({ startDate, endDate, days }: Period) => endDate ?? days.at(-1)?.date ?? startDate;

/** Full cycles, oldest first. The one in progress is not among them. */
export function getPastCycles(periods: Period[]): PastCycle[] {
  const sorted = byStart(periods);
  return sorted.slice(0, -1).map((period, index) => {
    const nextStart = sorted[index + 1]!.startDate;
    const length = daysBetween(period.startDate, nextStart);
    const periodLength = daysBetween(period.startDate, getLastDay(period)) + 1;
    return {
      startDate: period.startDate,
      nextStart,
      length,
      periodLength,
      ovulationDay: ovulationOf(length, periodLength),
    };
  });
}

export function getAverages(periods: Period[]) {
  const cycles = getPastCycles(periods).slice(-CYCLES_TO_LEARN_FROM);
  return {
    cycle: cycles.length ? mean(cycles.map(({ length }) => length)) : null,
    period: cycles.length ? mean(cycles.map(({ periodLength }) => periodLength)) : null,
  };
}

export function getPrediction(periods: Period[]): Prediction | null {
  const last = byStart(periods).at(-1);
  if (!last) return null;

  const lengths = getPastCycles(periods)
    .slice(-CYCLES_TO_LEARN_FROM)
    .map(({ length }) => length);
  const shortest = Math.min(...lengths);
  const longest = Math.max(...lengths);
  const average = lengths.length ? mean(lengths) : DEFAULT_CYCLE;
  const isIrregular = lengths.length > 1 && longest - shortest > IRREGULAR_SPREAD;

  const likelyStart = addDays(last.startDate, average);
  const periodLength = getAverages(periods).period ?? DEFAULT_PERIOD;
  const earliest = addDays(last.startDate, isIrregular ? shortest : average);
  const latest = addDays(last.startDate, isIrregular ? longest : average);
  return {
    earliest,
    latest,
    likelyStart,
    likelyEnd: addDays(likelyStart, periodLength - 1),
    label: isIrregular ? `between ${formatDay(earliest)} and ${formatDay(latest)}` : formatDay(earliest),
  };
}

const CYCLES_AHEAD = 3;

/**
 * The next few likely periods. Only the first can be late, and once it is, it
 * moves to today and the rest follow it.
 */
export function getPredictedPeriods(periods: Period[], today: string) {
  const next = getPrediction(periods);
  if (!next) return [];
  const lateBy = Math.max(0, daysBetween(next.likelyStart, today));
  const cycle = getAverages(periods).cycle ?? DEFAULT_CYCLE;
  return Array.from({ length: CYCLES_AHEAD }, (_, index) => ({
    startDate: addDays(next.likelyStart, lateBy + index * cycle),
    endDate: addDays(next.likelyEnd, lateBy + index * cycle),
  }));
}

export function getPhase(day: number, periodLength: number, ovulationDay: number): Phase {
  if (day <= periodLength) return 'Menstrual';
  if (Math.abs(day - ovulationDay) <= 1) return 'Ovulation';
  return day < ovulationDay ? 'Follicular' : 'Luteal';
}

/** The phase of any logged day, using the cycle's real length once it is known. */
export function getPhaseOn(date: string, periods: Period[]): Phase | null {
  const started = byStart(periods).filter(({ startDate }) => startDate <= date);
  const period = started.at(-1);
  if (!period) return null;

  const past = getPastCycles(periods).find(({ startDate }) => startDate === period.startDate);
  const averages = getAverages(periods);
  const periodLength = past?.periodLength ?? averages.period ?? DEFAULT_PERIOD;
  const length = past?.length ?? averages.cycle ?? DEFAULT_CYCLE;
  return getPhase(daysBetween(period.startDate, date) + 1, periodLength, ovulationOf(length, periodLength));
}

/** Runs of the same phase, counted in days from the start of the stretch. */
export function getPhaseBands(dates: string[], periods: Period[]) {
  const bands: { phase: Phase; from: number; to: number }[] = [];
  dates.forEach((date, index) => {
    const phase = getPhaseOn(date, periods);
    if (!phase) return;
    const last = bands.at(-1);
    if (last?.phase === phase) last.to = index + 1;
    else bands.push({ phase, from: index + 1, to: index + 1 });
  });
  return bands;
}

export function getCycleDay(date: string, periods: Period[]): number | null {
  const period = byStart(periods)
    .filter(({ startDate }) => startDate <= date)
    .at(-1);
  return period ? daysBetween(period.startDate, date) + 1 : null;
}

const plural = (count: number) => (count === 1 ? '1 day' : `${count} days`);

function getStatus(date: string, periodEnd: string, { earliest, latest }: Prediction): string {
  const daysLeft = daysBetween(date, periodEnd);
  if (daysLeft === 0) return 'Period ends today';
  if (daysLeft === 1) return 'Period ends tomorrow';
  if (daysLeft > 1) return `Period ends in ${daysLeft} days`;

  const soonest = daysBetween(date, earliest);
  const furthest = daysBetween(date, latest);
  if (furthest < 0) return `Period is ${plural(-furthest)} late`;
  if (earliest !== latest) {
    if (furthest === 0) return 'Period could start today';
    return soonest > 0
      ? `Period could start in ${soonest} to ${furthest} days`
      : `Period could start within ${plural(furthest)}`;
  }
  if (soonest === 0) return 'Period starts today';
  return soonest === 1 ? 'Period starts tomorrow' : `Period starts in ${soonest} days`;
}

/** The cycle in progress, day by day. It grows past the estimate when late. */
export function getCycle(periods: Period[], today: string): Cycle | null {
  const period = byStart(periods)
    .filter(({ startDate }) => startDate <= today)
    .at(-1);
  const prediction = getPrediction(periods);
  if (!period || !prediction) return null;

  const averages = getAverages(periods);
  const currentDay = daysBetween(period.startDate, today) + 1;
  const length = Math.max(daysBetween(period.startDate, prediction.latest), currentDay);
  const usualLength = averages.cycle ?? DEFAULT_CYCLE;
  // A period still going is expected to last as long as usual, or until today.
  const periodLength = period.endDate
    ? daysBetween(period.startDate, period.endDate) + 1
    : Math.max(averages.period ?? DEFAULT_PERIOD, Math.min(currentDay, 10));
  const periodEnd = addDays(period.startDate, periodLength - 1);
  const flows = new Map(period.days.map(({ date, flow }) => [date, flow]));

  return {
    today: currentDay,
    length,
    prediction,
    days: Array.from({ length }, (_, index) => {
      const date = addDays(period.startDate, index);
      return {
        day: index + 1,
        date,
        phase: `${getPhase(index + 1, periodLength, ovulationOf(usualLength, periodLength))} Phase`,
        status: getStatus(date, periodEnd, prediction),
        flow: flows.get(date) ?? null,
      };
    }),
  };
}
