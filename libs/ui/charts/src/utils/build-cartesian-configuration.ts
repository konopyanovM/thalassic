import { isDevMode } from '@angular/core';
import { deepMerge } from '@thalassic/core';
import {
  ChartConfiguration,
  ChartDataset,
  ChartOptions,
  ChartType,
  CoreInteractionOptions,
  Point,
  Scale,
  TooltipItem,
} from 'chart.js';
import {
  CartesianChartInput,
  ChartDrawContext,
  chartMark,
  ChartPoint,
  ChartScaleOptions,
  ChartSeries,
  ChartTheme,
  chartTimeUnit,
} from '../types';
import { buildBaseOptions } from './build-base-options';
import { buildTimeTicks } from './build-time-ticks';
import { deriveCategories } from './derive-categories';
import { formatTimeTick } from './format-time-tick';
import { parseChartX } from './parse-chart-x';
import { widenSingleMoment } from './widen-single-moment';

/** The widest a bar is drawn, however few share the axis. */
const BAR_MAX_THICKNESS = 48;
/** The room a time-axis tick label needs, which sets how many ticks fit. */
const TIME_TICK_SPACING = 72;
/** The stack every stacking series joins. */
const STACK = 'stack';

/**
 * The Chart.js configuration of a line, area, bar or scatter chart: one
 * dataset per series in its mark, the index axis the chart's `xAxis`, one value
 * axis, the theme's colours, and the consumer's `options` merged deeply over
 * all of it. A series drawn as a line or points never stacks, so a target or an
 * average reads against the stacked total; a bar mark needs a category axis
 * and is drawn as a line on any other.
 *
 * @example
 * buildCartesianConfiguration({
 *   defaultMark: 'bar', stacked: true, xAxis: 'category', categories: ['Mon', 'Tue'],
 *   series: [{ label: 'Upper', points: [3, 4] }, { label: 'Target', points: [5, 5], mark: 'line' }],
 *   …
 * }, theme, context);
 * // datasets: [{ type: 'bar', stack: 'stack' }, { type: 'line', stack: 'overlay-1' }]  // the line overlays
 */
export function buildCartesianConfiguration(
  input: CartesianChartInput,
  theme: ChartTheme,
  context: ChartDrawContext,
): ChartConfiguration {
  const horizontal = _isSideways(input);
  const categories = _categories(input);
  const datasets = input.series.map((series, index) =>
    _dataset(series, index, input, theme, categories),
  );
  const interaction = _interaction(input);
  const timeUnit: { current: chartTimeUnit } = { current: 'day' };

  const indexScale = _indexScale(input, theme, context, timeUnit);
  const valueScale = _valueScale(input, theme, context);
  const built: ChartOptions = deepMerge(buildBaseOptions(theme, context, interaction), {
    indexAxis: horizontal ? 'y' : 'x',
    scales: horizontal ? { x: valueScale, y: indexScale } : { x: indexScale, y: valueScale },
    plugins: {
      tooltip: {
        callbacks: {
          title: (items) => _tooltipTitle(items, input, context),
          label: (item) => {
            const value = horizontal ? item.parsed.x : item.parsed.y;
            return `${item.dataset.label ?? ''}: ${value === null ? '' : context.valueFormat(value)}`;
          },
        },
      },
    },
  });

  return {
    type: _chartType(input.defaultMark),
    data: input.xAxis === 'category' ? { labels: _categories(input), datasets } : { datasets },
    options: deepMerge(deepMerge(input.defaults ?? {}, built), input.options ?? {}),
  };
}

/**
 * How the tooltip finds its marks. Lines and areas name every series at the
 * hovered place: on a category axis by category, which `index` pairs; on a
 * numeric or time axis by position, since series need not share their x values
 * and pairing them by index would mix dates. Bars and points name the mark
 * under the pointer.
 */
function _interaction(input: CartesianChartInput): Partial<CoreInteractionOptions> {
  if (input.defaultMark !== 'line' && input.defaultMark !== 'area') return { mode: 'nearest', intersect: true };
  if (input.xAxis === 'category') return { mode: 'index', intersect: false };
  return { mode: 'nearest', axis: 'x', intersect: false };
}

