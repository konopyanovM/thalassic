import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Day } from 'date-fns';
import { ru } from 'date-fns/locale';
import { LOCALE_CONFIG, provideWeekStartsOn } from '../../../abstract/locale';
import { Icon } from '../../icon';
import { DateTimePicker } from './date-time-picker';
import { dateTimePickerMode } from './date-time-picker.types';

@Component({
  imports: [DateTimePicker],
  template: `<tls-date-time-picker
    [value]="value()"
    [mode]="mode()"
    [inline]="inline()"
    [minDate]="minDate()"
  />`,
})
class HostComponent {
  public readonly value = signal<Date | null>(null);
  public readonly mode = signal<dateTimePickerMode>('calendar');
  public readonly inline = signal(false);
  public readonly minDate = signal<Date | null>(null);
  public readonly picker = viewChild.required(DateTimePicker);
}

/**
 * Characterization tests for the overlay behavior DateTimePicker delegates to
 * the shared Popover (trigger toggles the panel, selecting a day in calendar
 * mode dismisses it, inline mode renders in place, Escape/backdrop dismiss).
 * These pin the observable behavior so it survives the planned extraction of a
 * shared overlay primitive.
 */
describe('DateTimePicker', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;

  const queryTrigger = () =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.tls-date-time-picker__trigger',
    );
  const queryPopover = () => overlayContainerElement.querySelector<HTMLElement>('.tls-popover');
  const queryHeader = (root: HTMLElement = overlayContainerElement) =>
    root.querySelector<HTMLButtonElement>(
      '.tls-date-picker-calendar__header-button, .tls-month-picker__header-button, .tls-year-picker__header-button',
    );
  const queryNavigation = (root: HTMLElement = overlayContainerElement) =>
    Array.from(root.querySelectorAll<HTMLButtonElement>('.tls-date-picker-calendar__nav'));
  const toggle = () => {
    queryTrigger()?.click();
    fixture.detectChanges();
  };
  const queryDays = () =>
    Array.from(overlayContainerElement.querySelectorAll<HTMLButtonElement>('.tls-date-picker-calendar__day'));

  const setup = async () => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    overlayContainer = TestBed.inject(OverlayContainer);
    overlayContainerElement = overlayContainer.getContainerElement();
  });

  afterEach(() => {
    overlayContainer.ngOnDestroy();
  });

  it('should create', async () => {
    await setup();
    expect(host.picker()).toBeTruthy();
  });

  describe('popover (non-inline)', () => {
    beforeEach(setup);

    it('should render a trigger that is collapsed by default', () => {
      const trigger = queryTrigger();
      expect(trigger).not.toBeNull();
      expect(trigger?.getAttribute('aria-expanded')).toBe('false');
      expect(queryPopover()).toBeNull();
    });

    it('should open the popover on trigger click', () => {
      queryTrigger()?.click();
      fixture.detectChanges();

      expect(queryPopover()).not.toBeNull();
      expect(queryTrigger()?.getAttribute('aria-expanded')).toBe('true');
    });

    it('should close the popover on a second trigger click', () => {
      queryTrigger()?.click();
      fixture.detectChanges();
      queryTrigger()?.click();
      fixture.detectChanges();

      expect(queryPopover()).toBeNull();
    });

    it('should close the popover on a press elsewhere and leave focus where it landed', () => {
      const elsewhere = document.createElement('button');
      document.body.append(elsewhere);
      queryTrigger()?.click();
      fixture.detectChanges();

      elsewhere.focus();
      elsewhere.click();
      fixture.detectChanges();

      expect(queryPopover()).toBeNull();
      expect(document.activeElement).toBe(elsewhere);
      elsewhere.remove();
    });

    it('should close the popover on Escape', () => {
      queryTrigger()?.click();
      fixture.detectChanges();

      queryPopover()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();

      expect(queryPopover()).toBeNull();
    });

    it('should set the value and close the popover when a day is picked in calendar mode', () => {
      queryTrigger()?.click();
      fixture.detectChanges();

      const days = queryDays();
      expect(days.length).toBeGreaterThan(0);
      days[10].click();
      fixture.detectChanges();

      expect(host.picker().value()).toBeInstanceOf(Date);
      expect(queryPopover()).toBeNull();
      expect(document.activeElement).toBe(queryTrigger());
    });
  });

  describe('view on open', () => {
    beforeEach(setup);

    it('should open on the month of the selected date, not the current one', () => {
      host.value.set(new Date(2017, 2, 15));
      fixture.detectChanges();
      toggle();

      expect(queryHeader()?.textContent?.trim()).toBe('March 2017');
    });

    it('should discard browsing when closed, reopening on the selected month', () => {
      host.value.set(new Date(2017, 2, 15));
      fixture.detectChanges();
      toggle();
      queryNavigation()[1].click();
      fixture.detectChanges();
      expect(queryHeader()?.textContent?.trim()).toBe('April 2017');

      toggle();
      toggle();

      expect(queryHeader()?.textContent?.trim()).toBe('March 2017');
    });

    it('should reopen on the day grid after drilling up to the month list', () => {
      toggle();
      queryHeader()?.click();
      fixture.detectChanges();
      expect(overlayContainerElement.querySelector('.tls-month-picker__grid')).not.toBeNull();

      toggle();
      toggle();

      expect(overlayContainerElement.querySelector('.tls-date-picker-calendar__grid')).not.toBeNull();
    });

    it('should open an empty picker on the earliest selectable month when today falls before it', () => {
      host.minDate.set(new Date(2099, 5, 1));
      fixture.detectChanges();
      toggle();

      expect(queryHeader()?.textContent?.trim()).toBe('June 2099');
    });
  });

  describe('trigger icon', () => {
    beforeEach(setup);

    // The panel is closed, so the trigger's glyph is the only icon rendered.
    const queryGlyph = (): Icon => fixture.debugElement.query(By.directive(Icon)).injector.get(Icon);

    it('should show a calendar for a date', () => {
      expect(queryGlyph().name()).toBe('calendar');
    });

    it('should show a clock for a time alone', () => {
      host.mode.set('time-picker');
      fixture.detectChanges();

      expect(queryGlyph().name()).toBe('clock');
    });
  });

  describe('inline mode', () => {
    beforeEach(async () => {
      await setup();
      host.inline.set(true);
      fixture.detectChanges();
    });

    it('should render the panel in place without a trigger or overlay', () => {
      expect(queryTrigger()).toBeNull();
      expect(fixture.nativeElement.querySelector('.tls-date-time-picker__panel')).not.toBeNull();
      expect(queryPopover()).toBeNull();
    });

    it('should move the view to a value set from outside', () => {
      host.value.set(new Date(2017, 2, 15));
      fixture.detectChanges();

      expect(queryHeader(fixture.nativeElement)?.textContent?.trim()).toBe('March 2017');
    });
  });
});

