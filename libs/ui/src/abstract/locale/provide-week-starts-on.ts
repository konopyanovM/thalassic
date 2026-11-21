import { EnvironmentProviders, makeEnvironmentProviders, Signal } from '@angular/core';
import { Day } from 'date-fns';
import { WEEK_STARTS_ON } from './week-starts-on.token';

/**
 * Sets the app-wide first day of the week. The factory runs in an injection context, so it
 * can hand over a signal owned by one of the app's own services — a person's synced setting —
 * and every calendar, date-time picker and activity heatmap follows it as it changes.
 *
 * @example
 * provideWeekStartsOn(() => inject(WeekStartService).dayNumber);
 */
export const provideWeekStartsOn = (factory: () => Signal<Day>): EnvironmentProviders =>
  makeEnvironmentProviders([{ provide: WEEK_STARTS_ON, useFactory: factory }]);
