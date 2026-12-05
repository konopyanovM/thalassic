import {
  Day,
  differenceInCalendarWeeks,
  endOfMonth,
  startOfMonth,
  startOfWeek,
  subWeeks,
} from 'date-fns';
import { MONTH_GRID_ROWS } from './calendar.constants';
import { CalendarPeekWeeks, calendarOutsideDays } from './calendar.types';

/** The run of week rows a month grid renders. */
export interface MonthWindow {
  /** First day of the window's first week. */
  start: Date;
  /** Week rows the window spans. */
  weekCount: number;
}

/**
 * Locates the grid window of the month containing `anchor`. With outside days shown, it is the
 * fixed run of weeks opening on the week that holds the 1st, widened by the peek weeks counted
 * for each of its edges. With them hidden, it is only the weeks holding the month's own days,
 * however many that is, and peek weeks do not apply.
 *
 * @example
 * // February 2026 opens on a Sunday and has 28 days.
 * buildMonthWindow(new Date(2026, 1, 10), 0, { before: 0, after: 0 }, 'hide').weekCount; // 4
 * buildMonthWindow(new Date(2026, 1, 10), 1, { before: 0, after: 0 }, 'hide').weekCount; // 5
 * buildMonthWindow(new Date(2026, 1, 10), 1, { before: 0, after: 0 }).weekCount; // 6
 */
export const buildMonthWindow = (
  anchor: Date,
  weekStartsOn: Day,
  peekWeeks: CalendarPeekWeeks,
  outsideDays: calendarOutsideDays = 'show',
): MonthWindow => {
  const monthStart = startOfMonth(anchor);
  const firstWeek = startOfWeek(monthStart, { weekStartsOn });
  if (outsideDays === 'hide') {
    return {
      start: firstWeek,
      weekCount: differenceInCalendarWeeks(endOfMonth(anchor), monthStart, { weekStartsOn }) + 1,
    };
  }

  return {
    start: subWeeks(firstWeek, peekWeeks.before),
    weekCount: MONTH_GRID_ROWS + peekWeeks.before + peekWeeks.after,
  };
};
