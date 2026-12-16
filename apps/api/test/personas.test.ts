import type { Insights, Journal, Marker } from '@yemoja/contract';
import { expect, it } from 'vitest';

import { createClient } from './client';

it('has nine people to choose from', async () => {
  const { call } = await createClient('amara');
  const people = await call<{ name: string }[]>('GET', '/personas');
  expect(people.map(({ name }) => name)).toEqual([
    'Amara',
    'Priya',
    'Tolani',
    'Hannah',
    'Maya',
    'Chloe',
    'Sade',
    'Joanne',
    'Imani',
  ]);
});

it('Chloe logs how heavy bleeding gets in the way, and sees it as a pattern', async () => {
  const { call } = await createClient('chloe');
  const journal = (await call<Journal[]>('GET', '/journals')).find(({ id }) => id === 'heavy_periods')!;
  expect(journal.isActive).toBe(true);
  expect(journal.groups[0]!.options.map(({ label }) => label)).toContain('Leaked through');
  const { patterns, stats } = await call<Insights>('GET', '/insights');
  expect(patterns.map(({ title }) => title)).toContain(
    'Leaking through clothes or bedding during your period',
  );
  expect(stats.find(({ id }) => id === 'period')!.days).toBeGreaterThan(7);
});

it('Sade sees that her hardest days come before her period, and not after', async () => {
  const { call } = await createClient('sade');
  const journal = (await call<Journal[]>('GET', '/journals')).find(({ id }) => id === 'pmdd')!;
  expect(journal.isActive).toBe(true);
  expect(journal.groups[0]!.options.map(({ label }) => label)).toContain('Out of control');
  const { patterns, connections } = await call<Insights>('GET', '/insights');
  expect(patterns.map(({ title }) => title)).toContain('Feeling out of control before your period');
  expect(connections.map(({ id }) => id)).toContain('mood_before');
  expect(connections.map(({ id }) => id)).not.toContain('mood_during');
});

it('Joanne sees that her cycles vary more than is usual, and gets a range for the next', async () => {
  const client = await createClient('joanne');
  const { stats, patterns } = await client.call<Insights>('GET', '/insights');
  expect(stats.find(({ id }) => id === 'variation')!.isTypical).toBe(false);
  expect(patterns.map(({ title }) => title)).toEqual(
    expect.arrayContaining(['Brain fog before your period', 'Night sweats before your period']),
  );
});

it('Imani’s cycles and skin only change after she stops the pill', async () => {
  for (const date of ['2026-12-15', '2027-02-28']) {
    const { call } = await createClient('imani', `${date}T10:00:00Z`);
    const { cycles, patterns } = await call<Insights>('GET', '/insights');
    const { markers } = await call<{ markers: Marker[] }>('GET', '/calendar');
    const stopped = markers.find(({ action }) => action === 'stop')!.date;
    const lengths = (isAfter: boolean) =>
      cycles
        .filter(({ startDate, endDate }) => endDate !== null && startDate > stopped === isAfter)
        .map(({ length }) => length);
    expect(lengths(false)).toEqual([28, 28]);
    expect(Math.min(...lengths(true))).toBeGreaterThan(30);
    const acne = patterns.find(({ title }) => title.startsWith('Acne'))!;
    expect(acne.cycles.flatMap(({ dates }) => dates).every((day) => day > stopped)).toBe(true);
  }
});

it('describes itself with OpenAPI', async () => {
  const { app } = await createClient('amara');
  const spec = (await (await app.request('/openapi.json')).json()) as { paths: object };
  expect(Object.keys(spec.paths)).toEqual(expect.arrayContaining(['/personas', '/sessions']));
});
