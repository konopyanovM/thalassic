import { chartTimeUnit } from './chart-time-unit';

/** The ticks of a time axis and the calendar step they fall on. */
export interface ChartTimeTicks {
  /** Each tick, as epoch milliseconds at local midnight. */
  values: number[];
  /** The step between ticks, which decides how a tick is written. */
  unit: chartTimeUnit;
}
