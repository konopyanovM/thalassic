import { CartesianChartInput, ChartDrawContext, ChartPoint, ChartTable } from '../types';
import { parseChartX } from './parse-chart-x';

/**
 * A cartesian chart's values as a table: one column per series, one row per
 * category — or, on a numeric or time axis, per position any series has a
 * value at, in order. Each value is written as the tooltip writes it.
 *
 * @example
 * buildCartesianTable({ xAxis: 'category', categories: ['Mon', 'Tue'],
 *   series: [{ label: 'Sets', points: [3, 4] }] }, context);
 * // { head: ['', 'Sets'], rows: [{ label: 'Mon', cells: ['3'] }, { label: 'Tue', cells: ['4'] }] }
 */
export function buildCartesianTable(
  input: Pick<CartesianChartInput, 'series' | 'xAxis' | 'categories' | 'xFormat'>,
  context: ChartDrawContext,
): ChartTable {
  const head = ['', ...input.series.map((series) => series.label)];

  if (input.xAxis === 'category') {
    const categories = input.categories ?? [];
    return {
      head,
      rows: categories.map((category, position) => ({
        label: input.xFormat ? input.xFormat(category) : category,
        cells: input.series.map((series) => {
          const points: readonly (number | ChartPoint)[] = series.points;
          const plain = points[position];
          if (typeof plain === 'number') return context.valueFormat(plain);
          const named = points.find(
            (point): point is ChartPoint => typeof point !== 'number' && String(point.x) === category,
          );
          return named ? context.valueFormat(named.y) : '';
        }),
      })),
    };
  }

  const positions = new Set<number>();
  const values = input.series.map((series) => {
    const byPosition = new Map<number, number>();
    const points: readonly (number | ChartPoint)[] = series.points;
    points.forEach((point, index) => {
      const x = typeof point === 'number' ? index : parseChartX(point.x);
      const y = typeof point === 'number' ? point : point.y;
      byPosition.set(x, y);
      positions.add(x);
    });
    return byPosition;
  });

  return {
    head,
    rows: [...positions]
      .sort((first, second) => first - second)
      .map((x) => ({
        label: _positionLabel(x, input, context),
        cells: values.map((byPosition) => {
          const y = byPosition.get(x);
          return y === undefined ? '' : context.valueFormat(y);
        }),
      })),
  };
}

/** A row's position written as the axis writes it: a date in full on a time axis. */
function _positionLabel(
  x: number,
  input: Pick<CartesianChartInput, 'xAxis' | 'xFormat'>,
  context: ChartDrawContext,
): string {
  if (input.xAxis === 'time') {
    return input.xFormat
      ? input.xFormat(new Date(x))
      : new Intl.DateTimeFormat(context.locale, { dateStyle: 'medium' }).format(new Date(x));
  }
  return input.xFormat ? input.xFormat(x) : context.valueFormat(x);
}
