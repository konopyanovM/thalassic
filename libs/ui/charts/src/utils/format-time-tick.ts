import { chartTimeUnit } from '../types';

/**
 * A time-axis tick written for the step it falls on, in `locale`: a day as its
 * date and month, a month by name — with the year on January, where the year
 * turns — and a year as itself.
 *
 * @example
 * formatTimeTick(day(2026, 11, 6), 'day', 'en-US');    // 'Dec 6'
 * formatTimeTick(day(2027, 0, 1), 'month', 'en-US');   // 'Jan 2027'  // the year turns
 */
export function formatTimeTick(value: number, unit: chartTimeUnit, locale: string): string {
  const date = new Date(value);
  if (unit === 'day') {
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(date);
  }
  if (unit === 'month') {
    const withYear = date.getMonth() === 0;
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      ...(withYear ? { year: 'numeric' } : {}),
    }).format(date);
  }
  return new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(date);
}
