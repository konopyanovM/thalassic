import { buildCartesianTable } from './build-cartesian-table';
import { TEST_DRAW_CONTEXT } from '../testing/test-chart-theme';

describe('buildCartesianTable', () => {
  it('holds a row per category and a column per series', () => {
    expect(
      buildCartesianTable(
        {
          xAxis: 'category',
          categories: ['Mon', 'Tue'],
          series: [
            { label: 'Sets', points: [3, 4] },
            { label: 'Target', points: [{ x: 'Tue', y: 5 }] },
          ],
        },
        TEST_DRAW_CONTEXT,
      ),
    ).toEqual({
      head: ['', 'Sets', 'Target'],
      rows: [
        { label: 'Mon', cells: ['3', ''] },
        { label: 'Tue', cells: ['4', '5'] },
      ],
    });
  });

  it('holds a row per moment on a time axis, in order, dated in full', () => {
    const table = buildCartesianTable(
      {
        xAxis: 'time',
        series: [{ label: 'Max', points: [{ x: '2026-12-06', y: 100 }, { x: '2026-11-01', y: 95 }] }],
      },
      TEST_DRAW_CONTEXT,
    );

    expect(table.rows.map((row) => row.label)).toEqual(['Nov 1, 2026', 'Dec 6, 2026']);
    expect(table.rows.map((row) => row.cells)).toEqual([['95'], ['100']]);
  });
});
