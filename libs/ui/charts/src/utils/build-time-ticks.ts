import { ChartTimeTicks } from '../types';

/** Day counts a day-ticked axis steps by, smallest first; past a week, months read better. */
const DAY_STEPS: readonly number[] = [1, 2, 7];
/** Month counts a month-ticked axis steps by, smallest first. */
const MONTH_STEPS: readonly number[] = [1, 2, 3, 6];

/**
 * Calendar-aligned ticks for a time axis running from `min` to `max`: local
 * midnights of whole days, firsts of months, or firsts of years — whichever is
 * the finest step that keeps the count within `maxTicks`. Stepping through the
 * calendar rather than by a fixed number of milliseconds keeps every tick on a
 * real day across months of different lengths and daylight-saving changes.
 * Steps of several months or years fall on months or years the step divides, so
 * a half-year axis ticks January and July rather than wherever the data began.
 *
 * @example
 * buildTimeTicks(day(2026, 10, 12), day(2027, 1, 20), 6);
 * // { unit: 'month', values: [1 Dec 2026, 1 Jan 2027, 1 Feb 2027] }  // crosses the year
 */
export function buildTimeTicks(min: number, max: number, maxTicks: number): ChartTimeTicks {
  const start = new Date(min);

  for (const step of DAY_STEPS) {
    const first = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    if (first.getTime() < min) first.setDate(first.getDate() + 1);
    const values = _walk(first, max, (date) => date.setDate(date.getDate() + step));
    if (values.length <= maxTicks) {
      return { values: values.length > 0 ? values : [_midnight(min)], unit: 'day' };
    }
  }

  for (const step of MONTH_STEPS) {
    const first = new Date(start.getFullYear(), start.getMonth(), 1);
    if (first.getTime() < min) first.setMonth(first.getMonth() + 1);
    while (first.getMonth() % step !== 0) first.setMonth(first.getMonth() + 1);
    const values = _walk(first, max, (date) => date.setMonth(date.getMonth() + step));
    if (values.length <= maxTicks) return { values, unit: 'month' };
  }

  for (let step = 1; ; step += 1) {
    const first = new Date(start.getFullYear(), 0, 1);
    if (first.getTime() < min) first.setFullYear(first.getFullYear() + 1);
    while (first.getFullYear() % step !== 0) first.setFullYear(first.getFullYear() + 1);
    const values = _walk(first, max, (date) => date.setFullYear(date.getFullYear() + step));
    if (values.length <= maxTicks) return { values, unit: 'year' };
  }
}

/** Every tick from `first` up to `max`, each made by stepping a copy of the last. */
function _walk(first: Date, max: number, step: (date: Date) => void): number[] {
  const values: number[] = [];
  const cursor = new Date(first);
  while (cursor.getTime() <= max) {
    values.push(cursor.getTime());
    step(cursor);
  }
  return values;
}

/** Local midnight of the day holding `moment`. */
function _midnight(moment: number): number {
  const date = new Date(moment);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
