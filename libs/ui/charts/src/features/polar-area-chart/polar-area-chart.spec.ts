import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { PolarAreaChart } from './polar-area-chart';

@Component({
  imports: [PolarAreaChart],
  template: `<tls-polar-area-chart ariaLabel="Split" [slices]="[{ label: 'Chest', value: 6 }, { label: 'Back', value: 4 }]" />`,
})
class PolarHost {}

describe('PolarAreaChart', () => {
  it('reaches each slice out on a round scale from zero', async () => {
    const { chart } = await renderChart(PolarHost);

    expect(chart.created.type).toBe('polarArea');
    expect(chart.options).toMatchObject({ scales: { r: { type: 'radialLinear', beginAtZero: true } } });
  });
});
