import { ChartData } from 'chart.js';

/**
 * Takes new chart data onto the data a Chart.js chart already holds, keeping
 * each dataset object it tracks: Chart.js forgets a dataset whose object leaves
 * `data.datasets` and draws its replacement from scratch, so replacing them
 * would replay the opening animation on every change. A dataset whose type
 * changed is replaced, as Chart.js must rebuild it anyway; extra datasets are
 * added or dropped to match.
 *
 * @example
 * mergeChartData(chart.data, { datasets: [{ type: 'bar', data: [2, 3] }] });
 * // chart.data.datasets[0] is the same object, now holding [2, 3]
 */
export function mergeChartData(target: ChartData, source: ChartData): void {
  if (source.labels) target.labels = source.labels;
  else delete target.labels;

  source.datasets.forEach((dataset, index) => {
    const existing = target.datasets[index];
    if (!existing || existing.type !== dataset.type) {
      target.datasets[index] = dataset;
      return;
    }
    for (const key of Object.keys(existing)) {
      if (!(key in dataset)) Reflect.deleteProperty(existing, key);
    }
    Object.assign(existing, dataset);
  });
  target.datasets.length = source.datasets.length;
}
