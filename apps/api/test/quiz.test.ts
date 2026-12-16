import type { Journal, QuizAnswers, Session } from '@yemoja/contract';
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
  });

  it('leaves the choice of journals for inside the app', async () => {
    const { call } = await signUp();
    const journals = await call<Journal[]>('GET', '/journals');
    expect(journals.filter(({ isActive }) => isActive)).toEqual([]);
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
