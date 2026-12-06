import { ChartBubblePoint } from './chart-bubble-point';
import { chartColor } from './chart-color';

/** A named set of bubbles. */
export interface ChartBubbleSeries {
  /** Names the series in the legend, tooltip and table. */
  label: string;
  /** The bubbles. */
  points: readonly ChartBubblePoint[];
  /** The colour the series is drawn in; see `ChartSeries.color`. */
  color?: chartColor;
}
