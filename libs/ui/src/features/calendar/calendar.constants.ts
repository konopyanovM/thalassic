import { CalendarPeekWeeks, calendarView } from './calendar.types';

/** Days in a calendar week. */
export const DAYS_PER_WEEK = 7;

/** Week rows a month's own window spans, fixed so the grid's height never reflows between months. */
export const MONTH_GRID_ROWS = 6;

/** A month grid drawn as its own rows alone, with no week beyond them on either edge. */
export const NO_PEEK_WEEKS: CalendarPeekWeeks = { before: 0, after: 0 };

/** Default cap on events shown in a month day cell before a "+N more" affordance appears. */
export const DEFAULT_MAX_EVENTS_PER_DAY = 3;

/**
 * Dots a day cell shows beneath its number in the dense month layout. Past this many the dots
 * stop conveying a count and only cost width, so further events go unmarked — the cell's
 * accessible summary still reports the true total.
 */
export const MAX_DAY_MARKERS = 3;

/**
 * `date-fns` format token for the month title in the header, e.g. "July 2026". The month
 * stands alone, so it takes the stand-alone token: Russian titles `Июль 2026`, not the
 * genitive `июля` a date uses.
 */
export const MONTH_TITLE_FORMAT = 'LLLL yyyy';

/** `date-fns` format token for a day-of-month number. */
export const DAY_NUMBER_FORMAT = 'd';

/**
 * Parts of the single-day view title, e.g. "Monday, July 20, 2026" — a skeleton the locale
 * orders, so Russian reads `Понедельник, 20 июля 2026 г.`.
 */
export const DAY_TITLE_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
};

/** Parts of the week view title, a span the locale writes, e.g. "Jul 20 – 26, 2026". */
export const WEEK_TITLE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
};

/** Pixel height of one hour row in the week/day time-grid; drives event positioning too. */
export const HOUR_HEIGHT = 48;

/** Minimum rendered height (px) for a timed event, so brief events stay readable. */
export const MIN_EVENT_HEIGHT = 24;

/** Vertical pixels per minute in the time-grid, derived from the hour row height. */
export const PX_PER_MINUTE = HOUR_HEIGHT / 60;

/** `date-fns` format token for a time-grid column heading, e.g. "Mon 20". */
export const TIME_GRID_HEADING_FORMAT = 'EEE d';

/** `date-fns` format token for a 12-hour gutter label, e.g. "9 AM". */
export const HOUR_LABEL_FORMAT_12 = 'h a';

/** `date-fns` format token for a 24-hour gutter label, e.g. "09:00". */
export const HOUR_LABEL_FORMAT_24 = 'HH:mm';

/** `date-fns` format token for a 12-hour event start time, e.g. "9:30 AM". */
export const EVENT_TIME_FORMAT_12 = 'h:mm a';

/** `date-fns` format token for a 24-hour event start time, e.g. "09:30". */
export const EVENT_TIME_FORMAT_24 = 'HH:mm';

/** `date-fns` format token for an agenda day's weekday standing alone, e.g. "Wednesday". */
export const AGENDA_WEEKDAY_FORMAT = 'cccc';

/**
 * The month's name each month's 1st carries above its number in a run of weeks, e.g. "Jan" or
 * Russian `янв.`. Named on its own rather than within a date, so languages that decline month
 * names use the form that stands alone: Russian `май`, not the `мая` of `1 мая`.
 */
export const MONTH_START_LABEL_OPTIONS: Intl.DateTimeFormatOptions = { month: 'short' };

/**
 * Parts of a day's full date, which names every day of a run of weeks to assistive technology,
 * e.g. "Monday, January 4" or Russian `понедельник, 4 января`.
 */
export const DAY_NAME_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
};

/** Parts of an agenda day's date, ordered by the locale, e.g. "Jul 22" or Russian `22 июл.`. */
export const AGENDA_DATE_OPTIONS: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };

/** Pointers that may page the calendar with a swipe; with a mouse a drag means selection or a click. */
export const SWIPE_POINTER_TYPES = ['touch', 'pen'];

/** Custom property the month grid's travel is written to while a scroll or paging drag moves it, in px. */
export const MONTH_GRID_OFFSET_PROPERTY = '--tls-calendar-grid-offset';

/** Custom property the resting week-row height is pinned to while the grid is widened, in px. */
export const MONTH_GRID_ROW_HEIGHT_PROPERTY = '--tls-calendar-scroll-row-height';

/** Custom property the month grid's rows are held to while it folds to one week or back, in px. */
export const MONTH_FOLD_ROW_HEIGHT_PROPERTY = '--tls-calendar-fold-row-height';

/** Custom property the month grid travels by while it folds to one week or back, in px. */
export const MONTH_FOLD_OFFSET_PROPERTY = '--tls-calendar-fold-offset';

/** Month view modifier holding the grid to the geometry a fold writes. */
export const MONTH_FOLDING_CLASS = 'tls-calendar-month-view--folding';

/** Month view modifier that plays a fold from the end it was held at to the one it lands on. */
export const MONTH_FOLD_MOVING_CLASS = 'tls-calendar-month-view--fold-moving';

/** Week row modifier for the row a fold lands on, drawn as the grid's last row. */
export const MONTH_FOLDED_ROW_CLASS = 'tls-calendar-month-view__week--folded';

/** Views that prefix an event chip with its start time; the month grid shows the title alone. */
export const TIME_AWARE_VIEWS: calendarView[] = ['week', 'day', 'agenda'];

/** View switcher order; labels are resolved from the calendar config for localization. */
export const CALENDAR_VIEW_ORDER: calendarView[] = ['month', 'week', 'day', 'agenda'];
