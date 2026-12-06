import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { LineChart } from './line-chart';

@Component({
  imports: [LineChart],
  template: `
    <tls-line-chart
      ariaLabel="Estimated max"
      xAxis="time"
      [series]="[{ label: 'Max', points: [{ x: '2026-11-01', y: 95 }, { x: '2026-12-06', y: 100 }] }]" />
  `,
})
class LineHost {}

describe('LineChart', () => {
  it('plots moments on a numeric time axis, fitting the values rather than starting at zero', async () => {
    const { chart } = await renderChart(LineHost);

    expect(chart.created.type).toBe('line');
    expect(chart.options).toMatchObject({ scales: { x: { type: 'linear' }, y: { beginAtZero: false } } });
    expect(chart.data.datasets[0]?.data).toEqual([
      { x: new Date(2026, 10, 1).getTime(), y: 95 },
      { x: new Date(2026, 11, 6).getTime(), y: 100 },
    ]);
  });
});
