import type { Period } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { PERSONAS } from '../src/content/personas';
import { SCRIPTS } from '../src/content/scripts';
import { getCycle, getPrediction } from '../src/domain/cycle';
import { addDays, localNow } from '../src/domain/dates';
import { detectPatterns } from '../src/domain/patterns';
import { createSeed } from '../src/domain/seed';
import { getVisibleSuggestions } from '../src/domain/suggestions';
import { parseTranscript } from '../src/domain/voice';
import { TODAY } from './client';

/** Periods of 5 days, with these many days between their starts. */
function periodsOf(lengths: number[], first = '2026-06-01'): Period[] {
  const starts = [first];
  for (const length of lengths) starts.push(addDays(starts.at(-1)!, length));
  return starts.map((startDate) => ({ id: startDate, startDate, endDate: addDays(startDate, 4), days: [] }));
}
const logged = (date: string, option = 'acne') => ({ date, selections: [{ option, details: {} }] });

describe('predictions', () => {
  it('gives one date for regular cycles', () => {
    expect(getPrediction(periodsOf([28, 29, 27]))).toMatchObject({
      earliest: '2026-09-21',
      latest: '2026-09-21',
    });
  });

  it('CAL-3: gives a range for irregular cycles', () => {
    expect(getPrediction(periodsOf([28, 40, 31]))).toMatchObject({
      earliest: '2026-10-06',
      latest: '2026-10-18',
      likelyStart: '2026-10-11',
      likelyEnd: '2026-10-15',
      label: 'between 6 October and 18 October',
    });
  });

  it('counts the first day as day 1, and says when the period is late', () => {
    const periods = periodsOf([28, 28]);
    expect(getCycle(periods, '2026-07-27')).toMatchObject({ today: 1, length: 28 });
    const late = getCycle(periods, '2026-08-26')!;
    expect(late).toMatchObject({ today: 31, length: 31 });
    expect(late.days[30]!.status).toBe('Period is 2 days late');
    expect(late.days[27]!.status).toBe('Period starts tomorrow');
  });

  it('has nothing to say before a first period', () => expect(getCycle([], TODAY)).toBeNull());
});

describe('patterns', () => {
  const periods = periodsOf([28, 30, 28, 29, 28]);
  const before = (index: number) => logged(addDays(periods[index]!.startDate, -2));

  it('INS-1: needs the symptom in the same window of 3 of the last 5 cycles', () => {
    expect(
      detectPatterns(periods, [before(1), before(3), logged(addDays(periods[2]!.startDate, 9))]),
    ).toEqual([]);
    expect(detectPatterns(periods, [before(1), before(3), before(5)])).toHaveLength(1);
  });

  it('INS-1: needs 3 logged cycles', () => {
    const short = periodsOf([28, 28]);
    expect(
      detectPatterns(
        short,
        [1, 2].map((index) => logged(addDays(short[index]!.startDate, -1))),
      ),
    ).toEqual([]);
  });

  it('INS-1: ignores anything older than the last 5 cycles', () => {
    const long = periodsOf([28, 28, 28, 28, 28, 28, 28]);
    const entries = [1, 2, 3].map((index) => logged(addDays(long[index]!.startDate, -2)));
    const everyCycle = long.slice(0, -1).map(({ startDate }) => logged(addDays(startDate, 9), 'mood_good'));
    expect(detectPatterns(long, [...entries, ...everyCycle])).toEqual([]);
  });

  it('INS-2 and INS-3: shows its dates, anchored to periods that really started', () => {
    const [pattern] = detectPatterns(periods, [before(1), before(2), before(3), before(4)]);
    expect(pattern).toMatchObject({
      key: 'acne:before',
      title: 'Acne before your period',
      evidence: 'Logged in 4 of your last 4 cycles, in the 5 days before your period',
    });
    expect(pattern!.cycles[0]).toEqual({ startDate: '2026-06-01', dates: ['2026-06-27'] });
  });

  it('does not call a good mood a pattern', () => {
    expect(
      detectPatterns(
        periods,
        [1, 2, 3, 4].map((index) => logged(addDays(periods[index]!.startDate, -2), 'mood_good')),
      ),
    ).toEqual([]);
  });
});

