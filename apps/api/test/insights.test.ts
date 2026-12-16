import type { CycleView, Insights, Month, Report } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { PERSONAS } from '../src/content/personas';
import { addDays } from '../src/domain/dates';
import { createClient, TODAY } from './client';

type Client = Awaited<ReturnType<typeof createClient>>;

describe('insights', () => {
  const insights = ({ call }: Client) => call<Insights>('GET', '/insights');
  const cycleView = ({ call }: Client, back = 0) => call<CycleView>('GET', `/insights/cycle?back=${back}`);
  const logMood = ({ call }: Client, date: string, option: string) =>
    call('POST', '/entries', {
      date,
      journalId: 'general',
      selections: [{ option, details: {} }],
      note: '',
      voice: null,
    });

  it('lists the cycle in progress first, with the flow of every period day', async () => {
    const { cycles } = await insights(await createClient('amara'));
    const [current, last] = cycles;
    expect(current).toMatchObject({ endDate: null, today: 24 });
    expect(last).toMatchObject({ endDate: addDays(current!.startDate, -1), today: null });
    for (const { flows, moods, periodLength, length, ovulationDay } of cycles) {
      expect(moods).toHaveLength(periodLength);
      expect(flows).toHaveLength(periodLength);
      expect(ovulationDay).toBeGreaterThan(periodLength);
      expect(ovulationDay).toBeLessThan(length);
    }
    expect(last!.flows).not.toContain(null);
  });

  it('says whether the averages and the variation are typical', async () => {
    const stats = async (persona: string) => (await insights(await createClient(persona))).stats;
    expect(await stats('tolani')).toMatchObject([
      { id: 'cycle', days: 35, isTypical: false, note: '3 of your last 5 were 21 to 35 days' },
      { id: 'variation', days: 14, isTypical: false },
      { id: 'period', isTypical: true },
    ]);
    expect((await stats('amara')).map(({ isTypical }) => isTypical)).toEqual([true, true, true]);
  });

  it('gives the variation limit for the person’s age', async () => {
    const note = async (persona: string) =>
      (await insights(await createClient(persona))).stats.find(({ id }) => id === 'variation')!.note;
    expect(await note('hannah')).toContain('Up to 9 days apart');
    expect(await note('amara')).toContain('Up to 7 days apart');
  });

  it('covers the whole cycle with phases, and peaks each hormone in the right one', async () => {
    for (const { id } of PERSONAS) {
      const { bands, days, hormones } = await cycleView(await createClient(id));
      expect(bands.map(({ phase }) => phase)).toEqual(['Menstrual', 'Follicular', 'Ovulation', 'Luteal']);
      expect(bands[0]!.from).toBe(1);
      expect(bands.at(-1)!.to).toBe(days.length);
      const peakPhase = (hormone: string) => {
        const { points } = hormones.find((item) => item.id === hormone)!;
        const { day } = points.reduce((a, b) => (b.level > a.level ? b : a));
        return bands.find(({ from, to }) => Math.round(day) >= from && Math.round(day) <= to)!.phase;
      };
      expect(peakPhase('lh')).toBe('Ovulation');
      expect(peakPhase('progesterone')).toBe('Luteal');
    }
  });

  it('only draws measures that were logged', async () => {
    const ids = async (persona: string) =>
      (await cycleView(await createClient(persona))).trends.map(({ id }) => id);
    expect(await ids('maya')).toContain('temperature');
    expect(await ids('amara')).not.toContain('temperature');
    expect(await ids('hannah')).toEqual(['sleep_hours']);
  });

  it('survives having no periods at all', async () => {
    const client = await createClient('hannah');
    const { periods } = await client.call<Month>('GET', '/calendar');
    for (const { id } of periods) await client.call('DELETE', `/periods/${id}`);
    expect(await insights(client)).toMatchObject({ cycles: [], stats: [], statCycles: 0, connections: [] });
    expect(await cycleView(client)).toBeNull();
  });

  it('steps back through cycles without a gap, and stops at the first', async () => {
    const client = await createClient('hannah');
    const now = await cycleView(client);
    const earlier = await cycleView(client, 1);
    expect(now).toMatchObject({ today: 11, hasEarlier: true });
    expect(now.days.filter(({ isFuture }) => isFuture)).toHaveLength(now.days.length - 11);
    expect(earlier).toMatchObject({ today: null, to: addDays(now.from, -1) });
    expect(await cycleView(client, 500)).toMatchObject({ hasEarlier: false });
    expect((await client.send('GET', '/insights/cycle?back=-1')).status).toBe(422);
  });

  it('keeps each measure to the cycle it was logged in, up to today', async () => {
    const client = await createClient('hannah');
    const now = await cycleView(client);
    const earlier = await cycleView(client, 1);
    expect(now.trends[0]!.days.at(-1)!.date).toBe(TODAY);
    expect(earlier.trends[0]!.days[0]!.date).toBe(earlier.from);
    expect(earlier.trends[0]!.days.at(-1)!.date).toBe(earlier.to);
  });

  it('puts the mood, flow and energy of a day together', async () => {
    const client = await createClient('hannah');
    await logMood(client, TODAY, 'mood_great');
    await logMood(client, TODAY, 'energy_low');
    const { days, today } = await cycleView(client);
    const day = days[today! - 1]!;
    expect(day).toMatchObject({ date: TODAY, mood: 'mood_great', score: 5, energy: 'energy_low' });
    expect(day.logged).toContain('Low energy');
    expect(day.logged.join()).not.toContain('reat');
    expect(days[0]!.flow).not.toBeNull();
  });

  it('only says most when most of the moods were', async () => {
    const client = await createClient('hannah');
    for (let back = 0; back < 11; back++) await logMood(client, addDays(TODAY, -back), 'mood_sad');
    expect((await cycleView(client)).headline).toBe('Mostly low');
    for (let back = 0; back < 6; back++) await logMood(client, addDays(TODAY, -back), 'mood_great');
    expect((await cycleView(client)).headline).toBe('Mostly bright');
  });

  it('connects moods, energy and bleeding only where they line up', async () => {
    const ids = async (persona: string) =>
      (await insights(await createClient(persona))).connections.map(({ id }) => id);
    expect(await ids('hannah')).toContain('mood_before');
    expect(await ids('priya')).toEqual(expect.arrayContaining(['energy_heavy', 'mood_during']));
    expect(await ids('amara')).not.toContain('energy_heavy');
  });

  it('points each connection at a day that shows it, and never diagnoses', async () => {
    for (const { id } of PERSONAS) {
      const client = await createClient(id);
      for (const { id: kind, example, explanation } of (await insights(client)).connections) {
        const { days } = await cycleView(client, example.back);
        const day = days[example.day - 1]!;
        if (kind === 'energy_heavy') expect(['fatigue', 'energy_low']).toContain(day.energy);
        else expect(day.score).toBeLessThanOrEqual(2);
        expect(explanation).not.toMatch(/you have (PMS|PMDD|anaemia)/i);
        expect(explanation).toContain('GP');
      }
    }
  });

  it('adds up symptoms over the same cycles as the averages', async () => {
    const { symptomsFrom, cycles, statCycles } = await insights(await createClient('hannah'));
    expect(symptomsFrom).toBe(cycles[statCycles]!.startDate);
  });

  it('INS-5: has a report ready for the last 6, 3 and 1 months', async () => {
    const { call, send } = await createClient('hannah');
    for (const months of [6, 3, 1]) {
      const { status, response } = await send('GET', `/reports/last/${months}/pdf`);
      expect(status).toBe(200);
      expect(response.headers.get('content-type')).toBe('application/pdf');
    }
    expect((await send('GET', '/reports/last/2/pdf')).status).toBe(422);
    expect(await call('GET', '/reports')).toEqual([]);
  });
});

describe('insights', () => {
  it('INS-5: exports a PDF holding only what was logged in the dates', async () => {
    const { call, send } = await createClient('priya');
    const report = await call<Report>('POST', '/reports', {
      from: '2026-11-01',
      to: TODAY,
      sections: ['periods', 'symptoms', 'notes'],
    });
    expect(report.content.map(({ title }) => title)).toEqual(['Periods', 'Symptoms', 'Notes']);
    const { status, response } = await send('GET', `/reports/${report.id}/pdf`);
    expect(status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
  });

  it('counts symptoms by phase and shows averages', async () => {
    const { call } = await createClient('priya');
    const { symptoms, stats, phases } = await call<Insights>('GET', '/insights');
    expect(stats[0]).toMatchObject({ id: 'cycle', days: 28 });
    expect(
      symptoms.find(({ id }) => id === 'pelvic_pain')!.counts[phases.indexOf('Menstrual')],
    ).toBeGreaterThan(5);
  });
});
