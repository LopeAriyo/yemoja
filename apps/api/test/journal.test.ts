import type { DayLog, Entry, Journal, MomentCard, Month, Task } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { PERSONAS } from '../src/content/personas';
import { addDays } from '../src/domain/dates';
import { createClient, TODAY } from './client';

describe('journal', () => {
  const entry = {
    date: TODAY,
    journalId: 'general',
    selections: [{ option: 'cramps', details: { severity: 'mild' } }],
    note: 'Ok really',
    voice: null,
  };

  it('JNL-2: saves, edits and deletes one entry', async () => {
    const { call, send } = await createClient('hannah');
    const { id } = await call<{ id: string }>('POST', '/entries', entry);
    expect((await call<Entry[]>('GET', '/entries'))[0]).toMatchObject({
      id,
      tags: ['Cramps, Mild'],
      note: 'Ok really',
    });
    await call('PUT', `/entries/${id}`, { ...entry, note: 'Changed' });
    expect((await call<Entry>('GET', `/entries/${id}`)).note).toBe('Changed');
    await call('DELETE', `/entries/${id}`);
    expect((await send('GET', `/entries/${id}`)).status).toBe(404);
  });

  it('refuses empty entries, future days and options from another journal', async () => {
    const { send } = await createClient('hannah');
    const status = async (change: object) => (await send('POST', '/entries', { ...entry, ...change })).status;
    expect(await status({ selections: [], note: '' })).toBe(422);
    expect(await status({ date: addDays(TODAY, 1) })).toBe(422);
    expect(await status({ selections: [{ option: 'pelvic_pain', details: {} }] })).toBe(422);
    expect(
      await status({
        selections: [
          { option: 'mood_good', details: {} },
          { option: 'mood_sad', details: {} },
        ],
      }),
    ).toBe(422);
  });

  it('JNL-3: a voice draft saves nothing', async () => {
    const { call } = await createClient('amara');
    const before = (await call<Entry[]>('GET', '/entries')).length;
    await call('POST', '/voice/drafts', { transcript: 'Bad cramps', journalId: 'general' });
    expect(await call<Entry[]>('GET', '/entries')).toHaveLength(before);
  });

  it('JNL-5: deleting a voice note keeps the entry', async () => {
    const { call } = await createClient('amara');
    const voice = { transcript: 'Bad cramps. My sister rang.', scriptId: null };
    const { id } = await call<{ id: string }>('POST', '/entries', { ...entry, voice });
    expect((await call<Entry>('GET', `/entries/${id}`)).voice).toEqual(voice);
    await call('PUT', `/entries/${id}`, entry);
    expect(await call<Entry>('GET', `/entries/${id}`)).toMatchObject({ voice: null, tags: ['Cramps, Mild'] });
  });

  it('JNL-6: archiving a journal keeps its entries', async () => {
    const { call } = await createClient('amara');
    const before = (await call<Entry[]>('GET', '/entries')).filter(
      ({ journalId }) => journalId === 'pmos',
    ).length;
    await call('PATCH', '/journals/pmos', { isActive: false });
    expect(
      (await call<Entry[]>('GET', '/entries')).filter(({ journalId }) => journalId === 'pmos'),
    ).toHaveLength(before);
  });
});

