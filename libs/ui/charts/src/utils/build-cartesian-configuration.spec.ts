import { buildCartesianConfiguration } from './build-cartesian-configuration';
import { widenSingleMoment } from './widen-single-moment';
import { TEST_CHART_THEME, TEST_DRAW_CONTEXT } from '../testing/test-chart-theme';
import { CartesianChartInput } from '../types';

const input = (overrides: Partial<CartesianChartInput> = {}): CartesianChartInput => ({
  defaultMark: 'bar',
  series: [{ label: 'Volume', points: [1, 2, 3] }],
  colors: ['series-1'],
  hidden: new Set(),
  xAxis: 'category',
  categories: ['A', 'B', 'C'],
  beginAtZero: true,
  stacked: false,
  orientation: 'vertical',
  takesMarks: true,
  ...overrides,
});

const build = (overrides: Partial<CartesianChartInput> = {}) =>
  buildCartesianConfiguration(input(overrides), TEST_CHART_THEME, TEST_DRAW_CONTEXT);

describe('buildCartesianConfiguration', () => {
  it('draws each series in its resolved colour', () => {
    const [dataset] = build().data.datasets;

    expect(dataset.backgroundColor).toBe('color:series-1');
    expect(dataset.label).toBe('Volume');
  });

  it('keeps a line series out of the stack it is drawn over', () => {
    const { data, options } = build({
      stacked: true,
      series: [
        { label: 'Upper', points: [1, 2, 3] },
        { label: 'Lower', points: [1, 1, 1] },
        { label: 'Target', points: [3, 3, 3], mark: 'line' },
      ],
      colors: ['series-1', 'series-2', 'series-3'],
    });

    expect(data.datasets.map((dataset) => dataset.stack)).toEqual([
      'stack',
      'stack',
      'overlay-2',
    ]);
    expect(data.datasets[2].type).toBe('line');
    expect(options?.scales?.['y']).toMatchObject({ stacked: true });
  });

  it('draws a bar mark off a category axis as a line', () => {
    const { data } = build({
      defaultMark: 'line',
      xAxis: 'linear',
      categories: undefined,
      series: [{ label: 'Volume', points: [{ x: 1, y: 2 }], mark: 'bar' }],
    });

    expect(data.datasets[0].type).toBe('line');
  });

  it('ignores a mark on a chart that takes none', () => {
    const { data } = build({
      defaultMark: 'point',
      takesMarks: false,
      xAxis: 'linear',
      categories: undefined,
      series: [{ label: 'Weight', points: [{ x: 1, y: 2 }], mark: 'bar' }],
    });

    expect(data.datasets[0].type).toBe('scatter');
  });

  it('hides a series the legend has hidden', () => {
    expect(build({ hidden: new Set([0]) }).data.datasets[0].hidden).toBe(true);
  });

  it('reads date-only strings as local days on a time axis', () => {
    const { data } = build({
      defaultMark: 'line',
      xAxis: 'time',
      categories: undefined,
      series: [{ label: 'Max', points: [{ x: '2026-12-06', y: 100 }] }],
    });

    expect(data.datasets[0].data).toEqual([{ x: new Date(2026, 11, 6).getTime(), y: 100 }]);
  });

  it('runs bars along the vertical axis when horizontal', () => {
    const { options } = build({ orientation: 'horizontal' });

    expect(options?.indexAxis).toBe('y');
  });

  it('merges consumer options over the themed axes without losing their colours', () => {
    const { options } = buildCartesianConfiguration(
      input({ options: { scales: { y: { max: 10 } } } }),
      TEST_CHART_THEME,
      TEST_DRAW_CONTEXT,
    );

    expect(options?.scales?.['y']).toMatchObject({ max: 10, grid: { color: 'grid' } });
  });

  it('animates only when the context allows it', () => {
    expect(build().options?.animation).toBe(false);
  });

  it('bounds a time axis by the data, widening a single moment to a day around it', () => {
    const moment = new Date(2026, 11, 6).getTime();
    const { options } = build({
      defaultMark: 'line',
      xAxis: 'time',
      categories: undefined,
      series: [{ label: 'Max', points: [{ x: moment, y: 100 }] }],
    });
    const xScale = options?.scales?.['x'];

    expect(xScale).toMatchObject({ bounds: 'data', afterDataLimits: widenSingleMoment });
    const scale = { min: moment, max: moment };
    widenSingleMoment(scale);
    expect(scale.max - scale.min).toBe(86_400_000);
  });

  it('finds tooltip points by position, not by index, off a category axis', () => {
    const { options } = build({
      defaultMark: 'line',
      xAxis: 'time',
      categories: undefined,
      series: [{ label: 'Max', points: [{ x: '2026-12-06', y: 100 }] }],
    });

    expect(options?.interaction).toMatchObject({ mode: 'nearest', axis: 'x', intersect: false });
  });

  it('pairs every series at a category on a category axis', () => {
    expect(build({ defaultMark: 'line' }).options?.interaction).toMatchObject({ mode: 'index' });
  });

  it('runs horizontal bars from the right and keeps the value axis at the start edge, right to left', () => {
    const rightToLeft = { ...TEST_DRAW_CONTEXT, rightToLeft: true };
    const horizontal = buildCartesianConfiguration(input({ orientation: 'horizontal' }), TEST_CHART_THEME, rightToLeft);
    const vertical = buildCartesianConfiguration(input(), TEST_CHART_THEME, rightToLeft);

    expect(horizontal.options?.scales?.['x']).toMatchObject({ reverse: true });
    expect(horizontal.options?.scales?.['y']).toMatchObject({ position: 'right' });
    expect(vertical.options?.scales?.['x']).toMatchObject({ reverse: true });
    expect(vertical.options?.scales?.['y']).toMatchObject({ position: 'right' });
  });
});
