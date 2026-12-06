import { parseChartX } from './parse-chart-x';

describe('parseChartX', () => {
  it('reads a date-only string as local midnight of that day', () => {
    expect(parseChartX('2026-12-06')).toBe(new Date(2026, 11, 6).getTime());
  });

  it('reads a full ISO string as the moment it names', () => {
    expect(parseChartX('2026-12-06T10:00:00.000Z')).toBe(Date.UTC(2026, 11, 6, 10));
  });

  it('reads a Date and a number as they are', () => {
    const moment = new Date(2026, 0, 2, 3, 4);

    expect(parseChartX(moment)).toBe(moment.getTime());
    expect(parseChartX(42)).toBe(42);
  });
});
