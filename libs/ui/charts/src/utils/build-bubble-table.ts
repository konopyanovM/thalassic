import { ChartLabels } from '../config';
import { ChartBubbleSeries, ChartDrawContext, ChartTable, chartValueFormat } from '../types';

/** A bubble chart as a table: a row per bubble, named by its series, with its position and size. */
export function buildBubbleTable(
  series: readonly ChartBubbleSeries[],
  labels: Pick<ChartLabels, 'position' | 'size'>,
  sizeFormat: chartValueFormat,
  context: ChartDrawContext,
): ChartTable {
  return {
    head: ['', labels.position, labels.size],
    rows: series.flatMap((entry) =>
      entry.points.map((point) => ({
        label: entry.label,
        cells: [
          `${context.valueFormat(point.x)}, ${context.valueFormat(point.y)}`,
          sizeFormat(point.size),
        ],
      })),
    ),
  };
}
