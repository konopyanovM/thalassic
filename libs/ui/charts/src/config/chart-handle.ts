import { Chart } from 'chart.js';

/** The part of a Chart.js chart a kit chart drives: its data and options, redrawn in place. */
export type ChartHandle = Pick<Chart, 'data' | 'options' | 'update' | 'destroy'>;
