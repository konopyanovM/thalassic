import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { PieChart } from './pie-chart';

@Component({
  imports: [PieChart],
  template: `<tls-pie-chart ariaLabel="Split" [slices]="[{ label: 'Chest', value: 6 }]" />`,
})
class PieHost {}

describe('PieChart', () => {
  it('names even a single slice in its legend', async () => {
    const { chart, element } = await renderChart(PieHost);

    expect(chart.created.type).toBe('pie');
    expect(element.querySelectorAll('.tls-chart__legend-item').length).toBe(1);
  });
});
