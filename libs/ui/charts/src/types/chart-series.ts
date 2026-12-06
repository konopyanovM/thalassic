import { chartColor } from './chart-color';
import { chartMark } from './chart-mark';
import { ChartPoint } from './chart-point';

/** A named run of values on a cartesian chart. */
export interface ChartSeries {
  /** Names the series in the legend, tooltip and table. */
  label: string;
  /**
   * The values: positioned points, or plain numbers read against the chart's
   * `categories` by index.
   */
  points: readonly ChartPoint[] | readonly number[];
  /**
   * The colour the series is drawn in. Left out, the series takes the next
   * categorical slot no other series has claimed, in order — so a chart whose
   * series can be filtered gives each its own slot, keeping an entity's colour
   * when others come and go.
   */
  color?: chartColor;
  /**
   * Draws the series as another mark than the chart's own, on the same axes:
   * a target line over bars, bars under a trend. A `line` or `point` series
   * never joins a stack. Taken by line, area and bar charts only.
   */
  mark?: chartMark;
}
