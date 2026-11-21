import { isBefore, startOfDay } from 'date-fns';
import { CalendarDateFilter } from './calendar.types';

/**
 * Whether a day can be picked: on or after the earliest day allowed, and let through by the
 * filter. Either limit left unset allows every day.
 *
 * @example
 * isDayAvailable(new Date(2026, 10, 14), new Date(2026, 10, 15, 9), null) // false — before the minimum
 * isDayAvailable(new Date(2026, 10, 15), new Date(2026, 10, 15, 9), null) // true — the minimum's own day
 * isDayAvailable(new Date(2026, 10, 20), null, date => date.getDate() !== 20) // false — filtered out
 */
export function isDayAvailable(
  date: Date,
  minDate: Date | null,
  dateFilter: CalendarDateFilter | null,
): boolean {
  if (minDate !== null && isBefore(startOfDay(date), startOfDay(minDate))) return false;
  if (dateFilter !== null && !dateFilter(date)) return false;

  return true;
}
