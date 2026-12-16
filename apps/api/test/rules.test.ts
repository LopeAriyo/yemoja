import { expect, it } from 'vitest';

import { localNow } from '../src/domain/dates';

it('reads the day from the person’s own timezone', () => {
  const now = new Date('2026-12-15T23:30:00Z');
  expect(localNow(now, 'Europe/London').date).toBe('2026-12-15');
  expect(localNow(now, 'Africa/Lagos').date).toBe('2026-12-16');
});
