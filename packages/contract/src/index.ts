import { z } from 'zod';

/**
 * The shapes the app and the server agree on. Only shapes and limits belong
 * here. Anything that works out an answer belongs in apps/api.
 */

/** A calendar day as `yyyy-MM-dd`. No time, so a timezone can never move it. */
export const IsoDate = z.iso.date();

// Cycle

export const Prediction = z.object({
  /** The first and last days the period could start. The same day when regular. */
  earliest: IsoDate,
  latest: IsoDate,
  /** The likeliest period, from its start to its end. */
  likelyStart: IsoDate,
  likelyEnd: IsoDate,
  label: z.string(),
});
export type Prediction = z.infer<typeof Prediction>;

export const FLOWS = ['light', 'medium', 'heavy', 'super_heavy'] as const;
export const Flow = z.enum(FLOWS);
export type Flow = z.infer<typeof Flow>;

export const CycleDay = z.object({
  day: z.number(),
  date: IsoDate,
  phase: z.string(),
  status: z.string(),
  flow: Flow.nullable(),
});
export type CycleDay = z.infer<typeof CycleDay>;

export const Cycle = z.object({
  today: z.number(),
  length: z.number(),
  days: z.array(CycleDay),
  prediction: Prediction,
});
export type Cycle = z.infer<typeof Cycle>;

// Calendar

export const COLLECTIONS = ['pad', 'tampon', 'cup', 'period_underwear', 'disc'] as const;
export const Collection = z.enum(COLLECTIONS);
export type Collection = z.infer<typeof Collection>;

export const PeriodDay = z.object({
  date: IsoDate,
  flow: Flow,
  collections: z.array(Collection).max(COLLECTIONS.length),
  clots: z.boolean(),
});
export type PeriodDay = z.infer<typeof PeriodDay>;

export const PeriodInput = z.object({
  startDate: IsoDate,
  /** Null while the period is still going. */
  endDate: IsoDate.nullable(),
  days: z.array(PeriodDay).max(31),
});
export type PeriodInput = z.infer<typeof PeriodInput>;

export const Period = PeriodInput.extend({ id: z.string() });
export type Period = z.infer<typeof Period>;

// Journal

/** Something recorded as a number. */
export const Measure = z.object({
  id: z.string(),
  label: z.string(),
  unit: z.string(),
  min: z.number(),
  max: z.number(),
  step: z.number(),
  /** Where the plus and minus buttons begin. */
  start: z.number(),
});
export type Measure = z.infer<typeof Measure>;

export const ApiError = z.object({ error: z.string() });
