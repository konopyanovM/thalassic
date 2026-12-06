import { chartColor } from './chart-color';

/** A named set of values on a radar chart, one per axis. */
export interface ChartRadarSeries {
  /** Names the series in the legend, tooltip and table. */
  label: string;
  /** One value per axis, in the order of the chart's `axes`. */
  values: readonly number[];
  /** The colour the series is drawn in; see `ChartSeries.color`. */
  color?: chartColor;
}
