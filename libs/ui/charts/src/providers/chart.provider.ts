import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { deepMerge } from '@thalassic/core';
import { CHART_CONFIG, ChartConfig, DEFAULT_CHART_CONFIG } from '../config';

/** Sets the app-wide chart defaults every chart starts from. */
export const provideThalassicChartConfig = (config: Partial<ChartConfig>): EnvironmentProviders => {
  return makeEnvironmentProviders([
    {
      provide: CHART_CONFIG,
      useValue: deepMerge(DEFAULT_CHART_CONFIG, config),
    },
  ]);
};
