import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { AreaChart } from './area-chart';

@Component({
  imports: [AreaChart],
  template: `
    <tls-area-chart
      ariaLabel="Load"
      stacked
      [categories]="['Mon', 'Tue']"
      [series]="[{ label: 'Easy', points: [1, 2] }, { label: 'Hard', points: [2, 1] }]" />
  `,
})
class AreaHost {}

describe('AreaChart', () => {
  it('fills each stacked area onto the one below', async () => {
    const { chart } = await renderChart(AreaHost);

    expect(chart.data.datasets).toMatchObject([{ fill: 'stack' }, { fill: 'stack' }]);
  });
});
