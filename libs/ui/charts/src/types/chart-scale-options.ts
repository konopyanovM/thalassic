import { ChartOptions } from 'chart.js';

/** One scale's options as a chart's `scales` takes them: every property optional, all the way down. */
export type ChartScaleOptions = NonNullable<ChartOptions['scales']>[string];
