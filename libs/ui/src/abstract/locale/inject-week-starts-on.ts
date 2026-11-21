import { computed, inject, Signal } from '@angular/core';
import { Day } from 'date-fns';
import { WEEK_STARTS_ON } from './week-starts-on.token';

/**
 * A component's effective first day of the week, from the most specific source that is set:
 * the element's own `weekStartsOn` input, then the component config's `weekStartsOn`, then
 * the app-wide `WEEK_STARTS_ON` (whose default is the locale's first day). Must run in an
 * injection context — a field initializer.
 */
export const injectWeekStartsOn = (
  input: Signal<Day | undefined>,
  configured: Day | undefined,
): Signal<Day> => {
  const global = inject(WEEK_STARTS_ON);
  return computed(() => input() ?? configured ?? global());
};
