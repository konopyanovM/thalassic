import { computed, inject, Signal } from '@angular/core';
import { localeWeekDays } from './locale-week-days';
import { LOCALE_CONFIG } from './locale.config.token';
import { weekdayWidth } from './weekday-width';

/**
 * A component's weekday names, Sunday first, from the most specific source that is set: the
 * element's own `weekDays` input, then the component config's `weekDays`, then the configured
 * `date-fns` locale at `width`. Must run in an injection context — a field initializer.
 */
export const injectWeekDays = (
  input: Signal<string[] | undefined>,
  configured: string[] | undefined,
  width: weekdayWidth,
): Signal<string[]> => {
  const fromLocale = localeWeekDays(inject(LOCALE_CONFIG), width);
  return computed(() => input() ?? configured ?? fromLocale);
};
