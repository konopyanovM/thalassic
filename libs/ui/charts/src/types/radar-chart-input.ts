import { ChartOptions } from 'chart.js';
import { ChartRadarSeries } from './chart-radar-series';
import { chartResolvedColor } from './chart-resolved-color';

/** Everything a radar chart is drawn from besides its theme. */
export interface RadarChartInput {
  /** The axes, named around the chart. */
  axes: readonly string[];
  /** The series, each one value per axis. */
  series: readonly ChartRadarSeries[];
  /** Each series' colour, by index. */
  colors: readonly chartResolvedColor[];
  /** Indices of series the legend has hidden. */
  hidden: ReadonlySet<number>;
  /** App-wide Chart.js defaults, merged under what the chart sets. */
  defaults?: ChartOptions | undefined;
  /** The consumer's Chart.js options, merged over everything. */
  options?: ChartOptions | undefined;
}