describe('voice matching', () => {
  it('JNL-3: maps "hair on my chin" to hair growth on the chin', () => {
    const { selections } = parseTranscript('I noticed hair on my chin', 'pmos');
    expect(selections).toEqual([{ option: 'hair_chin', details: {} }]);
  });

  it('JNL-4: hands back what it did not recognise', () => {
    const { selections, unmatched } = parseTranscript(
      'Bad cramps today. My sister rang from Lagos.',
      'general',
    );
    expect(selections).toEqual([{ option: 'cramps', details: { severity: 'severe' } }]);
    expect(unmatched).toEqual(['My sister rang from Lagos']);
  });

  it('hears numbers', () => {
    expect(parseTranscript('I slept 7.5 hours. My temperature was 36.6.', 'general')).toMatchObject({
      measures: { sleep_hours: 7.5, temperature: 36.6 },
      unmatched: [],
    });
  });

  it('understands plain tiredness', () => {
    expect(parseTranscript('I feel tired', 'general').selections).toMatchObject([{ option: 'energy_low' }]);
  });

  it('does not log what someone says they did not have', () => {
    expect(parseTranscript('No cramps today, and I didn’t have a headache', 'general').selections).toEqual(
      [],
    );
  });

  it('matches whole words only', () =>
    expect(parseTranscript('I read a pamphlet about runes', 'general').selections).toEqual([]));

  it('picks one mood at most', () => {
    const { selections } = parseTranscript('I was happy, then anxious, then sad', 'general');
    expect(selections).toHaveLength(1);
  });

  it('JNL-7: understands every sample script', () => {
    for (const { text, journalId } of SCRIPTS)
      expect(parseTranscript(text, journalId).selections.length).toBeGreaterThan(1);
  });
});

describe('demo data', () => {
  it('ALL-2: is the same for a persona all month, and shifts the next', () => {
    const lengths = (today: string) =>
      createSeed(PERSONAS[0]!, today).periods.map(({ startDate }, index, all) =>
        index ? Date.parse(startDate) - Date.parse(all[index - 1]!.startDate) : 0,
      );
    expect(createSeed(PERSONAS[0]!, TODAY)).toEqual(createSeed(PERSONAS[0]!, TODAY));
    expect(lengths('2026-12-02')).toEqual(lengths('2026-12-28'));
    expect(createSeed(PERSONAS[0]!, '2027-01-15').entries).not.toEqual(
      createSeed(PERSONAS[0]!, TODAY).entries,
    );
  });

  it.each(PERSONAS.map((persona) => [persona.name, persona] as const))(
    'ALL-1: covers about six months for %s',
    (_, persona) => {
      const { periods, entries } = createSeed(persona, TODAY);
      const days = (Date.parse(TODAY) - Date.parse(periods[0]!.startDate)) / 86_400_000;
      expect(days).toBeGreaterThan(165);
      expect(days).toBeLessThan(215);
      expect(entries.every(({ date }) => date < TODAY)).toBe(true);
    },
  );
});

it('HOM-4: brings a snoozed card back on its day', () => {
  const smear = {
    id: 's',
    type: 'cervical_screening',
    title: 'Smear',
    dueDate: '2026-12-29',
    recurrence: 'none',
    status: 'to_do',
    notes: '',
    conversationId: null,
  } as const;
  const cardsOn = (today: string) =>
    getVisibleSuggestions(
      {
        persona: PERSONAS[3]!,
        today,
        hour: 9,
        periods: [],
        entries: [],
        tasks: [smear],
        markers: [],
        cycle: null,
        patterns: [],
        mutedPatterns: new Set(),
      },
      [{ key: 'smear|s', state: 'snoozed', until: '2026-12-18' }],
    );
  expect(cardsOn('2026-12-17')).toHaveLength(0);
  expect(cardsOn('2026-12-18')).toHaveLength(1);
});

it('reads the day from the person’s own timezone', () => {
  const now = new Date('2026-12-15T23:30:00Z');
  expect(localNow(now, 'Europe/London').date).toBe('2026-12-15');
  expect(localNow(now, 'Africa/Lagos').date).toBe('2026-12-16');
});
