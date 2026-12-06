import { buildTimeTicks } from './build-time-ticks';

const day = (year: number, month: number, date: number): number =>
  new Date(year, month, date).getTime();

describe('buildTimeTicks', () => {
  it('ticks each day across a short span', () => {
    const ticks = buildTimeTicks(day(2026, 11, 1), day(2026, 11, 4), 8);

    expect(ticks.values).toEqual([
      day(2026, 11, 1),
      day(2026, 11, 2),
      day(2026, 11, 3),
      day(2026, 11, 4),
    ]);
    expect(ticks.unit).toBe('day');
  });

  it('ticks the first of each month across a few months, past a year boundary', () => {
    const ticks = buildTimeTicks(day(2026, 10, 12), day(2027, 1, 20), 6);

    expect(ticks.unit).toBe('month');
    expect(ticks.values).toEqual([day(2026, 11, 1), day(2027, 0, 1), day(2027, 1, 1)]);
  });

  it('steps months by more than one to stay within the tick budget', () => {
    const ticks = buildTimeTicks(day(2026, 0, 1), day(2026, 11, 31), 4);

    expect(ticks.unit).toBe('month');
    expect(ticks.values.length).toBeLessThanOrEqual(4);
    expect(ticks.values[0]).toBe(day(2026, 0, 1));
  });

  it('ticks years across a long span', () => {
    const ticks = buildTimeTicks(day(2019, 5, 1), day(2026, 5, 1), 8);

    expect(ticks.unit).toBe('year');
    expect(ticks.values[0]).toBe(day(2020, 0, 1));
  });

  it('gives a single moment a single tick', () => {
    expect(buildTimeTicks(day(2026, 11, 6), day(2026, 11, 6), 6).values).toEqual([
      day(2026, 11, 6),
    ]);
  });
});
