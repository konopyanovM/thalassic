import { Day } from 'date-fns';
import { color } from '../../types';

export type calendarView = 'month' | 'week' | 'day' | 'agenda';

/** One period of paging: `1` forward to the next, `-1` back to the previous. */
export type calendarPageStep = -1 | 1;

/**
 * Density of the calendar's layout. `'auto'` resolves from the calendar's own rendered width, so
 * a calendar in a narrow column is dense even on a wide screen; a boolean pins it either way.
 */
export type calendarCompact = boolean | 'auto';

/**
 * Shape of the mark an event leaves on a day in the dense month layout. Shapes let a consumer
 * tell kinds of event apart without leaning on colour alone.
 */
export type calendarMarker = 'dot' | 'ring' | 'triangle' | 'dash';

/**
 * Week rows a month grid shows beyond the month's own, counted for each edge of the grid on
 * its own.
 */
export interface CalendarPeekWeeks {
  /** Rows above the week that holds the 1st. */
  before: number;
  /** Rows below the last of the month's own rows. */
  after: number;
}

/**
 * Whether a month grid draws the days of the neighbouring months that fill out its first and
 * last weeks. `'hide'` leaves those cells blank and trims the grid to the weeks holding the
 * month, so stacked months each draw only their own days.
 */
export type calendarOutsideDays = 'show' | 'hide';

/** A single entry rendered on the calendar. `end` defaults to `start` when omitted. */
export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end?: Date;
  allDay?: boolean;
  /** Tints the default event chip with a wash of a semantic color token, inked in the same hue. */
  color?: color;
  /** Shape of the event's mark in the dense month layout; a filled dot when omitted. */
  marker?: calendarMarker;
  /** Consumer payload, surfaced in the template context and selection outputs. */
  data?: unknown;
}

/** Half-open date interval `[start, end)` describing the currently visible span. */
export interface CalendarRange {
  start: Date;
  end: Date;
}

/** Everything that decides which span of days a calendar covers. */
export interface CalendarRangeOptions {
  /** The view whose span is computed. */
  view: calendarView;
  /** Any day inside the period on screen. */
  activeDate: Date;
  /** The first day of the week, 0 for Sunday through 6 for Saturday. */
  weekStartsOn: Day;
  /** Week rows a month grid shows beyond the month's own; none when omitted. */
  peekWeeks?: CalendarPeekWeeks;
  /** Whether a month grid draws the neighbouring months' days; `'show'` when omitted. */
  outsideDays?: calendarOutsideDays;
  /** The day a collapsed month grid is folded down to, or `null` while it is fully open. */
  collapsedTo?: Date | null;
}

/** Context object exposed to a consumer-provided event template slot. */
export interface CalendarEventContext {
  $implicit: CalendarEvent;
  view: calendarView;
}

/**
 * Context handed to a consumer's header template, which replaces the calendar's own header: the
 * period on screen and the navigation the default header offers, with the states that govern it,
 * so a header of any design pages the calendar exactly as the built-in one does.
 */
export interface CalendarHeaderContext {
  /** The period on screen, formatted for the active locale ("November 2026"). */
  $implicit: string;
  /** The view on screen, which sets how far the paging steps: a month, a week or a day. */
  view: calendarView;
  /** Whether an earlier period holds a day that can be picked; false at the one holding `minDate`. */
  canGoPrevious: boolean;
  /** Whether the period on screen already includes today, so going to today would change nothing. */
  isViewingToday: boolean;
  /** Moves to the previous period, never before the one holding `minDate`. */
  previous: () => void;
  /** Moves to the next period. */
  next: () => void;
  /** Brings today's period into view. */
  today: () => void;
}

/**
 * Context object exposed to a consumer-provided month day-cell template slot. The slot replaces
 * what the cell renders — its number, event dots and "+N more" — while the cell element itself
 * keeps its grid semantics, selection and borders.
 */
export interface CalendarDayContext {
  $implicit: Date;
  /** Whether the day can be picked: within `minDate` and let through by `dateFilter`. */
  isDisabled: boolean;
  /** Day of the month, formatted for the active locale. */
  dayNumber: string;
  /** Whether the day belongs to the month on screen rather than the padding around it. */
  inCurrentMonth: boolean;
  isToday: boolean;
  /** Whether the day is the calendar's selected date. */
  isSelected: boolean;
  /** Every event covering the day, in start order. */
  events: CalendarEvent[];
}

/** Whether a day can be picked; a day it turns away is drawn and announced as unavailable. */
export type CalendarDateFilter = (date: Date) => boolean;