describe('one day at a time', () => {
  const day = { date: TODAY, flow: 'heavy', collections: ['pad'], clots: true };

  it('only Hannah has no journal yet', async () => {
    for (const { id } of PERSONAS) {
      const journals = await (await createClient(id)).call<Journal[]>('GET', '/journals');
      expect(journals.some(({ isActive }) => isActive)).toBe(id !== 'hannah');
    }
  });

  it('shows the whole calendar, with moods and flow', async () => {
    const { days } = await (await createClient('priya')).call<Month>('GET', '/calendar');
    expect(days[0]!.date < '2026-08-01' && days.at(-1)!.date > '2027-05-01').toBe(true);
    expect(days.some(({ mood }) => mood === 'mood_good')).toBe(true);
    expect(days.some(({ flow }) => flow === 'super_heavy')).toBe(true);
  });

  it('brings a day together and finds it by any word, such as blood clots', async () => {
    const { call } = await createClient('hannah');
    const find = (search: string) => call<DayLog[]>('GET', `/history?search=${encodeURIComponent(search)}`);
    expect(await find('blood clots')).toEqual([]);
    await call('POST', '/period-days', day);
    await call('POST', '/entries', {
      date: TODAY,
      journalId: 'general',
      selections: [{ option: 'mood_sad', details: {} }],
      note: 'Long day',
      voice: null,
    });
    expect(await find('blood CLOTS')).toMatchObject([
      { date: TODAY, flow: 'heavy', mood: 'mood_sad', hasTyped: true, hasVoice: false },
    ]);
    expect(await find('clots zebra')).toEqual([]);
    expect((await call<Task[]>('GET', '/upcoming?search=smear'))[0]).toMatchObject({
      type: 'cervical_screening',
    });
  });

  it('clears a tracked day, and starts a period earlier without making a second one', async () => {
    const { call } = await createClient('hannah');
    const periods = async () => (await call<Month>('GET', '/calendar')).periods;
    const before = await periods();
    await call('POST', '/period-days', day);
    await call('POST', '/period-days', { ...day, date: addDays(TODAY, -1) });
    expect(await periods()).toHaveLength(before.length + 1);
    expect((await periods()).at(-1)).toMatchObject({ startDate: addDays(TODAY, -1) });
    await call('DELETE', `/period-days/${addDays(TODAY, -1)}`);
    expect((await periods()).at(-1)).toMatchObject({ startDate: TODAY });
    await call('DELETE', `/period-days/${TODAY}`);
    expect(await periods()).toEqual(before);
  });

  it('keeps whether an entry helped', async () => {
    const { call } = await createClient('amara');
    const [entry] = await call<Entry[]>('GET', '/entries');
    await call('PATCH', `/entries/${entry!.id}`, { helpful: 'yes' });
    expect(await call<Entry>('GET', `/entries/${entry!.id}`)).toMatchObject({ helpful: 'yes' });
  });
});

describe('journals', () => {
  const entry = { date: TODAY, journalId: 'general', selections: [], note: '', voice: null };
  const choose = (...options: string[]) => options.map((option) => ({ option, details: {} }));

  it.each(PERSONAS.map(({ id }) => id))('predicts three periods for %s', async (id) => {
    const { days, predictedPeriods } = await (await createClient(id)).call<Month>('GET', '/calendar');
    expect(predictedPeriods).toHaveLength(3);
    for (const { startDate, endDate } of predictedPeriods) {
      expect(startDate >= TODAY).toBe(true);
      expect(days.find(({ date }) => date === startDate)).toMatchObject({ isPredicted: true });
      expect(days.find(({ date }) => date === addDays(endDate, 1))).toMatchObject({ isPredicted: false });
    }
  });

  it('records sleep, temperature and weight as numbers, within reason', async () => {
    const { call, send } = await createClient('maya');
    const measures = { sleep_hours: 7.5, temperature: 36.65, weight: 62.5 };
    const { id } = await call<{ id: string }>('POST', '/entries', { ...entry, measures });
    expect(await call<Entry>('GET', `/entries/${id}`)).toMatchObject({
      measures,
      tags: expect.arrayContaining(['Slept 7.5 hours', 'Temperature 36.65°C', 'Weight 62.5 kg']),
    });
    for (const wrong of [{ temperature: 98 }, { sleep_hours: 25 }, { height: 160 }])
      expect((await send('POST', '/entries', { ...entry, measures: wrong })).status).toBe(422);
  });

  it('does not let pain free sit beside a pain', async () => {
    const { send } = await createClient('maya');
    const save = async (...options: string[]) =>
      (await send('POST', '/entries', { ...entry, selections: choose(...options) })).status;
    expect(await save('pain_free', 'migraine')).toBe(422);
    expect(await save('pain_free', 'stool_ok')).toBe(200);
  });

  it('asks about the morning, then the day, and remembers which is done', async () => {
    const { call } = await createClient('maya');
    const before = await call<MomentCard[]>('GET', '/moments');
    expect(before.map(({ id, entryId }) => [id, entryId])).toEqual([
      ['morning', null],
      ['evening', null],
    ]);
    const { id } = await call<{ id: string }>('POST', '/entries', {
      ...entry,
      moment: 'morning',
      selections: choose('sleep_refreshed'),
    });
    expect((await call<MomentCard[]>('GET', '/moments'))[0]).toMatchObject({ entryId: id });
  });

  it('can add the newer journals', async () => {
    const { call, send } = await createClient('hannah');
    await call('PATCH', '/journals/menopause', { isActive: true });
    const journals = await call<Journal[]>('GET', '/journals');
    expect(journals.find(({ id }) => id === 'menopause')).toMatchObject({ isActive: true });
    expect((await send('PATCH', '/journals/nonsense', { isActive: true })).status).toBe(404);
    for (const { id, groups } of journals) {
      const ids = groups.flatMap(({ options }) => options.map((option) => option.id));
      expect(new Set(ids).size, id).toBe(ids.length);
    }
  });
});
