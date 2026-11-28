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
 * Plans the window a paging drag renders around the month holding `anchor`.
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
 */
export const buildMonthDragPlan = (
  anchor: Date,
  weekStartsOn: Day,
  peekWeeks: CalendarPeekWeeks,
): MonthDragPlan => {
  const previous = buildMonthWindow(subMonths(anchor, 1), weekStartsOn, peekWeeks);
  const active = buildMonthWindow(anchor, weekStartsOn, peekWeeks);
  const next = buildMonthWindow(addMonths(anchor, 1), weekStartsOn, peekWeeks);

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