/** Whether the chart's bars run sideways, which turns its axes about. */
function _isSideways(input: Pick<CartesianChartInput, 'defaultMark' | 'orientation'>): boolean {
  return input.defaultMark === 'bar' && input.orientation === 'horizontal';
}

/** The Chart.js type a chart of `mark` is drawn as. */
function _chartType(mark: chartMark): ChartType {
  if (mark === 'bar') return 'bar';
  if (mark === 'point') return 'scatter';
  return 'line';
}

/** The categories a category axis names: given, or the points' own in order of appearance. */
function _categories(input: CartesianChartInput): string[] {
  return input.categories ? [...input.categories] : deriveCategories(input.series);
}

/** The mark a series is drawn as on this chart. */
function _markOf(series: ChartSeries, input: CartesianChartInput): chartMark {
  const requested = input.takesMarks ? (series.mark ?? input.defaultMark) : input.defaultMark;
  if (requested === 'bar' && input.xAxis !== 'category') {
    if (isDevMode()) {
      console.warn(`Series "${series.label}" asks for bars, which need a category axis; it is drawn as a line.`);
    }
    return 'line';
  }
  return requested;
}

/** One series as a Chart.js dataset in its mark. */
function _dataset(
  series: ChartSeries,
  index: number,
  input: CartesianChartInput,
  theme: ChartTheme,
  categories: readonly string[],
): ChartDataset {
  const mark = _markOf(series, input);
  const resolved = input.colors[index] ?? 'neutral';
  const color = theme.color(resolved);
  const stacks = mark === 'bar' || mark === 'area';
  const common = {
    label: series.label,
    data: _data(series, input, categories),
    hidden: input.hidden.has(index),
    // Lines and points draw over bars and areas.
    order: stacks ? 1 : 0,
    ...(input.stacked ? { stack: stacks ? STACK : `overlay-${index}` } : {}),
  };

  if (mark === 'bar') {
    return {
      ...common,
      type: 'bar',
      backgroundColor: color,
      // A stacked segment is square and parted from the next by a gap in the
      // surface colour; a lone bar rounds the end away from its baseline.
      borderRadius: input.stacked ? 0 : theme.barRadius,
      borderSkipped: 'start',
      borderWidth: input.stacked ? 2 : 0,
      borderColor: theme.surface,
      maxBarThickness: BAR_MAX_THICKNESS,
    };
  }

  const line = {
    ...common,
    borderColor: color,
    backgroundColor: color,
    borderWidth: theme.lineWidth,
    pointRadius: theme.pointRadius,
    pointHoverRadius: theme.pointRadius + 2,
    pointBackgroundColor: color,
    // A ring in the surface colour keeps overlapping points apart.
    pointBorderColor: theme.surface,
    pointBorderWidth: 2,
    tension: 0,
  };

  if (mark === 'point') {
    return input.defaultMark === 'point'
      ? { ...line, type: 'scatter' }
      : { ...line, type: 'line', showLine: false };
  }

  if (mark === 'area') {
    return {
      ...line,
      type: 'line',
      backgroundColor: theme.wash(resolved),
      fill: input.stacked ? 'stack' : 'origin',
    };
  }

  return { ...line, type: 'line', fill: false };
}

/**
 * A series' values in the form its axes read: on a category axis one value per
 * category, matched by position for plain numbers and by name for points (a
 * category a series holds no point for is a gap); on any other axis, points.
 */
function _data(
  series: ChartSeries,
  input: CartesianChartInput,
  categories: readonly string[],
): (number | null)[] | Point[] {
  const points: readonly (number | ChartPoint)[] = series.points;

  if (input.xAxis === 'category') {
    const byName = new Map<string, number>();
    for (const point of points) {
      if (typeof point !== 'number') byName.set(String(point.x), point.y);
    }
    return categories.map((category, position) => {
      const plain = points[position];
      if (typeof plain === 'number') return plain;
      return byName.get(category) ?? null;
    });
  }

  return points.map((point, position) =>
    typeof point === 'number'
      ? { x: position, y: point }
      : { x: parseChartX(point.x), y: point.y },
  );
}

