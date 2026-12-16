import type { Connection } from '@yemoja/contract';

import { OPTIONS } from '../content/options';
import { getPastCycles, type PastCycle } from './cycle';
import { getLoggedByDay, isLowEnergy } from './cycle-view';
import { addDays, daysBetween, range } from './dates';
import type { Dossier } from './dossier';
import { getMoodByDay, isLowMood } from './moods';

/** The same bar as a pattern, so one bad month never reads as a sign of something. */
const CYCLES_CHECKED = 5;
const CYCLES_NEEDED = 3;
const DAYS_BEFORE = 5;
/** One heavy day is common. Two or more is what this treats as a heavy period. */
const HEAVY_DAYS = 2;

const NHS_PMS = {
  label: 'Read about PMS on the NHS website',
  url: 'https://www.nhs.uk/conditions/pre-menstrual-syndrome/',
};
const NHS_HEAVY = {
  label: 'Read about heavy periods on the NHS website',
  url: 'https://www.nhs.uk/conditions/heavy-periods/',
};

interface Hit {
  cycle: PastCycle;
  dates: string[];
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/** The thing logged on the most days, such as irritable. */
function getMostCommon(moods: string[]): string {
  const counts = new Map<string, number>();
  for (const mood of moods) counts.set(mood, (counts.get(mood) ?? 0) + 1);
  const [mood] = [...counts].sort(([, a], [, b]) => b - a)[0]!;
  return OPTIONS.get(mood)!.label.toLowerCase();
}

/**
 * Moods, energy and bleeding that line up across cycles. It names what they
 * can be a sign of and where to read more, and never says that someone has it.
 * The wording follows the NHS pages it links to.
 */
export function getConnections({ periods, entries }: Dossier): Connection[] {
  const past = getPastCycles(periods);
  const cycles = past.slice(-CYCLES_CHECKED);
  if (cycles.length < CYCLES_NEEDED) return [];

  const moodByDay = getMoodByDay(entries);
  const loggedByDay = getLoggedByDay(entries);
  const flowByDay = new Map(periods.flatMap(({ days }) => days).map(({ date, flow }) => [date, flow]));
  const periodDays = ({ startDate, periodLength }: PastCycle) =>
    range(startDate, addDays(startDate, periodLength - 1));
  const isHeavy = (cycle: PastCycle) =>
    periodDays(cycle).filter((date) => flowByDay.get(date)?.endsWith('heavy')).length >= HEAVY_DAYS;

  const find = (getDates: (cycle: PastCycle) => string[], test: (date: string) => boolean): Hit[] =>
    cycles
      .map((cycle) => ({ cycle, dates: getDates(cycle).filter(test) }))
      .filter(({ dates }) => dates.length > 0);
  const hasLowMood = (date: string) => isLowMood(moodByDay.get(date));
  const hasLowEnergy = (date: string) => isLowEnergy(loggedByDay.get(date));
  const moodsOf = (hits: Hit[]) => hits.flatMap(({ dates }) => dates).map((date) => moodByDay.get(date)!);
  const exampleOf = (hits: Hit[]) => {
    const { cycle, dates } = hits.at(-1)!;
    // The cycle in progress is 0, so the last full one is 1.
    return { back: past.length - past.indexOf(cycle), day: daysBetween(cycle.startDate, dates[0]!) + 1 };
  };

  const connections: Connection[] = [];

  const before = find(
    ({ nextStart }) => range(addDays(nextStart, -DAYS_BEFORE), addDays(nextStart, -1)),
    hasLowMood,
  );
  if (before.length >= CYCLES_NEEDED) {
    connections.push({
      id: 'mood_before',
      title: 'Harder moods before your period',
      evidence: `You logged one in the ${DAYS_BEFORE} days before ${before.length} of your last ${cycles.length} periods, most often ${getMostCommon(moodsOf(before))}.`,
      explanation:
        'Feeling low, anxious or irritable before a period can be a sign of PMS. If it’s bad enough to get in the way of work, friends or relationships, it could be a sign of PMDD, and a GP can help.',
      source: NHS_PMS,
      example: exampleOf(before),
    });
  }

  const tired = find((cycle) => (isHeavy(cycle) ? periodDays(cycle) : []), hasLowEnergy);
  if (tired.length >= CYCLES_NEEDED) {
    connections.push({
      id: 'energy_heavy',
      title: 'Low energy when you bleed heavily',
      evidence: `You logged low energy during ${tired.length} of your last ${cycles.length} periods, and each had ${HEAVY_DAYS} or more heavy days.`,
      explanation:
        'Losing a lot of blood can lower your iron, and low iron can leave you tired. If you feel tired a lot, a GP can check your iron with a blood test.',
      source: NHS_HEAVY,
      example: exampleOf(tired),
    });
  }

  const during = find(periodDays, hasLowMood);
  if (during.length >= CYCLES_NEEDED) {
    const days = during.flatMap(({ dates }) => dates);
    const tiredToo = days.filter(hasLowEnergy).length;
    const isMostlyHeavy = during.filter(({ cycle }) => isHeavy(cycle)).length >= CYCLES_NEEDED;
    connections.push({
      id: 'mood_during',
      title: 'Harder moods during your period',
      evidence: `You logged one during ${during.length} of your last ${cycles.length} periods, most often ${getMostCommon(moodsOf(during))}.${tiredToo ? ` You had low energy on ${tiredToo} of those ${plural(days.length, 'day')}.` : ''}`,
      explanation:
        isMostlyHeavy && tiredToo
          ? 'Your bleeding was heavy too, which can leave you tired and may be part of why you felt this way. A GP can look into heavy periods with you.'
          : 'Moods linked to PMS usually lift once a period starts. If yours don’t, it’s worth telling a GP.',
      source: isMostlyHeavy && tiredToo ? NHS_HEAVY : NHS_PMS,
      example: exampleOf(during),
    });
  }
  return connections;
}
