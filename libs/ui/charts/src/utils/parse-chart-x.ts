import { chartX } from '../types';

/** A date with no time of day, the form read as a local calendar day. */
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A horizontal position as a number: a moment as epoch milliseconds, a number
 * as it is. A date-only string is midnight of that day in the viewer's time
 * zone — the calendar day it names — never the UTC midnight `Date` reads it as,
 * which falls on the day before west of UTC.
 *
 * @example
 * parseChartX('2026-12-06');            // local midnight, 6 December
 * parseChartX('2026-12-06T10:00:00Z');  // that exact moment
 */
export function parseChartX(value: chartX): number {
  if (typeof value === 'number') return value;
  if (value instanceof Date) return value.getTime();

  const dateOnly = DATE_ONLY.exec(value);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return new Date(Number(year), Number(month) - 1, Number(day)).getTime();
  }

  return new Date(value).getTime();
}