/** The axis the series run along: categories, numbers, or calendar time. */
function _indexScale(
  input: CartesianChartInput,
  theme: ChartTheme,
  context: ChartDrawContext,
  timeUnit: { current: chartTimeUnit },
): ChartScaleOptions {
  const horizontal = _isSideways(input);
  const shared = {
    stacked: input.stacked,
    // Right to left the horizontal axis runs from the right; a sideways bar
    // chart's index axis is the vertical one, which keeps its order.
    reverse: context.rightToLeft && !horizontal,
    ...(context.rightToLeft && horizontal ? { position: 'right' as const } : {}),
    // Grid lines across the series' run add clutter, not reading help.
    grid: { display: false },
    border: { color: theme.axis },
  };

  if (input.xAxis === 'category') {
    return {
      ...shared,
      type: 'category',
      ticks: {
        color: theme.ticks,
        font: _tickFont(theme),
        callback(this: Scale, value: string | number) {
          const label = this.getLabelForValue(Number(value));
          return input.xFormat ? input.xFormat(label) : label;
        },
      },
    };
  }

  if (input.xAxis === 'time') {
    return {
      ...shared,
      type: 'linear',
      // The axis spans the data alone: the default rounds its ends out to round
      // numbers, which in epoch milliseconds adds weeks of empty time.
      bounds: 'data',
      afterDataLimits: widenSingleMoment,
      afterBuildTicks: (scale: Scale) => {
        const maxTicks = Math.max(2, Math.floor(scale.width / TIME_TICK_SPACING));
        const ticks = buildTimeTicks(scale.min, scale.max, maxTicks);
        timeUnit.current = ticks.unit;
        scale.ticks = ticks.values.map((value) => ({ value }));
      },
      ticks: {
        color: theme.ticks,
        font: _tickFont(theme),
        callback: (value: string | number) =>
          input.xFormat
            ? input.xFormat(new Date(Number(value)))
            : formatTimeTick(Number(value), timeUnit.current, context.locale),
      },
    };
  }

  return {
    ...shared,
    type: 'linear',
    ticks: {
      color: theme.ticks,
      font: _tickFont(theme),
      callback: (value: string | number) =>
        input.xFormat ? input.xFormat(Number(value)) : context.valueFormat(Number(value)),
    },
  };
}

/** The one value axis every series shares. */
function _valueScale(
  input: CartesianChartInput,
  theme: ChartTheme,
  context: ChartDrawContext,
): ChartScaleOptions {
  const horizontal = _isSideways(input);
  return {
    type: 'linear',
    stacked: input.stacked,
    beginAtZero: input.beginAtZero,
    // Right to left, sideways bars grow from the right, and an upright value
    // axis stands at the start edge, which is the right.
    ...(context.rightToLeft && horizontal ? { reverse: true } : {}),
    ...(context.rightToLeft && !horizontal ? { position: 'right' as const } : {}),
    ...(input.yMin === undefined ? {} : { min: input.yMin }),
    ...(input.yMax === undefined ? {} : { max: input.yMax }),
    grid: { color: theme.grid },
    border: { display: false },
    ticks: {
      color: theme.ticks,
      font: _tickFont(theme),
      callback: (value: string | number) => context.valueFormat(Number(value)),
    },
  };
}

/** The font axis labels are set in. */
function _tickFont(theme: ChartTheme): { family: string; size: number } {
  return { family: theme.fontFamily, size: theme.fontSize };
}

/** The tooltip's heading: the hovered category, moment or position. */
function _tooltipTitle(
  items: TooltipItem<ChartType>[],
  input: CartesianChartInput,
  context: ChartDrawContext,
): string {
  const [first] = items;
  if (!first) return '';
  if (input.xAxis === 'category') {
    return input.xFormat ? input.xFormat(first.label) : first.label;
  }

  const horizontal = _isSideways(input);
  const x = horizontal ? first.parsed.y : first.parsed.x;
  if (x === null) return '';
  if (input.xAxis === 'time') {
    return input.xFormat
      ? input.xFormat(new Date(x))
      : new Intl.DateTimeFormat(context.locale, { dateStyle: 'medium' }).format(new Date(x));
  }
  return input.xFormat ? input.xFormat(x) : context.valueFormat(x);
}
