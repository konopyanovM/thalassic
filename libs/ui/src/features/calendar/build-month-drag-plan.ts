import { addMonths, Day, differenceInCalendarDays, subMonths } from 'date-fns';
import { buildMonthWindow, MonthWindow } from './build-month-window';
import { DAYS_PER_WEEK } from './calendar.constants';
import { CalendarPeekWeeks } from './calendar.types';

/**
 * Geometry of a month-paging drag: the widened week window that holds the previous, the active
 * and the next month's grids at once, so a drag either way finds the month it reveals already
 * drawn. The previous month's grid opens the window and the active one's begins `previousRows`
 * further down, where the grid rests; the next month's begins `nextRows` past that.
 */
export interface MonthDragPlan {
  /** The run of week rows the drag renders. */
  window: MonthWindow;
  /** Week rows from the previous month's grid to the active one's. */
  previousRows: number;
  /** Week rows from the active month's grid to the next one's. */
  nextRows: number;
}

/**
 * Plans the window a paging drag renders around the month holding `anchor`. Given `weeks`, each
 * month is the run of that many weeks from its first week, as in {@link buildMonthWindow}; the
 * runs span equal rows, so the distances between them are still whole weeks.
 *
 * @example
 * // Monday-start weeks, no peek: July's grid opens Mon Jun 29, August's Mon Jul 27,
 * // September's Mon Aug 31.
 * buildMonthDragPlan(new Date(2026, 7, 15), 1, { before: 0, after: 0 });
 * // → {
 * //     window: { start: new Date(2026, 5, 29), weekCount: 15 }, // 4 + 5 + August's own 6
 * //     previousRows: 4,
 * //     nextRows: 5,
 * //   }
 *
 * // The same anchor over runs of 8 weeks: November's run opens Mon Oct 26, December's Mon Nov 30,
 * // January's Mon Dec 28.
 * buildMonthDragPlan(new Date(2026, 11, 10), 1, { before: 0, after: 0 }, 8);
 * // → { window: { start: new Date(2026, 9, 26), weekCount: 17 }, previousRows: 5, nextRows: 4 }
 */
export const buildMonthDragPlan = (
  anchor: Date,
  weekStartsOn: Day,
  peekWeeks: CalendarPeekWeeks,
  weeks: number | null = null,
): MonthDragPlan => {
  const previous = buildMonthWindow(subMonths(anchor, 1), weekStartsOn, peekWeeks, weeks);
  const active = buildMonthWindow(anchor, weekStartsOn, peekWeeks, weeks);
  const next = buildMonthWindow(addMonths(anchor, 1), weekStartsOn, peekWeeks, weeks);

  // Calendar days, not milliseconds: a DST shift must not break the whole-week arithmetic.
  const previousRows = differenceInCalendarDays(active.start, previous.start) / DAYS_PER_WEEK;
  const nextRows = differenceInCalendarDays(next.start, active.start) / DAYS_PER_WEEK;

  return {
    // Every window spans the same count of rows, so the next month's closes the union.
    window: { start: previous.start, weekCount: previousRows + nextRows + active.weekCount },
    previousRows,
    nextRows,
  };
};
