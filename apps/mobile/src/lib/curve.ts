export interface Point {
  x: number;
  y: number;
}

/**
 * A smooth line through every point that never rises or dips past one, so a
 * chart cannot suggest a value nobody logged. This is the Fritsch and Carlson
 * method, the same one behind d3's curveMonotoneX.
 */
export function toSmoothPath(points: Point[]): string {
  const [first, ...rest] = points;
  if (!first) return '';
  const slopes = rest.map(({ x, y }, index) => (y - points[index]!.y) / (x - points[index]!.x));
  const tangents = points.map((_, index) => {
    const before = slopes[index - 1];
    const after = slopes[index];
    if (before === undefined || after === undefined || before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
  return rest.reduce((path, { x, y }, index) => {
    const from = points[index]!;
    const third = (x - from.x) / 3;
    return `${path}C${from.x + third} ${from.y + third * tangents[index]!} ${x - third} ${y - third * tangents[index + 1]!} ${x} ${y}`;
  }, `M${first.x} ${first.y}`);
}

/** In days. Wider gives a calmer line, but starts to hide a bad day or two. */
const SPREAD = 1.1;

/** Slopes evenly across the days between two values, so a gap never ends in a step. */
function fillGaps(values: (number | null)[]): (number | null)[] {
  return values.map((value, day) => {
    if (value !== null) return value;
    const before = values.findLastIndex((item, index) => index < day && item !== null);
    const after = values.findIndex((item, index) => index > day && item !== null);
    if (before === -1 || after === -1) return null;
    const share = (day - before) / (after - before);
    return values[before]! * (1 - share) + values[after]! * share;
  });
}

/**
 * Softens day to day jumps by leaning each day on the ones around it, nearest
 * most. Covers every day from the first value to the last, and is null outside.
 */
export function soften(values: (number | null)[]): (number | null)[] {
  const filled = fillGaps(values);
  return filled.map((own, day) => {
    if (own === null) return null;
    let sum = 0;
    let total = 0;
    filled.forEach((value, other) => {
      if (value === null) return;
      const weight = Math.exp(-((other - day) ** 2) / (2 * SPREAD ** 2));
      sum += weight * value;
      total += weight;
    });
    return sum / total;
  });
}