describe('DateTimePicker week start', () => {
  it('opens on a Monday-first grid under a Monday token', async () => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideWeekStartsOn(() => signal<Day>(1))],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.inline.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const firstWeekday = (fixture.nativeElement as HTMLElement)
      .querySelector('.tls-date-picker-calendar__weekday')
      ?.textContent?.trim();
    expect(firstWeekday).toBe('Mo');
  });

  it('names its columns in the configured locale', async () => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [{ provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } }],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.inline.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    const firstWeekday = (fixture.nativeElement as HTMLElement)
      .querySelector('.tls-date-picker-calendar__weekday')
      ?.textContent?.trim();
    expect(firstWeekday).toBe('Пн');
  });

  it('heads its month standing alone, capitalized, in the locale', async () => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [{ provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } }],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.inline.set(true);
    fixture.componentInstance.value.set(new Date(2026, 6, 20));
    fixture.detectChanges();
    await fixture.whenStable();

    const header = (fixture.nativeElement as HTMLElement).querySelector(
      '.tls-date-picker-calendar__header-button',
    );
    expect(header?.textContent?.trim()).toBe('Июль 2026');
  });

  it('labels a chosen date in the order the locale writes it', async () => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [{ provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } }],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.value.set(new Date(2026, 6, 20));
    fixture.detectChanges();
    await fixture.whenStable();

    const label = (fixture.nativeElement as HTMLElement).querySelector('.tls-date-time-picker__value');
    expect(label?.textContent?.replace(/\s+/gu, ' ').trim()).toBe('20 июл. 2026 г.');
  });
});
