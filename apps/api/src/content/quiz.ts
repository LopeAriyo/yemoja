import type { Quiz, QuizAnswers } from '@yemoja/contract';
import { createHash } from 'node:crypto';

import { isOneOf, OPTIONS } from './options';
import type { PersonaConfig, Signature } from './personas';

/** Offered in the quiz as how someone feels before a period. All of them are in General. */
const SIGNS = [
  'mood_irritable',
  'mood_anxious',
  'mood_sad',
  'fatigue',
  'cramps',
  'bloating',
  'headache',
  'back_pain',
  'breast_tenderness',
  'acne',
  'sugar_cravings',
  'sleep_restless',
];

const CYCLE_LENGTHS: Record<QuizAnswers['rhythm'], number[]> = {
  regular: [28, 29, 28, 27, 29, 28],
  shifting: [31, 41, 28, 36, 33],
};

/** A day holds one mood, so each one picked gets days of its own. */
const MOOD_DAYS = [[0, 3], [1, 4], [2]];

export const getQuiz = (): Quiz => ({
  signs: SIGNS.map((id) => ({ id, label: OPTIONS.get(id)!.name })),
});

/**
 * Turns the answers into the same kind of persona as the ones written by hand,
 * so everything after this treats them alike. The same answers always give the
 * same account. Null when an answer was never on offer.
 */
export function createPersona(answers: QuizAnswers): PersonaConfig | null {
  const { name, age, rhythm, flow } = answers;
  const signs = [...new Set(answers.signs)];
  if (!signs.every((sign) => SIGNS.includes(sign))) return null;
  const moods = signs.filter((sign) => isOneOf('mood', sign));
  const isHeavy = flow === 'heavy';

  return {
    id: `own-${createHash('sha256').update(JSON.stringify(answers)).digest('hex').slice(0, 12)}`,
    name,
    age,
    focus: rhythm === 'regular' ? 'Regular cycles' : 'Cycles that move around',
    story: `${isHeavy ? 'Heavy' : 'Light to medium'} periods, with six months of example data.`,
    // Choosing what to keep track of is the first thing to do in the Journal.
    journals: [],
    anchorDay: 24,
    cycleLengths: CYCLE_LENGTHS[rhythm],
    periodLength: isHeavy ? 7 : 5,
    isHeavy,
    signatures: signs.map((option): Signature => {
      const on = MOOD_DAYS[moods.indexOf(option)];
      return {
        option,
        journalId: 'general',
        window: 'before',
        cycles: on ? 5 : 4,
        days: on?.length ?? 2,
        on,
      };
    }),
    tasks: [
      { type: 'gp_visit', title: 'GP appointment', inDays: 9 },
      { type: 'breast_check', title: 'Monthly breast check', inDays: 4 },
    ],
    markers: [],
    notes: [],
    voiceNote: { daysAgo: 16, scriptId: 'general-2' },
  };
}
