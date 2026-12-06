import { ChartOptions } from 'chart.js';

/** Words a chart writes in its table for assistive technology; set them in the app's language. */
export interface ChartLabels {
  /** Heads the column of values in a chart of slices. */
  value: string;
  /** Heads the column of bubble positions. */
  position: string;
  /** Heads the column of bubble sizes. */
  size: string;
}

/** App-wide defaults every chart starts from. */
export interface ChartConfig {
  /** Words the charts write for assistive technology. */
  labels: ChartLabels;
  /**
   * Chart.js options merged deeply under what each chart sets for itself, so a
   * chart's own inputs and its `options` still win.
   */
  options: ChartOptions;
}

/** The defaults a chart starts from when the app configures none. */
export const DEFAULT_CHART_CONFIG: ChartConfig = {
  /** English words, for an app that sets none of its own. */
  labels: {
    value: 'Value',
    position: 'Position',
    size: 'Size',
  },
  /** No defaults of its own: each chart sets what its type needs. */
  options: {},
};
