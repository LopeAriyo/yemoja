import type { Home, Month } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { PERSONAS } from '../src/content/personas';
import { addDays } from '../src/domain/dates';
import { createClient, TODAY } from './client';

type Client = Awaited<ReturnType<typeof createClient>>;
const month = ({ call }: Client, of = '2026-12') => call<Month>('GET', `/calendar?month=${of}`);
const home = ({ call }: Client) => call<Home>('GET', '/home');

describe('calendar', () => {
  it('CAL-1 and CAL-2: saves a period with its details, and the prediction follows every change', async () => {
    const client = await createClient('amara');
    const before = (await home(client)).cycle!.prediction.earliest;
    const day = { date: TODAY, flow: 'heavy', collections: ['pad', 'cup'], clots: true };
    const { id } = await client.call<{ id: string }>('POST', '/periods', {
      startDate: TODAY,
      endDate: null,
      days: [day],
    });

    const started = await month(client);
    expect(started.periods.find((period) => period.id === id)!.days).toEqual([day]);
    expect((await home(client)).cycle).toMatchObject({ today: 1 });
    const after = (await home(client)).cycle!.prediction.earliest;
    expect(after > before).toBe(true);

    await client.call('PUT', `/periods/${id}`, { startDate: addDays(TODAY, -1), endDate: null, days: [day] });
    expect((await home(client)).cycle!.prediction.earliest < after).toBe(true);
    await client.call('DELETE', `/periods/${id}`);
    expect((await home(client)).cycle!.prediction.earliest).toBe(before);
  });

  it('tracks today by starting a period, then updates the same day', async () => {
    const client = await createClient('hannah');
    const day = { date: TODAY, flow: 'light', collections: [], clots: false };
    const count = async () => (await month(client)).periods.length;
    const before = await count();
    await client.call('POST', '/period-days', day);
    await client.call('POST', '/period-days', { ...day, flow: 'heavy' });
    expect(await count()).toBe(before + 1);
    expect((await home(client)).periodDay).toMatchObject({ flow: 'heavy' });
  });

  it('refuses periods that overlap, run backwards or have not happened', async () => {
    const client = await createClient('amara');
    const [period] = (await month(client, '2026-11')).periods;
    const post = async (startDate: string, endDate: string | null) =>
      (await client.send('POST', '/periods', { startDate, endDate, days: [] })).status;
    expect(await post(period!.startDate, period!.startDate)).toBe(422);
    expect(await post(TODAY, addDays(TODAY, -1))).toBe(422);
    expect(await post(addDays(TODAY, 1), null)).toBe(422);
  });

  it('CAL-3: marks a range of predicted days for an irregular persona', async () => {
    const { cycle } = await home(await createClient('tolani'));
    expect(cycle!.prediction.earliest).not.toBe(cycle!.prediction.latest);
  });

  it.each(PERSONAS.map(({ id }) => id))('CAL-3: marks one period of a usual length for %s', async (id) => {
    const client = await createClient(id);
    const { periodLength } = PERSONAS.find((persona) => persona.id === id)!;
    const { prediction } = await month(client);
    const months = [
      ...new Set([prediction!.likelyStart, prediction!.likelyEnd].map((date) => date.slice(0, 7))),
    ];
    const all = await Promise.all(months.map((name) => client.call<Month>('GET', `/calendar?month=${name}`)));
    const marked = all
      .flatMap(({ days }) => days)
      .filter(({ date, isPredicted }) => isPredicted && date <= addDays(prediction!.likelyEnd, 1));
    expect(Math.abs(marked.length - periodLength)).toBeLessThanOrEqual(1);
  });

  it('CAL-4: shows a change marker on Calendar', async () => {
    const client = await createClient('hannah');
    await client.call('POST', '/markers', {
      date: '2026-12-01',
      kind: 'contraception',
      action: 'start',
      name: 'The pill',
    });
    const shown = await month(client);
    expect(shown.markers).toMatchObject([{ name: 'The pill' }]);
    expect(shown.days[0]!.markerCount).toBe(1);
  });

  it('CAL-5: creates, edits, completes and deletes a task, and repeats it when asked', async () => {
    const client = await createClient('hannah');
    const task = {
      type: 'contraception',
      title: 'Renew my pill',
      dueDate: '2027-01-31',
      recurrence: 'monthly',
      status: 'to_do',
      notes: '',
    };
    const { id } = await client.call<{ id: string }>('POST', '/tasks', task);
    await client.call('PUT', `/tasks/${id}`, { ...task, status: 'done' });
    expect((await month(client, '2027-02')).tasks).toMatchObject([
      { title: 'Renew my pill', dueDate: '2027-02-28', status: 'to_do' },
    ]);
    await client.call('DELETE', `/tasks/${id}`);
    expect((await client.send('GET', `/tasks/${id}`)).status).toBe(404);
  });
});
