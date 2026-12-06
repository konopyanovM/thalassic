import { ChartOptions } from 'chart.js';
import { chartResolvedColor } from './chart-resolved-color';
import { ChartSlice } from './chart-slice';
import { chartSliceType } from './chart-slice-type';

/** Everything a chart of slices is drawn from besides its theme. */
export interface SliceChartInput {
  /** How the slices are drawn. */
  type: chartSliceType;
  /** The slices, in order. */
  slices: readonly ChartSlice[];
  /** Each slice's colour, by index. */
  colors: readonly chartResolvedColor[];
  /** Indices of slices the legend has hidden. */
  hidden: ReadonlySet<number>;
  /** App-wide Chart.js defaults, merged under what the chart sets. */
  defaults?: ChartOptions | undefined;
  /** The consumer's Chart.js options, merged over everything. */
  options?: ChartOptions | undefined;
}
