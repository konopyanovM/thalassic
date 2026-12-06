import { Day, startOfMonth, startOfWeek, subWeeks } from 'date-fns';
import { MONTH_GRID_ROWS } from './calendar.constants';
import { CalendarPeekWeeks } from './calendar.types';

/** The run of week rows a month grid renders. */
export interface MonthWindow {
  /** First day of the window's first week. */
  start: Date;
  /** Week rows the window spans. */
  weekCount: number;
}

/**
 * Locates the grid window of the month containing `anchor`: the fixed run of weeks opening on
 * the week that holds the 1st, widened by the peek weeks counted for each of its edges. Given
 * `weeks`, the window is that many weeks from the same first week instead, and the peek weeks do
 * not apply; a count that is no whole number of at least one week settles on one that is, and
 * one that is not finite on a single week.
 *
 * @example
 * // Monday-start December 2026 opens on Tue the 1st.
 * buildMonthWindow(new Date(2026, 11, 10), 1, { before: 1, after: 1 });
 * // { start: 23 Nov 2026, weekCount: 8 }  six weeks and a peek week either side
 * buildMonthWindow(new Date(2026, 11, 10), 1, { before: 1, after: 1 }, 10);
 * // { start: 30 Nov 2026, weekCount: 10 } a run of ten weeks, peek weeks ignored
 * buildMonthWindow(new Date(2026, 11, 10), 1, { before: 0, after: 0 }, 2.5);
 * // { start: 30 Nov 2026, weekCount: 2 }  fraction dropped
 * buildMonthWindow(new Date(2026, 11, 10), 1, { before: 0, after: 0 }, Infinity);
 * // { start: 30 Nov 2026, weekCount: 1 }  not finite: a single week
 */
export const buildMonthWindow = (
  anchor: Date,
  weekStartsOn: Day,
  peekWeeks: CalendarPeekWeeks,
  weeks: number | null = null,
): MonthWindow => {
  const firstWeek = startOfWeek(startOfMonth(anchor), { weekStartsOn });
  if (weeks !== null) {
    const weekCount = Number.isFinite(weeks) ? Math.max(1, Math.trunc(weeks)) : 1;
    return { start: firstWeek, weekCount };
  }

  return {
    start: subWeeks(firstWeek, peekWeeks.before),
    weekCount: MONTH_GRID_ROWS + peekWeeks.before + peekWeeks.after,
  };
};
