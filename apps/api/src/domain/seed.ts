import type {
  Collection,
  EntryInput,
  Flow,
  MarkerInput,
  PeriodInput,
  Selection,
  TaskInput,
} from '@yemoja/contract';

import { isOneOf } from '../content/options';
import type { PersonaConfig } from '../content/personas';
import { SCRIPTS } from '../content/scripts';
import { getPastCycles } from './cycle';
import { addDays, weekday } from './dates';
import { parseTranscript } from './voice';

export interface SeedData {
  periods: PeriodInput[];
  entries: EntryInput[];
  tasks: TaskInput[];
  markers: MarkerInput[];
}

/** Clinics are shut at the weekend, so those appointments move to Monday. */
function toClinicDay(date: string): string {
  const day = weekday(date);
  if (day === 6) return addDays(date, 2);
  return day === 0 ? addDays(date, 1) : date;
}

type Random = () => number;

const EVERYDAY_MOODS = [
  'mood_great',
  'mood_good',
  'mood_good',
  'mood_good',
  'mood_okay',
  'mood_okay',
  'mood_okay',
  'mood_grateful',
  'mood_excited',
  'mood_confident',
  'mood_indifferent',
];

/** The same text always gives the same run of numbers. */
function createRandom(text: string): Random {
  let state = 2166136261;
  for (const character of text) state = Math.imul(state ^ character.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: Random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other]!, result[index]!];
  }
  return result;
}

const pick = <T>(items: T[], random: Random): T => items[Math.floor(random() * items.length)]!;

function createPeriod(startDate: string, persona: PersonaConfig, today: string, random: Random): PeriodInput {
  const length = persona.periodLength + pick([0, 0, 0, 1], random);
  const lastDay = addDays(startDate, length - 1);
  const isOver = lastDay < today;
  const curve: Flow[] = persona.isHeavy
    ? ['medium', 'super_heavy', 'heavy', 'heavy', 'medium', 'light', 'light']
    : ['medium', 'heavy', 'medium', 'medium', 'light', 'light', 'light'];
  const collection = pick<Collection[]>(
    [['pad'], ['tampon'], ['tampon', 'pad'], ['cup'], ['period_underwear']],
    random,
  );

  return {
    startDate,
    endDate: isOver ? lastDay : null,
    days: Array.from({ length }, (_, index) => ({
      date: addDays(startDate, index),
      flow: curve[index] ?? 'light',
      collections: collection,
      clots: persona.isHeavy && !!curve[index]?.endsWith('heavy') && random() > 0.4,
    })).filter(({ date }) => date <= today),
  };
}

/**
 * About six months of a persona's life, ending today. The persona and the
 * month decide every choice, so she looks the same all month and shifts a
 * little the next. Today always falls on her anchor day.
 */
