import { ChartDrawContext, ChartScaleOptions, ChartTheme } from '../types';

/**
 * The round scale of polar area and radar charts, in the theme's recessive
 * greys. `showsNumbers` writes the scale's values along it; leave them off where
 * the data is drawn over them.
 */
export function buildRadialScale(
  theme: ChartTheme,
  context: ChartDrawContext,
  showsNumbers = true,
): ChartScaleOptions {
  // The radial scale's own type, which the deep-partial scale union otherwise reads as cartesian.
  const type = 'radialLinear' as const;
  return {
    type,
    beginAtZero: true,
    grid: { color: theme.grid },
    angleLines: { color: theme.grid },
    pointLabels: { color: theme.ticks, font: { family: theme.fontFamily, size: theme.fontSize } },
    ticks: {
      display: showsNumbers,
      color: theme.ticks,
      font: { family: theme.fontFamily, size: theme.fontSize },
      // The scale's numbers sit over the data, so they keep a patch of surface behind them.
      backdropColor: theme.surface,
      callback: (value: string | number) => context.valueFormat(Number(value)),
    },
  };
}
