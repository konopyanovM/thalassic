import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { BarChart } from './bar-chart';

@Component({
  imports: [BarChart],
  template: `
    <tls-bar-chart
      ariaLabel="Volume"
      orientation="horizontal"
      stacked
      [categories]="['Mon', 'Tue']"
      [series]="[
        { label: 'Upper', points: [3, 4] },
        { label: 'Target', points: [5, 5], mark: 'line' },
      ]" />
  `,
})
class BarHost {}

describe('BarChart', () => {
  it('runs bars sideways and stacks them, keeping a line series over the stack', async () => {
    const { chart } = await renderChart(BarHost);

    expect(chart.created.type).toBe('bar');
    expect(chart.options).toMatchObject({ indexAxis: 'y' });
    expect(chart.data.datasets.map((dataset) => dataset.stack)).toEqual(['stack', 'overlay-1']);
  });
});