export function createSeed(persona: PersonaConfig, today: string): SeedData {
  const random = createRandom(`${persona.id}:${today.slice(0, 7)}`);

  const currentStart = addDays(today, 1 - persona.anchorDay);
  const starts = [currentStart];
  const lengths = persona.isInOrder
    ? [...persona.cycleLengths].reverse()
    : shuffle(persona.cycleLengths, random);
  for (const length of lengths) starts.unshift(addDays(starts[0]!, -length));
  const periods = starts.map((start) => createPeriod(start, persona, today, random));
  const cycles = getPastCycles(periods.map((period) => ({ ...period, id: period.startDate })));

  const logs = new Map<string, EntryInput>();
  const log = (date: string, journalId: string, selections: Selection[]) => {
    const key = `${date}:${journalId}`;
    const entry = logs.get(key) ?? {
      date,
      journalId,
      selections: [],
      measures: {},
      moment: null,
      note: '',
      voice: null,
    };
    for (const selection of selections) {
      const isRepeat = entry.selections.some(({ option }) => option === selection.option);
      // A day has one mood and one energy level, and the first logged is the one that matters.
      const isTaken = ['mood', 'energy'].some(
        (group) =>
          isOneOf(group, selection.option) && entry.selections.some(({ option }) => isOneOf(group, option)),
      );
      if (!isRepeat && !isTaken) entry.selections.push(selection);
    }
    logs.set(key, entry);
    return entry;
  };
  const choose = (option: string, details: Record<string, string> = {}): Selection => ({ option, details });

  for (const signature of persona.signatures) {
    const recent = cycles.slice(-5);
    const chosen = persona.isInOrder
      ? recent.slice(-signature.cycles)
      : shuffle(recent, random).slice(0, signature.cycles);
    for (const cycle of chosen) {
      const offsets = [0, 1, 2, 3, 4];
      const first =
        signature.window === 'before'
          ? addDays(cycle.nextStart, -5)
          : signature.window === 'middle'
            ? addDays(cycle.nextStart, -16)
            : cycle.startDate;
      for (const offset of signature.on ?? shuffle(offsets, random).slice(0, signature.days)) {
        log(addDays(first, offset), signature.journalId, [choose(signature.option, signature.details)]);
      }
    }
  }

  // Everyday check-ins fill in around them. None land on today, so it is free.
  for (let date = starts[0]!; date < today; date = addDays(date, 1)) {
    if (random() > 0.5) continue;
    const entry = log(date, 'general', [
      choose(pick(EVERYDAY_MOODS, random)),
      choose(pick(['energy_high', 'energy_steady', 'energy_steady', 'energy_low'], random)),
      ...(random() > 0.5
        ? [choose(pick(['sleep_refreshed', 'sleep_refreshed', 'sleep_restless', 'sleep_dreams'], random))]
        : []),
      ...(random() > 0.6
        ? [
            choose(pick(['activity_walk', 'activity_yoga', 'activity_run', 'activity_swim'], random), {
              duration: 'medium',
            }),
          ]
        : []),
      ...(random() > 0.6 ? [choose(pick(['meals_regular', 'hydrated', 'caffeine'], random))] : []),
      ...(random() > 0.6
        ? [choose(pick(['mind_calm', 'mind_focused', 'mind_distracted', 'mind_productive'], random))]
        : []),
    ]);
    entry.measures = { sleep_hours: pick([6, 6.5, 7, 7.5, 7.5, 8, 8.5], random) };
    const { temperature, weight } = persona.measures ?? {};
    if (temperature) {
      // It rises by a few tenths of a degree after ovulation, and drops with the next period.
      const next = cycles.find(
        ({ startDate, nextStart }) => date >= startDate && date < nextStart,
      )?.nextStart;
      const isAfterOvulation = next !== undefined && date >= addDays(next, -13);
      entry.measures.temperature = pick(
        isAfterOvulation ? [36.65, 36.7, 36.75, 36.8] : [36.3, 36.35, 36.4, 36.45],
        random,
      );
    }
    if (weight && random() > 0.7)
      entry.measures.weight = Math.round((weight + random() * 1.6 - 0.8) * 10) / 10;
  }

  for (const { daysAgo, text, journalId, selections } of persona.notes) {
    log(addDays(today, -daysAgo), journalId, selections).note = text;
  }
  const script = SCRIPTS.find(({ id }) => id === persona.voiceNote.scriptId)!;
  log(
    addDays(today, -persona.voiceNote.daysAgo),
    script.journalId,
    parseTranscript(script.text, script.journalId).selections,
  ).voice = { transcript: script.text, scriptId: script.id };

  return {
    periods,
    entries: [...logs.values()],
    tasks: persona.tasks.map(({ inDays, notes = '', ...task }) => ({
      ...task,
      notes,
      dueDate: task.type.endsWith('_visit') ? toClinicDay(addDays(today, inDays)) : addDays(today, inDays),
      recurrence: task.type === 'breast_check' ? 'monthly' : 'none',
      status: task.type.endsWith('_visit') ? 'booked' : 'to_do',
    })),
    markers: persona.markers.map(({ daysAgo, ...marker }) => ({ ...marker, date: addDays(today, -daysAgo) })),
  };
}
