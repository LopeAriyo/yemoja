import { z } from 'zod';

/**
 * The shapes the app and the server agree on. Only shapes and limits belong
 * here. Anything that works out an answer belongs in apps/api.
 */

/** A calendar day as `yyyy-MM-dd`. No time, so a timezone can never move it. */
export const IsoDate = z.iso.date();

export const ApiError = z.object({ error: z.string() });
