import { enUS } from 'date-fns/locale';
import { LocaleConfig } from './locale.config';
import { weekdayWidth } from './weekday-width';

/** Sunday to Saturday as `date-fns` numbers them, so each index names its day. */
const SUNDAY_FIRST = [0, 1, 2, 3, 4, 5, 6] as const;

/**
 * The weekdays' names, Sunday first, in the configured `date-fns` locale — `вс пн вт…` for
 * `ru` — as a calendar heads its columns, the way platform date pickers take them from the
 * locale. With no locale they are English, the language `date-fns` formats in then.
 */
export const localeWeekDays = (config: LocaleConfig, width: weekdayWidth): string[] => {
  const locale = config.dateFns ?? enUS;
  return SUNDAY_FIRST.map(day => locale.localize.day(day, { width }));
};
