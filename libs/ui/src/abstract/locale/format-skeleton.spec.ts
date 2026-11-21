import { enUS, kk, ru } from 'date-fns/locale';
import { formatSkeleton, formatSkeletonRange } from './format-skeleton';

/**
 * ICU writes thin and no-break spaces and locale-specific dashes, which differ between ICU
 * versions; the order of the parts is what these specs pin, so the separators are normalized.
 */
const plain = (text: string): string => text.replace(/\s+/gu, ' ').replace(/ ?[–—] ?/gu, ' - ');

describe('formatSkeleton', () => {
  const date = new Date(2026, 10, 21);
  const monthDayYear: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };

  it('orders the parts as the locale writes a date', () => {
    expect(plain(formatSkeleton(date, monthDayYear, enUS))).toBe('Nov 21, 2026');
    expect(plain(formatSkeleton(date, monthDayYear, ru))).toBe('21 нояб. 2026 г.');
    expect(plain(formatSkeleton(date, monthDayYear, kk))).toBe('2026 ж. 21 қар.');
  });

  it('writes English with no locale, as date-fns does', () => {
    expect(plain(formatSkeleton(date, { month: 'short', day: 'numeric' }, undefined))).toBe('Nov 21');
  });
});

describe('formatSkeletonRange', () => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };

  it('shares what both ends have in common', () => {
    expect(plain(formatSkeletonRange(new Date(2026, 10, 16), new Date(2026, 10, 22), options, enUS))).toBe(
      'Nov 16 - 22, 2026',
    );
    expect(plain(formatSkeletonRange(new Date(2026, 10, 16), new Date(2026, 10, 22), options, ru))).toBe(
      '16 - 22 нояб. 2026 г.',
    );
  });

  it('names both months when the range crosses one', () => {
    expect(plain(formatSkeletonRange(new Date(2026, 10, 30), new Date(2026, 11, 6), options, enUS))).toBe(
      'Nov 30 - Dec 6, 2026',
    );
  });
});
