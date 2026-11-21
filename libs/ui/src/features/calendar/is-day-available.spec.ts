import { isDayAvailable } from './is-day-available';

describe('isDayAvailable', () => {
  const minimum = new Date(2026, 10, 15, 9, 30);

  it('should refuse a day before the minimum and allow the minimum’s own day, whatever its time', () => {
    expect(isDayAvailable(new Date(2026, 10, 14, 23), minimum, null)).toBe(false);
    expect(isDayAvailable(new Date(2026, 10, 15), minimum, null)).toBe(true);
    expect(isDayAvailable(new Date(2026, 10, 16), minimum, null)).toBe(true);
  });

  it('should refuse a day the filter turns away', () => {
    const notTheTwentieth = (date: Date): boolean => date.getDate() !== 20;

    expect(isDayAvailable(new Date(2026, 10, 20), null, notTheTwentieth)).toBe(false);
    expect(isDayAvailable(new Date(2026, 10, 21), null, notTheTwentieth)).toBe(true);
  });

  it('should allow every day with no limit set', () => {
    expect(isDayAvailable(new Date(1999, 0, 1), null, null)).toBe(true);
  });
});
