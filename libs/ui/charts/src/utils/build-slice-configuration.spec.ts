import { buildSliceConfiguration } from './build-slice-configuration';
import { TEST_CHART_THEME, TEST_DRAW_CONTEXT } from '../testing/test-chart-theme';

describe('buildSliceConfiguration', () => {
  const slices = [
    { label: 'Chest', value: 6 },
    { label: 'Back', value: 4 },
    { label: 'Legs', value: 8 },
  ];

  it('draws each slice in its colour, a doughnut with its hole', () => {
    const { data, options } = buildSliceConfiguration(
      {
        type: 'doughnut',
        slices,
        colors: ['series-1', 'series-2', 'series-3'],
        hidden: new Set(),
      },
      TEST_CHART_THEME,
      TEST_DRAW_CONTEXT,
    );

    expect(data.labels).toEqual(['Chest', 'Back', 'Legs']);
    expect(data.datasets[0].backgroundColor).toEqual([
      'color:series-1',
      'color:series-2',
      'color:series-3',
    ]);
    expect(options).toMatchObject({ cutout: '60%' });
  });

  it('leaves out a slice the legend has hidden, keeping the others their colours', () => {
    const { data } = buildSliceConfiguration(
      {
        type: 'pie',
        slices,
        colors: ['series-1', 'series-2', 'series-3'],
        hidden: new Set([1]),
      },
      TEST_CHART_THEME,
      TEST_DRAW_CONTEXT,
    );

    expect(data.labels).toEqual(['Chest', 'Legs']);
    expect(data.datasets[0].backgroundColor).toEqual(['color:series-1', 'color:series-3']);
  });
});
