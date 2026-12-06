import { Locale } from 'date-fns';

/** The BCP 47 tag `Intl` formats in: the `date-fns` locale's own, or English as `date-fns` defaults to. */
const intlLocale = (locale: Locale | undefined): string => (locale ? locale.code : 'en-US');

/**
 * A formatter for the parts of a date named in `options` — a CLDR skeleton — in the order and
 * form `locale` writes them, for formatting many dates without building one per date.
 */
export const skeletonFormat = (
  options: Intl.DateTimeFormatOptions,
  locale: Locale | undefined,
): Intl.DateTimeFormat => new Intl.DateTimeFormat(intlLocale(locale), options);

/**
 * Formats the parts of a date named in `options` — a CLDR skeleton — in the order and form
 * `locale` writes them, which a fixed `date-fns` pattern cannot do: `{ month: 'short', day:
 * 'numeric' }` reads `Nov 21` in English, `21 нояб.` in Russian.
 */
export const formatSkeleton = (
  date: Date,
  options: Intl.DateTimeFormatOptions,
  locale: Locale | undefined,
): string => skeletonFormat(options, locale).format(date);

/**
 * Formats a span of dates as `locale` writes one, naming once what both ends share: a week
 * reads `Nov 16 – 22, 2026` in English and `16–22 нояб. 2026 г.` in Russian, and one that
 * crosses a month names both months.
 */
export const formatSkeletonRange = (
  start: Date,
  end: Date,
  options: Intl.DateTimeFormatOptions,
  locale: Locale | undefined,
): string => skeletonFormat(options, locale).formatRange(start, end);
