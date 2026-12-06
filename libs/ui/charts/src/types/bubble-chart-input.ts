import { ChartOptions } from 'chart.js';
import { ChartBubbleSeries } from './chart-bubble-series';
import { chartResolvedColor } from './chart-resolved-color';
import { chartValueFormat } from './chart-value-format';

/** Everything a bubble chart is drawn from besides its theme. */
export interface BubbleChartInput {
  /** The series of bubbles. */
  series: readonly ChartBubbleSeries[];
  /** Each series' colour, by index. */
  colors: readonly chartResolvedColor[];
  /** Indices of series the legend has hidden. */
  hidden: ReadonlySet<number>;
  /** How a bubble's size is written. */
  sizeFormat: chartValueFormat;
  /** App-wide Chart.js defaults, merged under what the chart sets. */
  defaults?: ChartOptions | undefined;
  /** The consumer's Chart.js options, merged over everything. */
  options?: ChartOptions | undefined;
}
