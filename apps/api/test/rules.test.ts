import type { Period } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { getCycle, getPrediction } from '../src/domain/cycle';
import { addDays, localNow } from '../src/domain/dates';
const TODAY = '2026-12-15';

/** Periods of 5 days, with these many days between their starts. */
function periodsOf(lengths: number[], first = '2026-06-01'): Period[] {
  const starts = [first];
  for (const length of lengths) starts.push(addDays(starts.at(-1)!, length));
  return starts.map((startDate) => ({ id: startDate, startDate, endDate: addDays(startDate, 4), days: [] }));
}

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

it('reads the day from the person’s own timezone', () => {
  const now = new Date('2026-12-15T23:30:00Z');
  expect(localNow(now, 'Europe/London').date).toBe('2026-12-15');
  expect(localNow(now, 'Africa/Lagos').date).toBe('2026-12-16');
});
