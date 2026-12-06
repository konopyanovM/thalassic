import { ChartType } from 'chart.js';

/** The Chart.js types a chart of slices is drawn as. */
export type chartSliceType = Extract<ChartType, 'pie' | 'doughnut' | 'polarArea'>;
