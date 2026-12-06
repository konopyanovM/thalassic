import { ChartTheme, chartResolvedColor } from '../types';
import { chartColorVariable } from './chart-color-variable';
import { withAlpha } from './with-alpha';

/**
 * The chart's look, read from the theme tokens in force on `host`, so a token
 * set on the chart or any ancestor restyles it. Read again whenever the theme
 * changes: tokens are resolved values by the time they reach the canvas.
 */
export function readChartTheme(host: HTMLElement): ChartTheme {
  const style = getComputedStyle(host);
  const rootFontSize = parseFloat(getComputedStyle(host.ownerDocument.documentElement).fontSize) || 16;
  const read = (name: string): string => style.getPropertyValue(name).trim();
  // A token's length in pixels: tokens are written in px or rem.
  const pixels = (name: string, fallback: number): number => {
    const raw = read(name);
    const value = parseFloat(raw);
    if (!Number.isFinite(value)) return fallback;
    return raw.endsWith('rem') ? value * rootFontSize : value;
  };
  const number = (name: string, fallback: number): number => {
    const value = parseFloat(read(name));
    return Number.isFinite(value) ? value : fallback;
  };
  const areaOpacity = number('--tls-chart-area-opacity', 0.16);
  const color = (resolved: chartResolvedColor): string => read(chartColorVariable(resolved));

  return {
    color,
    wash: (resolved) => withAlpha(color(resolved), areaOpacity),
    surface: read('--tls-chart-surface'),
    grid: read('--tls-chart-grid-color'),
    axis: read('--tls-chart-axis-color'),
    ticks: read('--tls-chart-ticks-color'),
    tooltipBackground: read('--tls-chart-tooltip-background'),
    tooltipColor: read('--tls-chart-tooltip-color'),
    tooltipSecondaryColor: read('--tls-chart-tooltip-secondary-color'),
    tooltipRadius: pixels('--tls-chart-tooltip-radius', 8),
    lineWidth: pixels('--tls-chart-line-width', 2),
    pointRadius: pixels('--tls-chart-point-radius', 4),
    barRadius: pixels('--tls-chart-bar-radius', 4),
    bubbleMaxRadius: pixels('--tls-chart-bubble-max-radius', 24),
    fontFamily: style.fontFamily,
    fontSize: pixels('--font-caption-size', 13),
  };
}
