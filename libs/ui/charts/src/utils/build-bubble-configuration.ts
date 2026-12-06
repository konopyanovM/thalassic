import { deepMerge } from '@thalassic/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { BubbleChartInput, ChartDrawContext, ChartTheme } from '../types';
import { bubbleRadii } from './bubble-radii';
import { buildBaseOptions } from './build-base-options';

/** A bubble as drawn: its position, its radius, and the size the radius stands for. */
interface DrawnBubble {
  /** Horizontal position. */
  x: number;
  /** Vertical position. */
  y: number;
  /** Radius in pixels. */
  r: number;
  /** The magnitude the area stands for, written in the tooltip. */
  size: number;
}

/**
 * The Chart.js configuration of a bubble chart. Every bubble's area is in
 * proportion to its size across all series together, so bubbles of different
 * series compare as directly as bubbles of one.
 */
export function buildBubbleConfiguration(
  input: BubbleChartInput,
  theme: ChartTheme,
  context: ChartDrawContext,
): ChartConfiguration {
  const radii = bubbleRadii(
    input.series.flatMap((series) => series.points.map((point) => point.size)),
    theme.bubbleMaxRadius,
  );
  let nextRadius = 0;
  const axis = {
    type: 'linear' as const,
    // Headroom past the outermost values, so the largest bubbles there are not cut off.
    grace: '10%',
    grid: { color: theme.grid },
    border: { display: false },
    ticks: {
      color: theme.ticks,
      font: { family: theme.fontFamily, size: theme.fontSize },
      callback: (value: string | number) => context.valueFormat(Number(value)),
    },
  };

  const built: ChartOptions = deepMerge(buildBaseOptions(theme, context, { mode: 'nearest', intersect: true }), {
    scales: {
      x: { ...axis, reverse: context.rightToLeft },
      // Right to left the value axis stands at the start edge, which is the right.
      y: context.rightToLeft ? { ...axis, position: 'right' } : axis,
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: (item) => {
            const bubble = item.raw;
            if (!_isDrawnBubble(bubble)) return item.dataset.label ?? '';
            return `${item.dataset.label ?? ''}: ${context.valueFormat(bubble.x)}, ${context.valueFormat(bubble.y)} · ${input.sizeFormat(bubble.size)}`;
          },
        },
      },
    },
  });

  return {
    type: 'bubble',
    data: {
      datasets: input.series.map((series, index) => {
        const color = input.colors[index] ?? 'neutral';
        return {
          label: series.label,
          hidden: input.hidden.has(index),
          data: series.points.map((point): DrawnBubble => {
            const r = radii[nextRadius] ?? 0;
            nextRadius += 1;
            return { x: point.x, y: point.y, r, size: point.size };
          }),
          backgroundColor: theme.wash(color),
          borderColor: theme.color(color),
          borderWidth: theme.lineWidth,
        };
      }),
    },
    options: deepMerge(deepMerge(input.defaults ?? {}, built), input.options ?? {}),
  };
}

/** Whether a tooltip's raw value is a bubble this chart drew, which carries its size. */
function _isDrawnBubble(raw: unknown): raw is DrawnBubble {
  return typeof raw === 'object' && raw !== null && 'size' in raw && typeof raw.size === 'number';
}
