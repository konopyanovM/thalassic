import { enUS, kk, ru, tr } from 'date-fns/locale';
import { formatStandalone, titlecaseFirstWord } from './format-standalone';

describe('titlecaseFirstWord', () => {
  it('capitalizes the first letter and leaves the rest as it is', () => {
    expect(titlecaseFirstWord('ноябрь 2026', ru)).toBe('Ноябрь 2026');
    expect(titlecaseFirstWord('iPhone', undefined)).toBe('IPhone');
  });

  it("follows the locale's own capitals", () => {
    expect(titlecaseFirstWord('ilk', tr)).toBe('İlk');
  });

  it('leaves an empty string empty', () => {
    expect(titlecaseFirstWord('', undefined)).toBe('');
  });
});

describe('formatStandalone', () => {
  const november = new Date(2026, 10, 21);

  it('names a month on its own in the nominative, capitalized', () => {
    expect(formatStandalone(november, 'LLLL yyyy', ru)).toBe('Ноябрь 2026');
    expect(formatStandalone(november, 'LLLL yyyy', kk)).toBe('Қараша 2026');
  });

  it('leaves English as it formats', () => {
    expect(formatStandalone(november, 'LLLL yyyy', enUS)).toBe('November 2026');
    expect(formatStandalone(november, 'LLLL yyyy', undefined)).toBe('November 2026');
  });
});
