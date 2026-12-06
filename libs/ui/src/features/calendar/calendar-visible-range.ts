import { addDays, endOfMonth, endOfWeek, startOfDay, startOfMonth, startOfWeek } from 'date-fns';
import { buildMonthWindow } from './build-month-window';
import { DAYS_PER_WEEK, NO_PEEK_WEEKS } from './calendar.constants';
import { CalendarRange, CalendarRangeOptions } from './calendar.types';

/**
 * The half-open span `[start, end)` of days a calendar covers, so a page can fetch what several
 * calendars show without waiting for each to report it. A month grid covers every day it draws:
 * its weeks and peek weeks, or the run of `weeks` from the week holding the 1st. Collapsed to one
 * week, it covers that week alone, all seven of its days.
 *
 * @example
 * const base = { view: 'month', activeDate: new Date(2026, 6, 20), weekStartsOn: 1 } as const;
 * calendarVisibleRange(base);
 * // { start: 29 Jun 2026, end: 10 Aug 2026 } — the six weeks the grid draws
 * calendarVisibleRange({ ...base, collapsedTo: new Date(2026, 6, 1) });
 * // { start: 29 Jun 2026, end: 6 Jul 2026 } — the week holding the 1st, June's days included
 * calendarVisibleRange({ ...base, weeks: 8 });
 * // { start: 29 Jun 2026, end: 24 Aug 2026 } — eight weeks from the week holding the 1st
 */
export function calendarVisibleRange(options: CalendarRangeOptions): CalendarRange {
  const {
    view,
    activeDate,
    weekStartsOn,
    peekWeeks = NO_PEEK_WEEKS,
    collapsedTo = null,
    weeks = null,
  } = options;

  switch (view) {
    case 'week': {
      const start = startOfWeek(activeDate, { weekStartsOn });
      return { start, end: startOfDay(addDays(endOfWeek(activeDate, { weekStartsOn }), 1)) };
    }
    case 'day': {
      const start = startOfDay(activeDate);
      return { start, end: addDays(start, 1) };
    }
    case 'agenda': {
      // The agenda lists the calendar month proper, not the padded grid window.
      return {
        start: startOfMonth(activeDate),
        end: startOfDay(addDays(endOfMonth(activeDate), 1)),
      };
    }
    case 'month': {
      // A grid collapsed to one week draws that week whole, whichever month its days belong to.
      if (collapsedTo !== null) {
        const start = startOfWeek(collapsedTo, { weekStartsOn });
        return { start, end: addDays(start, DAYS_PER_WEEK) };
      }

      // The month grid's whole window, peek weeks or a run of weeks included, so every day it
      // draws is covered.
      const { start, weekCount } = buildMonthWindow(activeDate, weekStartsOn, peekWeeks, weeks);
      return { start, end: addDays(start, weekCount * DAYS_PER_WEEK) };
    }
  }
}
