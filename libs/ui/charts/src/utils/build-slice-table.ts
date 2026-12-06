import { ChartDrawContext, ChartSlice, ChartTable } from '../types';

/** A chart of slices as a table: a row per slice with its value, hidden ones included. */
export function buildSliceTable(
  slices: readonly ChartSlice[],
  valueHeading: string,
  context: ChartDrawContext,
): ChartTable {
  return {
    head: ['', valueHeading],
    rows: slices.map((slice) => ({ label: slice.label, cells: [context.valueFormat(slice.value)] })),
  };
}
