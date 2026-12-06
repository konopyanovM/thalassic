import { ChartDrawContext, ChartRadarSeries, ChartTable } from '../types';

/** A radar chart as a table: a row per axis, a column per series. */
export function buildRadarTable(
  axes: readonly string[],
  series: readonly ChartRadarSeries[],
  context: ChartDrawContext,
): ChartTable {
  return {
    head: ['', ...series.map((entry) => entry.label)],
    rows: axes.map((axis, position) => ({
      label: axis,
      cells: series.map((entry) => {
        const value = entry.values[position];
        return value === undefined ? '' : context.valueFormat(value);
      }),
    })),
  };
}
