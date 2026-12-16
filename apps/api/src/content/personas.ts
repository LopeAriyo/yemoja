import type { Persona, Selection, TaskInput } from '@yemoja/contract';

import type { WindowId } from '../domain/patterns';

/** Something this persona logs in the same part of most cycles. */
export interface Signature {
  option: string;
  details?: Record<string, string>;
  journalId: string;
  window: WindowId;
  /** How many of the last five cycles it shows up in. */
  cycles: 3 | 4 | 5;
  /** How many days of the window it is logged on. */
  days: number;
  /** Which days of the window, when they matter. Left to chance otherwise. */
  on?: number[];
}

export interface PersonaConfig extends Persona {
  journals: string[];
  /** The cycle day that today always falls on. */
  anchorDay: number;
  /** Past cycle lengths. The month decides their order. */
  cycleLengths: number[];
  /**
   * Set when the story depends on what came first. Cycles keep the order
   * above, and symptoms land in the latest ones.
   */
  isInOrder?: boolean;
  periodLength: number;
  isHeavy: boolean;
  /** The numbers this persona keeps an eye on. */
  measures?: { temperature?: boolean; weight?: number };
  signatures: Signature[];
  /** Days after today, so an upcoming date never goes stale. */
  tasks: (Pick<TaskInput, 'type' | 'title'> & { inDays: number; notes?: string })[];
  markers: {
    daysAgo: number;
    kind: 'medication' | 'contraception';
    action: 'start' | 'stop';
    name: string;
  }[];
  notes: { daysAgo: number; text: string; journalId: string; selections: Selection[] }[];
  voiceNote: { daysAgo: number; scriptId: string };
}

