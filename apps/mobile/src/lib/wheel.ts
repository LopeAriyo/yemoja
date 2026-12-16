/**
 * The geometry of the day wheel. Everything here is a worklet, so the handle
 * follows a finger on the UI thread without waiting for React.
 *
 * Days run clockwise from twelve o'clock and stop 20 degrees short of it, so
 * the first and last day are never neighbours.
 */
export const SWEEP = (340 / 180) * Math.PI;

/** How far round the wheel a day is, 0 to 1. */
export function dayToProgress(day: number, length: number): number {
  'worklet';
  return length > 1 ? (day - 1) / (length - 1) : 0;
}

/** The day, with a fraction, under a point measured from the wheel's centre. */
export function pointToDay(x: number, y: number, length: number): number {
  'worklet';
  const angle = (Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2);
  // Past the last day, go to whichever end of the gap is closer.
  const middleOfGap = (SWEEP + Math.PI * 2) / 2;
  const progress = angle > middleOfGap ? 0 : Math.min(1, angle / SWEEP);
  return 1 + progress * (length - 1);
}

export function dayToPoint(day: number, length: number, radius: number) {
  'worklet';
  const angle = dayToProgress(day, length) * SWEEP;
  return { x: Math.sin(angle) * radius, y: -Math.cos(angle) * radius };
}
