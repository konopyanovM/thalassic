import { resolveSeriesColors } from './resolve-series-colors';

describe('resolveSeriesColors', () => {
  it('gives unset series the slots in order', () => {
    expect(resolveSeriesColors([undefined, undefined, undefined])).toEqual([
      'series-1',
      'series-2',
      'series-3',
    ]);
  });

  it('keeps an explicit colour and skips the slot it claims', () => {
    expect(resolveSeriesColors([undefined, 'series-1', undefined])).toEqual([
      'series-2',
      'series-1',
      'series-3',
    ]);
  });

  it('leaves a role colour claiming no slot', () => {
    expect(resolveSeriesColors(['tertiary', undefined])).toEqual(['tertiary', 'series-1']);
  });

  it('draws a series past the last free slot in the neutral colour', () => {
    const colors = resolveSeriesColors(Array.from({ length: 9 }, () => undefined));

    expect(colors[7]).toBe('series-8');
    expect(colors[8]).toBe('neutral');
  });
});
