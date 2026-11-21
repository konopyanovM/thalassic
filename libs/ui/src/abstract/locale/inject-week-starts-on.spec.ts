import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Day } from 'date-fns';
import { enUS, ru } from 'date-fns/locale';
import { injectWeekStartsOn } from './inject-week-starts-on';
import { LOCALE_CONFIG } from './locale.config.token';
import { provideWeekStartsOn } from './provide-week-starts-on';

describe('injectWeekStartsOn', () => {
  const resolve = (input: Day | undefined = undefined, configured: Day | undefined = undefined) =>
    TestBed.runInInjectionContext(() => injectWeekStartsOn(signal(input), configured));

  it('defaults to Sunday with no locale', () => {
    expect(resolve()()).toBe(0);
  });

  it('follows the date-fns locale', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } }],
    });

    expect(resolve()()).toBe(1);
  });

  it('follows a Sunday-first date-fns locale', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_CONFIG, useValue: { dateFns: enUS, hourCycle: 'locale' } }],
    });

    expect(resolve()()).toBe(0);
  });

  it('a provided signal wins over the locale', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } },
        provideWeekStartsOn(() => signal<Day>(6)),
      ],
    });

    expect(resolve()()).toBe(6);
  });

  it('the component config wins over the token', () => {
    TestBed.configureTestingModule({
      providers: [provideWeekStartsOn(() => signal<Day>(6))],
    });

    expect(resolve(undefined, 3)()).toBe(3);
  });

  it('the input wins over the config', () => {
    expect(resolve(5, 3)()).toBe(5);
  });

  it('follows a provided signal as it changes', () => {
    const source = signal<Day>(6);
    TestBed.configureTestingModule({ providers: [provideWeekStartsOn(() => source)] });
    const resolved = resolve();

    source.set(2);

    expect(resolved()).toBe(2);
  });
});
