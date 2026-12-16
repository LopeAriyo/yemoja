import type { Home, Insights, Journal, Quiz, QuizAnswers, Session } from '@yemoja/contract';
import { describe, expect, it } from 'vitest';

import { createClient } from './client';

const ANSWERS: QuizAnswers = {
  name: 'Ada',
  age: 29,
  rhythm: 'regular',
  flow: 'medium',
  signs: ['acne'],
};
const signUp = async (answers: Partial<QuizAnswers> = {}, startAt?: string) =>
  createClient({ quiz: { ...ANSWERS, ...answers } }, startAt);

describe('the sign up quiz', () => {
  it('turns the answers into an account with six months of example data', async () => {
    const { call } = await signUp();
    const { persona } = await call<Session>('GET', '/session');
    expect(persona).toMatchObject({ name: 'Ada', age: 29, focus: 'Regular cycles' });
    const { patterns, cycles } = await call<Insights>('GET', '/insights');
    expect(patterns.map(({ title }) => title)).toContain('Acne before your period');
    expect(cycles.length).toBeGreaterThanOrEqual(6);
  });

  it('leaves the choice of journals for inside the app', async () => {
    const { call } = await signUp();
    const journals = await call<Journal[]>('GET', '/journals');
    expect(journals.filter(({ isActive }) => isActive)).toEqual([]);
  });

  it('opens with something to do', async () => {
    const { call } = await signUp();
    const { suggestions } = await call<Home>('GET', '/home');
    expect(suggestions.map(({ title }) => title)).toEqual(
      expect.arrayContaining(['Let’s get you ready', 'Plan for your next period', 'Acne before your period']),
    );
  });

  it('gives a range when periods move around, and one date when they do not', async () => {
    const label = async (rhythm: QuizAnswers['rhythm']) =>
      (await (await signUp({ rhythm })).call<Home>('GET', '/home')).cycle!.prediction.label;
    expect(await label('shifting')).toMatch(/^between/);
    expect(await label('regular')).not.toMatch(/^between/);
  });

  it('gives the same account the same data every time they sign in', async () => {
    const load = async () => (await signUp()).call<Insights>('GET', '/insights');
    expect(await load()).toEqual(await load());
  });

  it('shows every sign that was picked, even three moods at once', async () => {
    const { call } = await signUp({ signs: ['mood_sad', 'mood_irritable', 'mood_anxious'] });
    const { patterns } = await call<Insights>('GET', '/insights');
    expect(patterns.map(({ key }) => key)).toEqual(
      expect.arrayContaining(['mood_sad:before', 'mood_irritable:before', 'mood_anxious:before']),
    );
  });

  it('works for every sign it offers', async () => {
    const { call } = await createClient('hannah');
    const { signs } = await call<Quiz>('GET', '/quiz');
    expect(signs.length).toBeGreaterThanOrEqual(8);
    for (const { id } of signs) {
      const client = await signUp({ signs: [id] });
      const { patterns } = await client.call<Insights>('GET', '/insights');
      expect(patterns.map(({ key }) => key)).toContain(`${id}:before`);
    }
  });

  it('turns away answers that make no sense', async () => {
    const { send } = await createClient('hannah');
    const wrong: Record<string, unknown>[] = [
      { name: '  ' },
      { age: 12 },
      { signs: ['mood_great'] },
      { signs: ['hot_flush'] },
    ];
    for (const answers of wrong) {
      const { status } = await send('POST', '/sessions', { quiz: { ...ANSWERS, ...answers } });
      expect(status).toBe(422);
    }
  });

  it('keeps someone’s own account off the list everyone sees', async () => {
    const { call } = await signUp();
    expect((await call<{ name: string }[]>('GET', '/personas')).map(({ name }) => name)).not.toContain('Ada');
  });
});
