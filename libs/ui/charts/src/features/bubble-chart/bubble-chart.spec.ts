import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { BubbleChart } from './bubble-chart';

@Component({
  imports: [BubbleChart],
  template: `
    <tls-bubble-chart
      ariaLabel="Sessions"
      [series]="[{ label: 'Week', points: [{ x: 1, y: 2, size: 100 }, { x: 3, y: 4, size: 25 }] }]" />
  `,
})
class BubbleHost {}

describe('BubbleChart', () => {
  it('draws each bubble with an area in proportion to its size, listing them in its table', async () => {
    const { chart, element } = await renderChart(BubbleHost);
    expect(chart.created.type).toBe('bubble');
    // With no theme in a test the largest radius is the token's fallback, 24px.
    expect(chart.data.datasets[0]?.data).toMatchObject([{ r: 24 }, { r: 12 }]);
    expect(element.querySelectorAll('tbody tr').length).toBe(2);
  });
});
