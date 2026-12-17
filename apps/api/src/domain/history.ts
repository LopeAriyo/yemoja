import type { DayLog, Flow, Task } from '@yemoja/contract';

import { isOneOf, OPTIONS } from '../content/options';
import { formatDay } from './dates';
import type { Dossier } from './dossier';

const FLOW_WORDS: Record<Flow, string> = {
  light: 'Light',
  medium: 'Medium',
  heavy: 'Heavy',
  super_heavy: 'Super heavy',
};
const COLLECTION_WORDS = {
  pad: 'Pad',
  tampon: 'Tampon',
  cup: 'Menstrual cup',
  period_underwear: 'Period underwear',
  disc: 'Disc',
} as const;

/** Every word typed has to be found, in any order. No search matches everything. */
function matches(search: string | undefined, text: (string | null | undefined)[]): boolean {
  const haystack = text.join(' ').toLowerCase();
  return (search ?? '')
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

function getTitle(flow: string | undefined, mood: string | null | undefined): string {
  if (!mood) return flow ?? 'Journal';
  return flow ? `${flow}, ${mood.toLowerCase()}` : mood;
}

/** One card for each past day, however many places it was logged in. */
export function getHistory({ periods, entries, markers, today }: Dossier, search?: string): DayLog[] {
  const tracked = new Map(periods.flatMap(({ days }) => days).map((day) => [day.date, day]));
  const dates = new Set([
    ...tracked.keys(),
    ...entries.map(({ date }) => date),
    ...markers.map(({ date }) => date),
  ]);

  return [...dates]
    .filter((date) => date <= today)
    .sort((a, b) => b.localeCompare(a))
    .flatMap((date) => {
      const day = tracked.get(date);
      const written = entries.filter((entry) => entry.date === date);
      const changes = markers.filter((marker) => marker.date === date);
      const selections = written.flatMap((entry) => entry.selections.map(({ option }) => option));
      const mood = selections.find((option) => isOneOf('mood', option)) ?? null;
      const moodLabel = mood && OPTIONS.get(mood)?.name;
      const flow = day && `${FLOW_WORDS[day.flow]} flow`;
      const details = [
        ...(day?.collections.map((collection) => COLLECTION_WORDS[collection]) ?? []),
        ...(day?.clots ? ['Blood clots'] : []),
        ...new Set(written.flatMap(({ tags }) => tags)),
        ...changes.map(({ action, name }) => `${action === 'start' ? 'Started' : 'Stopped'} ${name}`),
        ...written.flatMap(({ note }) => note || []),
      ];
      const isFound = matches(search, [
        flow,
        moodLabel,
        ...details,
        formatDay(date),
        // People search in their own words, so "spots" finds acne.
        ...selections.flatMap((option) => OPTIONS.get(option)?.words ?? []),
        ...written.flatMap(({ journalName, voice }) => [journalName, voice?.transcript]),
      ]);
      if (!isFound) return [];
      return {
        date,
        flow: day?.flow ?? null,
        mood,
        title: getTitle(flow, moodLabel),
        details,
        hasTyped: written.some(({ voice }) => !voice),
        hasVoice: written.some(({ voice }) => voice),
      };
    });
}

/** Anything overdue stays here until it is done, so it cannot get lost. */
export const getUpcoming = ({ tasks }: Dossier, search?: string): Task[] =>
  tasks.filter(
    ({ status, title, type, notes, dueDate }) =>
      status !== 'done' && matches(search, [title, type.replaceAll('_', ' '), notes, formatDay(dueDate)]),
  );
