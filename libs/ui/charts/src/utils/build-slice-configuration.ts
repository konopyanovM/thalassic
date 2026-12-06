import { deepMerge } from '@thalassic/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { ChartDrawContext, ChartTheme, SliceChartInput } from '../types';
import { buildBaseOptions } from './build-base-options';
import { buildRadialScale } from './build-radial-scale';

/** The share of a doughnut's radius left open in its middle. */
const DOUGHNUT_CUTOUT = '60%';
/** The gap between slices, in pixels: real space, not a painted line. */
const SLICE_SPACING = 2;

/**
 * The Chart.js configuration of a pie, doughnut or polar area chart. A slice
 * the legend hides is left out of the drawing, the rest keeping the colours
 * they were resolved to, so hiding one never repaints another.
 *
 * @example
 * buildSliceConfiguration({ type: 'pie', slices: [a, b, c], colors: [1, 2, 3], hidden: new Set([1]) }, …);
 * // labels: [a, c], colours: [slot 1, slot 3]  // b left out, c keeps slot 3
 */
export function buildSliceConfiguration(
  input: SliceChartInput,
  theme: ChartTheme,
  context: ChartDrawContext,
): ChartConfiguration {
  const shown = input.slices
    .map((slice, index) => ({ slice, color: input.colors[index] ?? 'neutral', index }))
    .filter((entry) => !input.hidden.has(entry.index));
  const polar = input.type === 'polarArea';

  const built: ChartOptions = deepMerge(buildBaseOptions(theme, context, { mode: 'nearest', intersect: true }), {
    ...(input.type === 'doughnut' ? { cutout: DOUGHNUT_CUTOUT } : {}),
    // The rings alone mark the scale: Chart.js draws its numbers beneath the
    // slices, which would cover them, and the tooltip and table carry the values.
    ...(polar ? { scales: { r: buildRadialScale(theme, context, false) } } : {}),
    plugins: {
      tooltip: {
        callbacks: {
          label: (item) => `${item.label}: ${context.valueFormat(Number(item.raw))}`,
        },
      },
    },
  });

  return {
    type: input.type,
    data: {
      labels: shown.map((entry) => entry.slice.label),
      datasets: [
        {
          data: shown.map((entry) => entry.slice.value),
          backgroundColor: shown.map((entry) => theme.color(entry.color)),
          // Polar segments share edges, so they are parted by a ring in the
          // surface colour; pie and doughnut slices by real space.
          borderWidth: polar ? 2 : 0,
          borderColor: theme.surface,
          ...(polar ? {} : { spacing: SLICE_SPACING }),
          hoverOffset: 4,
        },
      ],
    },
    options: deepMerge(deepMerge(input.defaults ?? {}, built), input.options ?? {}),
  };
}
