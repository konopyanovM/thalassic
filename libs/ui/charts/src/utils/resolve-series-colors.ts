import { isDevMode } from '@angular/core';
import { CHART_SERIES_SLOTS } from '../constants';
import { chartColor, chartResolvedColor, chartSeriesSlot } from '../types';

/**
 * The colour each series is drawn in: its own where it names one, otherwise
 * the first categorical slot no series has claimed, in order. A series past the
 * last free slot is drawn in the neutral colour rather than a generated hue,
 * which no palette check stands behind; a chart with that many series belongs
 * in several charts or an "Other" series.
 *
 * @example
 * resolveSeriesColors([undefined, 'series-1', 'tertiary', undefined]);
 * // ['series-2', 'series-1', 'tertiary', 'series-3']  // slot 1 is claimed; a role claims none
 */
export function resolveSeriesColors(
  colors: readonly (chartColor | undefined)[],
): chartResolvedColor[] {
  const claimed = new Set<chartColor>(colors.filter((color) => color !== undefined));
  const free = CHART_SERIES_SLOTS.filter((slot) => !claimed.has(slot));
  let nextFree = 0;

  return colors.map((color) => {
    if (color !== undefined) return color;

    const slot: chartSeriesSlot | undefined = free[nextFree];
    nextFree += 1;
    if (slot) return slot;

    if (isDevMode()) {
      console.warn(
        'A chart has more series than its palette has colours; the rest are drawn in the neutral colour.',
      );
    }
    return 'neutral';
  });
}
