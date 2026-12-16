import { type CycleView, EnergyLevel, type Entry } from '@yemoja/contract';

import { isOneOf, OPTIONS } from '../content/options';
import { getCycle, getPastCycles, getPhaseBands } from './cycle';
import { addDays, range } from './dates';
import type { Dossier } from './dossier';
import { getHormones, PHASE_SUMMARIES } from './hormones';
import { getComparison, getHeadline, getMoodByDay, getScore } from './moods';
import { getTrends } from './trends';

const MOST_LOGGED_SHOWN = 3;
const LOW_ENERGY = new Set<EnergyLevel>(['fatigue', 'energy_low']);

interface Stretch {
  from: string;
  to: string;
}

/** The cycles to step back through, newest first. */
function getStretches({ periods, today }: Dossier): Stretch[] {
  const cycle = getCycle(periods, today);
  if (!cycle) return [];
  const past = getPastCycles(periods).map(({ startDate, nextStart }) => ({
    from: startDate,
    to: addDays(nextStart, -1),
  }));
  return [{ from: cycle.days[0]!.date, to: cycle.days.at(-1)!.date }, ...past.reverse()];
}

/** The options logged on each day, once each. */
export function getLoggedByDay(entries: Pick<Entry, 'date' | 'selections'>[]) {
  const logged = new Map<string, Set<string>>();
  for (const { date, selections } of entries) {
    const options = logged.get(date) ?? new Set();
    for (const { option } of selections) options.add(option);
    logged.set(date, options);
  }
  return logged;
}

/** The lowest wins, so a tired evening is not hidden by a good morning. */
const getEnergy = (options: Set<string> | undefined) =>
  EnergyLevel.options.find((level) => options?.has(level)) ?? null;

export function isLowEnergy(options: Set<string> | undefined): boolean {
  const energy = getEnergy(options);
  return energy !== null && LOW_ENERGY.has(energy);
}

function getMostLogged({ entries }: Dossier, { from, to }: Stretch): CycleView['mostLogged'] {
  const dates = new Map<string, Set<string>>();
  for (const { date, selections } of entries) {
    if (date < from || date > to) continue;
    for (const { option } of selections) {
      if (!isOneOf('mood', option)) dates.set(option, (dates.get(option) ?? new Set()).add(date));
    }
  }
  return [...dates]
    .map(([id, days]) => ({ id, label: OPTIONS.get(id)!.name, days: days.size }))
    .sort((a, b) => b.days - a.days || a.label.localeCompare(b.label))
    .slice(0, MOST_LOGGED_SHOWN);
}

/** Stepping back further than the first cycle stays on the first. Null before any period is logged. */
export function getCycleView(dossier: Dossier, back: number): CycleView | null {
  const { entries, periods, today } = dossier;
  const stretches = getStretches(dossier);
  const index = Math.min(back, stretches.length - 1);
  const stretch = stretches[index];
  if (!stretch) return null;
  const before = stretches[index + 1];

  const moodByDay = getMoodByDay(entries);
  const loggedByDay = getLoggedByDay(entries);
  const flowByDay = new Map(periods.flatMap(({ days }) => days).map(({ date, flow }) => [date, flow]));
  const scoresIn = ({ from, to }: Stretch) =>
    range(from, to).flatMap((date) => getScore(moodByDay.get(date) ?? null) ?? []);

  const dates = range(stretch.from, stretch.to);
  const bands = getPhaseBands(dates, periods);
  const ovulation = bands.find(({ phase }) => phase === 'Ovulation');
  const isCurrent = index === 0;
  return {
    ...stretch,
    today: isCurrent ? dates.indexOf(today) + 1 : null,
    headline: getHeadline(scoresIn(stretch)),
    comparison: getComparison(scoresIn(stretch), before ? scoresIn(before) : []),
    bands: bands.map((band) => ({ ...band, summary: PHASE_SUMMARIES[band.phase] })),
    hormones: ovulation ? getHormones(dates.length, (ovulation.from + ovulation.to) / 2) : [],
    days: dates.map((date) => {
      const mood = moodByDay.get(date) ?? null;
      const logged = loggedByDay.get(date);
      return {
        date,
        mood,
        score: getScore(mood),
        flow: flowByDay.get(date) ?? null,
        energy: getEnergy(logged),
        logged: [...(logged ?? [])]
          .filter((option) => !isOneOf('mood', option))
          .map((option) => OPTIONS.get(option)!.name),
        isFuture: date > today,
      };
    }),
    mostLogged: getMostLogged(dossier, stretch),
    trends: getTrends(
      dossier,
      dates.filter((date) => date <= today),
    ),
    hasEarlier: before !== undefined,
  };
}
