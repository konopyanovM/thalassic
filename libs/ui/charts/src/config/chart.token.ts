import { InjectionToken } from '@angular/core';
import { ChartConfig, DEFAULT_CHART_CONFIG } from './chart.config';

/** The app-wide chart defaults; see `provideThalassicChartConfig`. */
export const CHART_CONFIG = new InjectionToken<ChartConfig>('CHART_CONFIG', {
  factory: () => DEFAULT_CHART_CONFIG,
});
