import { deepMerge } from '@thalassic/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { ChartDrawContext, ChartTheme, RadarChartInput } from '../types';
import { buildBaseOptions } from './build-base-options';
import { buildRadialScale } from './build-radial-scale';

/**
 * The Chart.js configuration of a radar chart: one outlined, lightly washed
 * shape per series over the theme's round scale, every series' value on the
 * hovered axis named in the tooltip.
 */
export function buildRadarConfiguration(
  input: RadarChartInput,
  theme: ChartTheme,
  context: ChartDrawContext,
): ChartConfiguration {
  const built: ChartOptions = deepMerge(buildBaseOptions(theme, context, { mode: 'index', intersect: false }), {
    scales: { r: buildRadialScale(theme, context) },
    plugins: {
      tooltip: {
        callbacks: {
          label: (item) => `${item.dataset.label ?? ''}: ${context.valueFormat(Number(item.raw))}`,
        },
      },
    },
  });

  return {
    type: 'radar',
    data: {
      labels: [...input.axes],
      datasets: input.series.map((series, index) => {
        const color = input.colors[index] ?? 'neutral';
        return {
          label: series.label,
          data: [...series.values],
          hidden: input.hidden.has(index),
          borderColor: theme.color(color),
          backgroundColor: theme.wash(color),
          borderWidth: theme.lineWidth,
          pointRadius: theme.pointRadius,
          pointBackgroundColor: theme.color(color),
          pointBorderColor: theme.surface,
          pointBorderWidth: 2,
        };
      }),
    },
    options: deepMerge(deepMerge(input.defaults ?? {}, built), input.options ?? {}),
  };
}
