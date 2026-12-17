import type { Home, Insights, Journal, Marker } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { PERSONAS } from '../src/content/personas';
import { createClient } from './client';

type Client = Awaited<ReturnType<typeof createClient>>;
const home = ({ call }: Client) => call<Home>('GET', '/home');
const HERO_CARDS: Record<string, string[]> = {
  amara: ['Let’s get you ready', 'Plan for your next period', 'Is it time for waxing?'],
  priya: ['Let’s get you ready', 'Plan for your next period'],
  tolani: ['Let’s get you ready', 'Plan for your next period'],
  hannah: ['Your smear test is due'],
  maya: ['Let’s get you ready', 'Clear, stretchy discharge in the middle of your cycle'],
  chloe: ['Let’s get you ready', 'Plan for your next period', 'Exhaustion before your period'],
  sade: ['Let’s get you ready', 'Plan for your next period', 'Feeling sad before your period'],
  joanne: ['Let’s get you ready', 'Plan for your next period', 'Brain fog before your period'],
  imani: ['Let’s get you ready', 'Plan for your next period', 'Feeling sad before your period'],
};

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

describe('every persona', () => {
  // Several months, because the month decides the data and the cards must hold.
  it.each(
    PERSONAS.flatMap(({ id }) =>
      ['2026-12-15', '2027-01-01', '2027-02-28', '2027-06-30'].map((date) => [id, date] as const),
    ),
  )('ALL-3: %s opens with her main cards on %s', async (id, date) => {
    const client = await createClient(id, `${date}T10:00:00Z`);
    const { suggestions, cycle } = await home(client);
    expect(suggestions.map(({ title }) => title)).toEqual(expect.arrayContaining(HERO_CARDS[id]!));
    expect(cycle!.today).toBe(PERSONAS.find((persona) => persona.id === id)!.anchorDay);
    expect((await client.call<Insights>('GET', '/insights')).patterns.length).toBeGreaterThan(1);
  });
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
  expect((await home(client)).cycle!.prediction.label).toMatch(/^between/);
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
  expect(Object.keys(spec.paths)).toEqual(
    expect.arrayContaining(['/sessions', '/home', '/calendar', '/entries', '/insights', '/conversations']),
  );
});
