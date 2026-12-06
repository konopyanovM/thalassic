import { chartColor } from './chart-color';

/** One share of a whole, on a pie, doughnut or polar area chart. */
export interface ChartSlice {
  /** Names the slice in the legend, tooltip and table. */
  label: string;
  /** The slice's value. */
  value: number;
  /** The colour the slice is drawn in; see `ChartSeries.color`. */
  color?: chartColor;
}
