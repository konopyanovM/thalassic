import { ChartOptions } from 'chart.js';
import { orientation } from '@thalassic/ui';
import { chartMark } from './chart-mark';
import { chartResolvedColor } from './chart-resolved-color';
import { ChartSeries } from './chart-series';
import { chartXAxis } from './chart-x-axis';
import { chartXFormat } from './chart-x-format';

/** Everything a cartesian chart is drawn from besides its theme. */
export interface CartesianChartInput {
  /** The mark a series takes unless it names another. */
  defaultMark: chartMark;
  /** The series, in the order they are drawn and listed. */
  series: readonly ChartSeries[];
  /** Each series' colour, by index. */
  colors: readonly chartResolvedColor[];
  /** Indices of series the legend has hidden. */
  hidden: ReadonlySet<number>;
  /** What the horizontal axis measures. */
  xAxis: chartXAxis;
  /** The categories a category axis names, in order. */
  categories?: readonly string[] | undefined;
  /** How positions on the horizontal axis are written. */
  xFormat?: chartXFormat | undefined;
  /** The value axis' lower bound. */
  yMin?: number | undefined;
  /** The value axis' upper bound. */
  yMax?: number | undefined;
  /** Whether the value axis starts at zero whatever the values. */
  beginAtZero: boolean;
  /** Whether bars and areas stack. */
  stacked: boolean;
  /** Which way bars run. */
  orientation: orientation;
  /** Whether a series may name a mark other than the chart's own. */
  takesMarks: boolean;
  /** App-wide Chart.js defaults, merged under what the chart sets. */
  defaults?: ChartOptions | undefined;
  /** The consumer's Chart.js options, merged over everything. */
  options?: ChartOptions | undefined;
}
