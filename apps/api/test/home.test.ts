import type { Entry, Home, Insights, Month } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { createClient, TODAY } from './client';

type Client = Awaited<ReturnType<typeof createClient>>;
const month = ({ call }: Client, of = '2026-12') => call<Month>('GET', `/calendar?month=${of}`);
const home = ({ call }: Client) => call<Home>('GET', '/home');
const path = (key: string) => encodeURIComponent(key);

describe('home', () => {
  it('HOM-2: agrees with Calendar', async () => {
    const client = await createClient('priya');
    expect((await home(client)).cycle!.prediction).toEqual((await month(client)).prediction);
  });

  it('HOM-3: a check-in becomes a General entry', async () => {
    const client = await createClient('maya');
    expect((await home(client)).checkIn.isDone).toBe(false);
    await client.call('POST', '/check-ins', {
      mood: 'mood_good',
      energy: 'energy_high',
      pain: 'cramps',
      note: 'Hi',
    });
    expect((await home(client)).checkIn.isDone).toBe(true);
    expect((await client.call<Entry[]>('GET', '/entries'))[0]).toMatchObject({
      date: TODAY,
      journalId: 'general',
      mood: 'Good',
      note: 'Hi',
    });
  });

  it('HOM-4 and INS-3: a card can be snoozed, dismissed or muted', async () => {
    const client = await createClient('amara');
    const keys = async () => (await home(client)).suggestions.map(({ key }) => key);
    const [prep, plan] = await keys();
    const hair = (await keys()).find((key) => key.includes('hair_chin'))!;

    await client.call('POST', `/suggestions/${path(prep!)}`, { state: 'snoozed' });
    await client.call('POST', `/suggestions/${path(plan!)}`, { state: 'dismissed' });
    await client.call('POST', `/suggestions/${path(hair)}`, { state: 'muted' });
    const left = await keys();
    for (const key of [prep!, plan!, hair]) expect(left).not.toContain(key);
    expect(
      (await client.call<Insights>('GET', '/insights')).patterns.find(({ key }) =>
        key.startsWith('hair_chin'),
      )!.isMuted,
    ).toBe(true);

    await client.call('DELETE', `/patterns/${path('hair_chin:before')}/mute`);
    expect(await keys()).toContain(hair);
  });
});
