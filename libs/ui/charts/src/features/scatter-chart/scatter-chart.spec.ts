import { Component } from '@angular/core';
import { renderChart } from '../../testing/render-chart';
import { ScatterChart } from './scatter-chart';

@Component({
  imports: [ScatterChart],
  template: `
    <tls-scatter-chart
      ariaLabel="Reps against weight"
      [series]="[{ label: 'Sets', points: [{ x: 60, y: 10 }], mark: 'bar' }]" />
  `,
})
class ScatterHost {}

describe('ScatterChart', () => {
  it('draws every series as points, whatever mark it names', async () => {
    const { chart } = await renderChart(ScatterHost);

    expect(chart.created.type).toBe('scatter');
    expect(chart.data.datasets[0]?.type).toBe('scatter');
  });
});

@Component({
  imports: [ScatterChart],
  template: `
    <tls-scatter-chart
      ariaLabel="Sets by day"
      xAxis="category"
      [series]="[{ label: 'Sets', points: [{ x: 'Mon', y: 10 }] }]" />
  `,
})
class CategoryScatterHost {}

describe('ScatterChart on a category axis', () => {
  it('places points on named categories', async () => {
    const { chart } = await renderChart(CategoryScatterHost);

    expect(chart.options).toMatchObject({ scales: { x: { type: 'category' } } });
  });
});
