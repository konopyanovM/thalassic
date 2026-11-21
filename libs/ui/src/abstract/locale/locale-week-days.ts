import { enUS } from 'date-fns/locale';
import { titlecaseFirstWord } from './format-standalone';
import { LocaleConfig } from './locale.config';
import { weekdayWidth } from './weekday-width';

/** Sunday to Saturday as `date-fns` numbers them, so each index names its day. */
const SUNDAY_FIRST = [0, 1, 2, 3, 4, 5, 6] as const;

/**
 * The weekdays' names, Sunday first, in the configured `date-fns` locale — `Вс Пн Вт…` for
 * `ru` — as a calendar heads its columns, the way platform date pickers take them from the
 * locale. Each stands alone, so it is capitalized as CLDR has such names (see
 * `titlecaseFirstWord`). With no locale they are English, the language `date-fns` formats in
 * then.
 */
export const localeWeekDays = (config: LocaleConfig, width: weekdayWidth): string[] => {
  const locale = config.dateFns ?? enUS;
  return SUNDAY_FIRST.map(day =>
    titlecaseFirstWord(locale.localize.day(day, { width, context: 'standalone' }), locale),
  );
};
