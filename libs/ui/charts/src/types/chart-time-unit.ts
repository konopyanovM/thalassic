import { TimeUnit } from 'chart.js';

/** The calendar steps a time axis ticks at: Chart.js's time units a chart axis uses. */
export type chartTimeUnit = Extract<TimeUnit, 'day' | 'month' | 'year'>;
