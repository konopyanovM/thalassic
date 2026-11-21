import { format, Locale } from 'date-fns';

/**
 * Capitalizes the first letter of `text` with `locale`'s own capitals — the Unicode CLDR
 * `titlecase-firstword` transform. CLDR has month and weekday names stand alone (a calendar's
 * title, its column headers, a list of months) title-cased on the first word while the same
 * names inside a date stay lowercase: Russian `ноябрь` heads a calendar as `Ноябрь`. English
 * names are capitalized already, so English reads as it formats. Without a locale, `date-fns`
 * formats in English and the default capitals apply.
 */
export const titlecaseFirstWord = (text: string, locale: Locale | undefined): string => {
  if (text.length === 0) return text;
  const localeCode = locale ? locale.code : undefined;
  return text.charAt(0).toLocaleUpperCase(localeCode) + text.slice(1);
};

/**
 * Formats a date shown on its own rather than inside a sentence or next to a day number — a
 * month title, a weekday header — in `locale`, capitalized as CLDR has such text stand alone.
 * Patterns name months with the stand-alone tokens (`LLLL`, `LLL`) and weekdays with
 * `cccc`/`ccc`, since languages that decline them use a different form on their own: Russian
 * heads a month `Ноябрь 2026`, where the date reads `21 ноября`.
 */
export const formatStandalone = (date: Date, pattern: string, locale: Locale | undefined): string =>
  titlecaseFirstWord(format(date, pattern, locale ? { locale } : undefined), locale);
