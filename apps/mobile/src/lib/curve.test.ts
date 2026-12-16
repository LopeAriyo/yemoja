import { soften, toSmoothPath } from './curve';

describe('toSmoothPath', () => {
  it('draws nothing for no points and a bare start for one', () => {
    expect(toSmoothPath([])).toBe('');
    expect(toSmoothPath([{ x: 1, y: 2 }])).toBe('M1 2');
  });

  it('stays between the points on either side of every stretch', () => {
    const points = [4, 5, 1, 1, 3, 2].map((y, x) => ({ x, y }));
    const stretches = toSmoothPath(points).split('C').slice(1);
    expect(stretches).toHaveLength(points.length - 1);
    stretches.forEach((stretch, index) => {
      const [, firstY, , secondY] = stretch.split(' ').map(Number);
      const low = Math.min(points[index]!.y, points[index + 1]!.y) - 1e-9;
      const high = Math.max(points[index]!.y, points[index + 1]!.y) + 1e-9;
      for (const y of [firstY!, secondY!]) {
        expect(y).toBeGreaterThanOrEqual(low);
        expect(y).toBeLessThanOrEqual(high);
      }
    });
  });
});

describe('soften', () => {
  it('stays within what was logged, and covers only the days between', () => {
    const line = soften([null, 5, 1, null, null, null, null, null, null, 4, null]);
    expect(line[0]).toBeNull();
    expect(line.at(-1)).toBeNull();
    for (const value of line.slice(1, -1)) {
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(5);
    }
  });

  it('keeps a low couple of days visible', () => {
    const line = soften([4, 4, 4, 2, 2, 4, 4]);
    expect(line[3]).toBeLessThan(3);
    expect(line[0]).toBeGreaterThan(3.7);
  });

  it('slopes across a gap without a step', () => {
    const line = soften([5, null, null, null, null, null, null, null, 1]) as number[];
    const drops = line.slice(1).map((value, index) => line[index]! - value);
    expect(Math.max(...drops)).toBeLessThan(0.6);
  });

  it('copes with nothing logged', () => {
    expect(soften([null, null])).toEqual([null, null]);
  });
});
