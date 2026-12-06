import { ChartData } from 'chart.js';
import { mergeChartData } from './merge-chart-data';

describe('mergeChartData', () => {
  it('keeps each dataset object Chart.js tracks, taking the new values onto it', () => {
    const target: ChartData = {
      labels: ['A'],
      datasets: [{ type: 'bar', label: 'Volume', data: [1], stack: 'stack' }],
    };
    const kept = target.datasets[0];

    mergeChartData(target, {
      labels: ['A', 'B'],
      datasets: [{ type: 'bar', label: 'Volume', data: [2, 3], hidden: true }],
    });

    expect(target.datasets[0]).toBe(kept);
    expect(target.datasets[0]).toEqual({ type: 'bar', label: 'Volume', data: [2, 3], hidden: true });
    expect(target.labels).toEqual(['A', 'B']);
  });

  it('replaces a dataset whose type changed, and adds and drops datasets to match', () => {
    const target: ChartData = {
      datasets: [
        { type: 'bar', data: [1] },
        { type: 'line', data: [2] },
      ],
    };
    const first = target.datasets[0];

    mergeChartData(target, { datasets: [{ type: 'line', data: [5] }] });

    expect(target.datasets.length).toBe(1);
    expect(target.datasets[0]).not.toBe(first);
    expect(target.datasets[0]).toEqual({ type: 'line', data: [5] });
  });

  it('drops the labels when the new data has none', () => {
    const target: ChartData = { labels: ['A'], datasets: [] };

    mergeChartData(target, { datasets: [] });

    expect(target.labels).toBeUndefined();
  });
});
