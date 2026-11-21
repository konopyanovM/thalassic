/**
 * Parts of the trigger label's date, e.g. "Jul 20, 2026" — a skeleton the locale orders, so
 * Russian reads `20 июл. 2026 г.`.
 */
export const DATE_LABEL_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
};

/**
 * `date-fns` format token for a month standing alone — the trigger label in `month-picker`
 * mode and the day grid's heading — e.g. "July 2026".
 */
export const MONTH_LABEL_FORMAT = 'LLLL yyyy';

/** `date-fns` format token for a month's name in the month list, standing alone, e.g. "Jul". */
export const MONTH_OPTION_FORMAT = 'LLL';

/** `date-fns` format token for the trigger label in `year-picker` mode, e.g. "2026". */
export const YEAR_LABEL_FORMAT = 'yyyy';

/** `date-fns` format token for a 12-hour time, e.g. "9:30 AM". */
export const TIME_LABEL_FORMAT_12 = 'h:mm a';

/** `date-fns` format token for a 24-hour time, e.g. "09:30". */
export const TIME_LABEL_FORMAT_24 = 'HH:mm';

/** `date-fns` format token for the day-period segment of the time picker, e.g. "AM". */
export const DAY_PERIOD_FORMAT = 'a';

/** Hours in a half-day, the wrap point of the 12-hour clock. */
export const HOURS_PER_HALF_DAY = 12;
