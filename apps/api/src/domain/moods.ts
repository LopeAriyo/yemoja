import type { Entry } from '@yemoja/contract';

import { isOneOf } from '../content/options';

/** Averages closer than this count as much the same. */
const CLEAR_DIFFERENCE = 0.4;
const MOODS_TO_COMPARE = 2;
const HIGH = 4;
const LOW = 2;

/**
 * Only used to place a mood up or down the chart. The number is never shown,
 * because nobody should be told their day was a 2 out of 5.
 */
const SCORES: Record<string, number> = {
  mood_great: 5,
  mood_excited: 5,
  mood_grateful: 5,
  mood_confident: 4,
  mood_good: 4,
  mood_okay: 3,
  mood_indifferent: 3,
  mood_sensitive: 2,
  mood_insecure: 2,
  mood_irritable: 2,
  mood_anxious: 2,
  mood_sad: 1,
  mood_angry: 1,
};

export const getScore = (mood: string | null) => (mood === null ? null : (SCORES[mood] ?? null));
export const isLowMood = (mood: string | undefined) => (getScore(mood ?? null) ?? HIGH) <= LOW;

/** A day shows one mood, the latest. Entries arrive newest first. */
export function getMoodByDay(entries: Pick<Entry, 'date' | 'selections'>[]) {
  const moods = new Map<string, string>();
  for (const { date, selections } of entries) {
    const mood = selections.find(({ option }) => isOneOf('mood', option));
    if (mood && !moods.has(date)) moods.set(date, mood.option);
  }
  return moods;
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** Says what most days were, and never says most when it was not. */
export function getHeadline(scores: number[]): string {
  if (scores.length === 0) return 'No moods yet';
  const most = scores.length / 2;
  if (scores.filter((score) => score >= HIGH).length > most) return 'Mostly bright';
  if (scores.filter((score) => score <= LOW).length > most) return 'Mostly low';
  return 'A bit of everything';
}

export function getComparison(scores: number[], previous: number[]): string {
  if (Math.min(scores.length, previous.length) < MOODS_TO_COMPARE)
    return 'Log a few more moods and I can compare them';
  const difference = mean(scores) - mean(previous);
  if (Math.abs(difference) < CLEAR_DIFFERENCE) return 'Much the same as the cycle before';
  return `${difference > 0 ? 'Brighter' : 'Lower'} than the cycle before`;
}
