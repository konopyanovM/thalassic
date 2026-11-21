import { inject, InjectionToken, signal, Signal } from '@angular/core';
import { Day } from 'date-fns';
import { LOCALE_CONFIG } from './locale.config.token';
import { localeWeekStartsOn } from './locale-week-starts-on';

/**
 * The first day of the week (`date-fns` convention: 0 = Sunday) for every component that
 * lays days out in weeks — the calendar, the date-time picker and the activity heatmap. A
 * signal, so an app can hand over a value that changes while it runs (a person's own
 * setting) through `provideWeekStartsOn`.
 *
 * It is the least specific of the sources a component consults; each component resolves,
 * most specific first: its `weekStartsOn` input, its component config's `weekStartsOn`, this
 * token, and — this token's own default — the configured `date-fns` locale's first day.
 */
export const WEEK_STARTS_ON = new InjectionToken<Signal<Day>>('WEEK_STARTS_ON', {
  factory: () => signal(localeWeekStartsOn(inject(LOCALE_CONFIG))).asReadonly(),
});
