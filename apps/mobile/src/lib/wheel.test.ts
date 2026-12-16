import { dayToPoint, dayToProgress, pointToDay } from './wheel';

const LENGTH = 29;

it('finds the day it was given', () => {
  for (let day = 1; day <= LENGTH; day++) {
    const { x, y } = dayToPoint(day, LENGTH, 138);
    expect(Math.round(pointToDay(x, y, LENGTH))).toBe(day);
  }
});

it('starts at twelve o’clock and runs clockwise', () => {
  expect(dayToPoint(1, LENGTH, 100)).toMatchObject({ x: 0, y: -100 });
  expect(dayToPoint(5, LENGTH, 100).x).toBeGreaterThan(0);
});

it('settles on the nearest end inside the gap', () => {
  const at = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return pointToDay(Math.sin(angle), -Math.cos(angle), LENGTH);
  };
  expect(at(345)).toBe(LENGTH);
  expect(at(355)).toBe(1);
});

it('copes with a cycle of one day', () => expect(dayToProgress(1, 1)).toBe(0));
