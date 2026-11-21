import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { kk, ru } from 'date-fns/locale';
import { injectWeekDays } from './inject-week-days';
import { localeWeekDays } from './locale-week-days';
import { LOCALE_CONFIG } from './locale.config.token';

describe('localeWeekDays', () => {
  it('names the days Sunday first in English with no locale', () => {
    expect(localeWeekDays({ hourCycle: 'locale' }, 'short')).toEqual([
      'Su',
      'Mo',
      'Tu',
      'We',
      'Th',
      'Fr',
      'Sa',
    ]);
    expect(localeWeekDays({ hourCycle: 'locale' }, 'abbreviated')[0]).toBe('Sun');
  });

  it("names the days in the locale's own language, each standing alone capitalized", () => {
    expect(localeWeekDays({ dateFns: ru, hourCycle: 'locale' }, 'short')).toEqual([
      'Вс',
      'Пн',
      'Вт',
      'Ср',
      'Чт',
      'Пт',
      'Сб',
    ]);
    expect(localeWeekDays({ dateFns: kk, hourCycle: 'locale' }, 'short')[1]).toBe('Дс');
  });
});

describe('injectWeekDays', () => {
  const resolve = (input: string[] | undefined, configured: string[] | undefined) =>
    TestBed.runInInjectionContext(() => injectWeekDays(signal(input), configured, 'short'));

  it('follows the configured locale when nothing is set', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } }],
    });

    expect(resolve(undefined, undefined)()[1]).toBe('Пн');
  });

  it('the component config wins over the locale', () => {
    const configured = ['1', '2', '3', '4', '5', '6', '7'];

    expect(resolve(undefined, configured)()).toBe(configured);
  });

  it('the input wins over the config', () => {
    const own = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

    expect(resolve(own, ['1', '2', '3', '4', '5', '6', '7'])()).toBe(own);
  });
});
