import type { CycleView } from '@yemoja/contract';

import type { Phase } from './cycle';

/**
 * The usual shape of each hormone, as [when, level]. When runs from -1 on the
 * first day to 0 at ovulation and 1 on the last day, so the shape stretches to
 * fit any cycle. Each is drawn against its own highest level, because they are
 * measured in different units. Sources are in docs/clinical-sources.md.
 */
const HORMONES: (Omit<CycleView['hormones'][number], 'points'> & { shape: [number, number][] })[] = [
  {
    id: 'oestrogen',
    label: 'Oestrogen',
    shape: [
      [-1, 0.1],
      [-0.6, 0.18],
      [-0.35, 0.42],
      [-0.1, 0.88],
      [0.1, 0.4],
      [0.25, 0.36],
      [0.5, 0.56],
      [0.75, 0.42],
      [1, 0.1],
    ],
  },
  {
    id: 'progesterone',
    label: 'Progesterone',
    shape: [
      [-1, 0.04],
      [-0.1, 0.05],
      [0.05, 0.14],
      [0.28, 0.6],
      [0.5, 0.82],
      [0.72, 0.62],
      [1, 0.05],
    ],
  },
  {
    id: 'lh',
    label: 'LH',
    shape: [
      [-1, 0.14],
      [-0.4, 0.16],
      [-0.2, 0.28],
      [-0.06, 1],
      [0.1, 0.26],
      [0.3, 0.13],
      [1, 0.12],
    ],
  },
  {
    id: 'fsh',
    label: 'FSH',
    shape: [
      [-1, 0.26],
      [-0.75, 0.33],
      [-0.4, 0.22],
      [-0.2, 0.2],
      [-0.06, 0.48],
      [0.12, 0.2],
      [0.5, 0.09],
      [1, 0.24],
    ],
  },
];

export const PHASE_SUMMARIES: Record<Phase, string> = {
  Menstrual:
    'Oestrogen and progesterone are usually low here, and the lining of your womb leaves as your period.',
  Follicular: 'FSH helps an egg get ready. Oestrogen usually rises and the lining of your womb thickens.',
  Ovulation: 'A surge of LH tells an ovary to release an egg.',
  Luteal:
    'Progesterone usually rises to get your womb ready. If you’re not pregnant it drops, and your next period starts.',
};

/** The shapes stretched to a cycle of this length. */
export function getHormones(length: number, ovulationDay: number): CycleView['hormones'] {
  const toDay = (when: number) =>
    when < 0 ? 1 + (when + 1) * (ovulationDay - 1) : ovulationDay + when * (length - ovulationDay);
  return HORMONES.map(({ shape, ...hormone }) => ({
    ...hormone,
    points: shape.map(([when, level]) => ({ day: toDay(when), level })),
  }));
}