export const PERSONAS: PersonaConfig[] = [
  {
    id: 'amara',
    name: 'Amara',
    age: 26,
    focus: 'PMOS with regular cycles',
    story:
      'Marketing coordinator. She was told her acne and extra hair growth were just hormones. She wants to understand her patterns.',
    journals: ['general', 'pmos'],
    anchorDay: 24,
    cycleLengths: [28, 29, 29, 30, 28, 29],
    periodLength: 5,
    isHeavy: false,
    measures: { weight: 71.4 },
    signatures: [
      {
        option: 'hair_chin',
        details: { amount: 'some', method: 'waxing' },
        journalId: 'pmos',
        window: 'before',
        cycles: 4,
        days: 2,
      },
      {
        option: 'acne',
        details: { severity: 'moderate' },
        journalId: 'pmos',
        window: 'before',
        cycles: 5,
        days: 3,
      },
      { option: 'sugar_cravings', journalId: 'pmos', window: 'before', cycles: 4, days: 2 },
      {
        option: 'cramps',
        details: { severity: 'mild' },
        journalId: 'general',
        window: 'during',
        cycles: 4,
        days: 2,
      },
    ],
    tasks: [
      {
        type: 'gp_visit',
        title: 'GP appointment about my skin',
        inDays: 9,
        notes: 'Ask about what I have been tracking',
      },
      { type: 'self_care', title: 'Waxing appointment', inDays: 16 },
    ],
    markers: [{ daysAgo: 70, kind: 'medication', action: 'start', name: 'Skin cream' }],
    notes: [
      {
        daysAgo: 4,
        journalId: 'pmos',
        text: 'Skin is starting to flare up again. Same week as last month, I think.',
        selections: [{ option: 'acne', details: { severity: 'mild' } }],
      },
    ],
    voiceNote: { daysAgo: 30, scriptId: 'pmos-1' },
  },
  {
    id: 'priya',
    name: 'Priya',
    age: 31,
    focus: 'Endometriosis',
    story:
      'Secondary school teacher. For years she was told period pain was normal. She wants evidence to take to each appointment.',
    journals: ['general', 'endometriosis'],
    anchorDay: 23,
    cycleLengths: [27, 28, 28, 29, 27, 28],
    periodLength: 6,
    isHeavy: true,
    signatures: [
      {
        option: 'pelvic_pain',
        details: { location: 'left', severity: 'severe' },
        journalId: 'endometriosis',
        window: 'during',
        cycles: 5,
        days: 4,
      },
      {
        option: 'bloating',
        details: { severity: 'moderate' },
        journalId: 'endometriosis',
        window: 'before',
        cycles: 4,
        days: 2,
      },
      {
        option: 'fatigue',
        journalId: 'endometriosis',
        window: 'before',
        cycles: 4,
        days: 2,
      },
      {
        option: 'bowel_pain',
        details: { severity: 'moderate' },
        journalId: 'endometriosis',
        window: 'during',
        cycles: 3,
        days: 1,
      },
      { option: 'mood_sad', journalId: 'general', window: 'during', cycles: 4, days: 2 },
      { option: 'energy_low', journalId: 'general', window: 'during', cycles: 5, days: 3 },
    ],
    tasks: [
      {
        type: 'gynaecology_visit',
        title: 'Gynaecology follow-up',
        inDays: 12,
        notes: 'Second visit this year',
      },
      { type: 'refill', title: 'Pick up pain relief prescription', inDays: 3 },
    ],
    markers: [{ daysAgo: 84, kind: 'medication', action: 'start', name: 'New pain relief' }],
    notes: [
      {
        daysAgo: 20,
        journalId: 'endometriosis',
        text: 'Had to leave school early. Could not stand up straight for an hour.',
        selections: [{ option: 'pelvic_pain', details: { location: 'left', severity: 'severe' } }],
      },
    ],
    voiceNote: { daysAgo: 21, scriptId: 'endometriosis-1' },
  },
  {
    id: 'tolani',
    name: 'Tolani',
    age: 28,
    focus: 'PMOS and endometriosis',
    story:
      'Freelance designer. Her cycles are irregular and she sees two clinicians for two conditions. She wants one place for everything.',
    journals: ['general', 'pmos', 'endometriosis'],
    anchorDay: 26,
    cycleLengths: [31, 43, 29, 38, 34],
    periodLength: 6,
    isHeavy: true,
    measures: { weight: 78.2 },
    signatures: [
      {
        option: 'pelvic_pain',
        details: { location: 'lower', severity: 'severe' },
        journalId: 'endometriosis',
        window: 'during',
        cycles: 5,
        days: 3,
      },
      {
        option: 'acne',
        details: { severity: 'moderate' },
        journalId: 'pmos',
        window: 'before',
        cycles: 4,
        days: 2,
      },
      {
        option: 'hair_upper_lip',
        details: { amount: 'some', method: 'threading' },
        journalId: 'pmos',
        window: 'before',
        cycles: 3,
        days: 2,
      },
      {
        option: 'fatigue',
        journalId: 'endometriosis',
        window: 'before',
        cycles: 4,
        days: 2,
      },
      { option: 'mood_anxious', journalId: 'general', window: 'before', cycles: 4, days: 2 },
    ],
    tasks: [
      { type: 'gynaecology_visit', title: 'Endometriosis clinic', inDays: 8 },
      { type: 'blood_test', title: 'Blood test my GP asked for', inDays: 5 },
      { type: 'gp_visit', title: 'PMOS review with GP', inDays: 27 },
    ],
    markers: [{ daysAgo: 60, kind: 'medication', action: 'start', name: 'Prescription from GP' }],
    notes: [
      {
        daysAgo: 12,
        journalId: 'general',
        text: 'Told my whole history again at reception. I would love to just hand someone a page.',
        selections: [{ option: 'mood_irritable', details: {} }],
      },
    ],
    voiceNote: { daysAgo: 24, scriptId: 'endometriosis-1' },
  },
  {
    id: 'hannah',
    name: 'Hannah',
    age: 24,
    focus: 'Regular cycles',
    story:
      'Recent graduate with mild PMS. Her first smear test is coming up. She wants to feel on top of her health.',
    // The one persona who has not picked a journal yet, so the choice gets shown.
    journals: [],
    anchorDay: 11,
    cycleLengths: [28, 28, 29, 27, 28, 28],
    periodLength: 5,
    isHeavy: false,
    signatures: [
      {
        option: 'cramps',
        details: { severity: 'mild' },
        journalId: 'general',
        window: 'during',
        cycles: 4,
        days: 2,
      },
      { option: 'mood_irritable', journalId: 'general', window: 'before', cycles: 4, days: 2 },
      { option: 'salty_cravings', journalId: 'general', window: 'before', cycles: 3, days: 2 },
    ],
    tasks: [
      {
        type: 'cervical_screening',
        title: 'Book my first smear test',
        inDays: 14,
        notes: 'The letter has arrived',
      },
      { type: 'breast_check', title: 'Monthly breast check', inDays: 4 },
    ],
    markers: [{ daysAgo: 95, kind: 'medication', action: 'start', name: 'Vitamin D' }],
    notes: [
      {
        daysAgo: 6,
        journalId: 'general',
        text: 'Smear test letter came today. A bit nervous about it.',
        selections: [{ option: 'mood_anxious', details: {} }],
      },
    ],
    voiceNote: { daysAgo: 15, scriptId: 'general-2' },
  },
  {
    id: 'maya',
    name: 'Maya',
    age: 33,
    focus: 'Trying for a baby',
    story: 'Project manager with regular cycles. She is keeping notes ahead of a preconception check-up.',
    journals: ['general', 'trying_to_conceive'],
    anchorDay: 14,
    cycleLengths: [29, 28, 29, 28, 30, 29],
    periodLength: 5,
    isHeavy: false,
    measures: { temperature: true },
    signatures: [
      { option: 'stretchy_discharge', journalId: 'trying_to_conceive', window: 'middle', cycles: 5, days: 3 },
      { option: 'ovulation_pain', journalId: 'trying_to_conceive', window: 'middle', cycles: 4, days: 1 },
      {
        option: 'breast_tenderness',
        details: { severity: 'mild' },
        journalId: 'general',
        window: 'before',
        cycles: 4,
        days: 2,
      },
    ],
    tasks: [
      { type: 'gp_visit', title: 'Preconception check-up', inDays: 6, notes: 'Bring my cycle history' },
      { type: 'refill', title: 'Order more folic acid', inDays: 10 },
    ],
    markers: [
      { daysAgo: 120, kind: 'contraception', action: 'stop', name: 'Condoms' },
      { daysAgo: 80, kind: 'medication', action: 'start', name: 'Folic acid' },
    ],
    notes: [
      {
        daysAgo: 3,
        journalId: 'trying_to_conceive',
        text: 'Trying not to overthink it this month.',
        selections: [{ option: 'mood_okay', details: {} }],
      },
    ],
    voiceNote: { daysAgo: 29, scriptId: 'trying_to_conceive-1' },
  },
  {
    id: 'chloe',
    name: 'Chloe',
    age: 35,
    focus: 'Heavy periods',
    story:
      'Product manager. She is always tired and thought heavy bleeding was normal. She wants numbers to show a doctor.',
    journals: ['general', 'heavy_periods'],
    anchorDay: 22,
    cycleLengths: [28, 27, 28, 29, 28, 28],
    periodLength: 8,
    isHeavy: true,
    signatures: [
      { option: 'bleeding_leaks', journalId: 'heavy_periods', window: 'during', cycles: 4, days: 2 },
      { option: 'energy_low', journalId: 'general', window: 'during', cycles: 5, days: 3 },
      { option: 'fatigue', journalId: 'heavy_periods', window: 'before', cycles: 4, days: 2 },
      {
        option: 'cramps',
        details: { severity: 'moderate' },
        journalId: 'heavy_periods',
        window: 'during',
        cycles: 4,
        days: 2,
      },
      { option: 'bladder_frequency', journalId: 'heavy_periods', window: 'before', cycles: 3, days: 2 },
    ],
    tasks: [
      {
        type: 'gp_visit',
        title: 'GP appointment about my periods',
        inDays: 7,
        notes: 'Bring how often I have to change',
      },
      { type: 'blood_test', title: 'Blood test for iron', inDays: 4 },
    ],
    markers: [{ daysAgo: 55, kind: 'medication', action: 'start', name: 'Iron tablets' }],
    notes: [
      {
        daysAgo: 18,
        journalId: 'heavy_periods',
        text: 'Took a spare pair of trousers to work again. I thought everyone did this.',
        selections: [{ option: 'bleeding_doubled', details: {} }],
      },
    ],
    voiceNote: { daysAgo: 19, scriptId: 'heavy_periods-1' },
  },
  {
    id: 'sade',
    name: 'Sade',
    age: 27,
    focus: 'PMDD',
    story:
      'Nurse. In the week before her period she feels like a different person. She was told it is PMS, and she wants proof of the timing.',
    journals: ['general', 'pmdd'],
    anchorDay: 23,
    cycleLengths: [28, 29, 28, 27, 29, 28],
    periodLength: 5,
    isHeavy: false,
    signatures: [
      { option: 'mood_sad', journalId: 'general', window: 'before', cycles: 5, days: 4 },
      { option: 'hard_control', journalId: 'pmdd', window: 'before', cycles: 4, days: 2 },
      {
        option: 'breast_tenderness',
        details: { severity: 'moderate' },
        journalId: 'general',
        window: 'before',
        cycles: 4,
        days: 2,
      },
      { option: 'mood_good', journalId: 'general', window: 'during', cycles: 4, days: 2 },
    ],
    tasks: [
      {
        type: 'gp_visit',
        title: 'GP appointment about my moods',
        inDays: 10,
        notes: 'Show the weeks side by side',
      },
      { type: 'self_care', title: 'Swap my late shift', inDays: 3 },
    ],
    markers: [{ daysAgo: 62, kind: 'medication', action: 'start', name: 'Magnesium' }],
    notes: [
      {
        daysAgo: 16,
        journalId: 'pmdd',
        text: 'It lifted overnight. Same as last month. I feel like me again.',
        selections: [{ option: 'mood_good', details: {} }],
      },
    ],
    voiceNote: { daysAgo: 26, scriptId: 'pmdd-1' },
  },
  {
    id: 'joanne',
    name: 'Joanne',
    age: 42,
    focus: 'Perimenopause',
    story:
      'Operations lead. She put her poor sleep, brain fog and shifting cycles down to stress. She wants to see whether it is a pattern.',
    journals: ['general', 'perimenopause'],
    anchorDay: 26,
    cycleLengths: [26, 38, 24, 41, 33],
    periodLength: 5,
    isHeavy: false,
    signatures: [
      { option: 'mind_fog', journalId: 'perimenopause', window: 'before', cycles: 4, days: 2 },
      { option: 'night_sweats', journalId: 'perimenopause', window: 'before', cycles: 5, days: 3 },
      {
        option: 'hot_flush',
        details: { severity: 'moderate' },
        journalId: 'perimenopause',
        window: 'before',
        cycles: 3,
        days: 2,
      },
      { option: 'mood_anxious', journalId: 'general', window: 'before', cycles: 3, days: 2 },
    ],
    tasks: [
      {
        type: 'gp_visit',
        title: 'GP appointment about my sleep',
        inDays: 8,
        notes: 'Mention how much my cycles move around',
      },
      { type: 'breast_check', title: 'Monthly breast check', inDays: 5 },
    ],
    markers: [{ daysAgo: 48, kind: 'medication', action: 'start', name: 'Vitamin D' }],
    notes: [
      {
        daysAgo: 9,
        journalId: 'perimenopause',
        text: 'Lost my words halfway through a meeting. Blamed the coffee.',
        selections: [{ option: 'mind_fog', details: {} }],
      },
    ],
    voiceNote: { daysAgo: 28, scriptId: 'perimenopause-1' },
  },
  {
    id: 'imani',
    name: 'Imani',
    age: 25,
    focus: 'Coming off contraception',
    story:
      'Podcast producer. She stopped taking the pill a few months ago and her cycles are all over the place. She wants to see her mood and cycle together.',
    journals: ['general', 'contraception_change'],
    anchorDay: 24,
    cycleLengths: [28, 28, 41, 33, 38],
    isInOrder: true,
    periodLength: 5,
    isHeavy: false,
    signatures: [
      { option: 'mood_sad', journalId: 'general', window: 'before', cycles: 3, days: 3 },
      {
        option: 'acne',
        details: { severity: 'moderate' },
        journalId: 'contraception_change',
        window: 'before',
        cycles: 3,
        days: 3,
      },
    ],
    tasks: [
      {
        type: 'gp_visit',
        title: 'GP chat about contraception',
        inDays: 11,
        notes: 'Ask how long this usually takes to settle',
      },
      { type: 'self_care', title: 'Book a facial', inDays: 6 },
    ],
    markers: [{ daysAgo: 137, kind: 'contraception', action: 'stop', name: 'Combined pill' }],
    notes: [
      {
        daysAgo: 13,
        journalId: 'contraception_change',
        text: 'I had not put my skin and the pill together until I saw them on the same page.',
        selections: [{ option: 'skin_oily', details: {} }],
      },
    ],
    voiceNote: { daysAgo: 27, scriptId: 'contraception_change-1' },
  },
];

export const getPersona = (id: string) => PERSONAS.find((persona) => persona.id === id);

export const toPublicPersona = ({ id, name, age, focus, story }: PersonaConfig): Persona => ({
  id,
  name,
  age,
  focus,
  story,
});
