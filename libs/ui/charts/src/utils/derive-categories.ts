import { ChartSeries } from '../types';

/**
 * The categories a category axis names when the chart is given none: every
 * point's own name, in the order the series first mention them.
 *
 * @example
 * deriveCategories([{ points: [{ x: 'Mon', y: 1 }, { x: 'Tue', y: 2 }] }, { points: [{ x: 'Wed', y: 3 }] }]);
 * // ['Mon', 'Tue', 'Wed']
 */
export function deriveCategories(series: readonly Pick<ChartSeries, 'points'>[]): string[] {
  const names = new Set<string>();
  for (const entry of series) {
    for (const point of entry.points) {
      if (typeof point !== 'number') names.add(String(point.x));
    }
  }
  return [...names];
}
