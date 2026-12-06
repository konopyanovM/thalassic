import { chartResolvedColor } from '../types';

/**
 * The custom property a colour is read from: a role's theme colour, a
 * categorical slot's series colour, or the neutral series colour.
 *
 * @example
 * chartColorVariable('tertiary');  // '--color-tertiary'
 * chartColorVariable('series-2');  // '--tls-chart-series-2'
 */
export function chartColorVariable(color: chartResolvedColor): string {
  if (color === 'neutral') return '--tls-chart-series-neutral';
  if (color.startsWith('series-')) return `--tls-chart-${color}`;
  return `--color-${color}`;
}
