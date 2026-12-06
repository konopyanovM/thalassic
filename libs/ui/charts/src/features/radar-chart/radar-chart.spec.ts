import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { RadarChart } from './radar-chart';

@Component({
  imports: [RadarChart],
  template: `
    <tls-radar-chart
      ariaLabel="Profile"
      [axes]="['Strength', 'Endurance', 'Mobility']"
      [series]="[{ label: 'Now', values: [3, 4, 2] }]" />
  `,
})
class RadarHost {}

describe('RadarChart', () => {
  it('names its axes around the chart and holds a row per axis in its table', async () => {
    const { chart, element } = await renderChart(RadarHost);

    expect(chart.created.type).toBe('radar');
    expect(chart.data.labels).toEqual(['Strength', 'Endurance', 'Mobility']);
    expect(element.querySelectorAll('tbody tr').length).toBe(3);
  });
});
