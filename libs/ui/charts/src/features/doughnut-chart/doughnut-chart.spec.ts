import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { DoughnutChart } from './doughnut-chart';

@Component({
  imports: [DoughnutChart],
  template: `<tls-doughnut-chart ariaLabel="Split" [slices]="[{ label: 'Chest', value: 6 }, { label: 'Back', value: 4 }]" />`,
})
class DoughnutHost {}

describe('DoughnutChart', () => {
  it('opens its middle', async () => {
    const { chart } = await renderChart(DoughnutHost);

    expect(chart.created.type).toBe('doughnut');
    expect(chart.options).toMatchObject({ cutout: '60%' });
  });
});
