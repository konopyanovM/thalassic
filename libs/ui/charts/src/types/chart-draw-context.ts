import { chartValueFormat } from './chart-value-format';

/** What a chart is drawn under besides its data and theme. */
export interface ChartDrawContext {
  /** Whether the chart animates: only at the full motion level. */
  animates: boolean;
  /** Whether the layout runs right to left. */
  rightToLeft: boolean;
  /** The app's locale, for dates and numbers. */
  locale: string;
  /** How values are written; the locale's number format when not given. */
  valueFormat: chartValueFormat;
}
