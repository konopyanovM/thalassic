import { Day } from 'date-fns';
import { LocaleConfig } from './locale.config';

/**
 * The first day of the week of the configured `date-fns` locale — Monday for `ru`, Sunday
 * for `enUS` — as a calendar opens on by default, the way platform date pickers follow the
 * locale. With no locale, or one that states no first day, it is Sunday: `date-fns` formats
 * as `en-US` then.
 */
export const localeWeekStartsOn = (config: LocaleConfig): Day => {
  const locale = config.dateFns;
  if (!locale || !locale.options) return 0;

  return locale.options.weekStartsOn ?? 0;
};
