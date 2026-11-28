import { Component, EnvironmentProviders, Provider, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Day } from 'date-fns';
import { ru } from 'date-fns/locale';
import { LOCALE_CONFIG, provideWeekStartsOn } from '../../abstract/locale';
import { Calendar } from './calendar';
import { CALENDAR_CONFIG } from './calendar.token';
import { DEFAULT_CALENDAR_CONFIG } from './calendar.config';
import { DAYS_PER_WEEK, MAX_DAY_MARKERS, MONTH_GRID_ROWS } from './calendar.constants';
import { CalendarEvent, CalendarRange } from './calendar.types';

@Component({
  imports: [Calendar],
  template: `
    <tls-calendar [activeDate]="activeDate" [minDate]="minDate">
      <ng-template
        #headerTemplate
        let-title
        let-previous="previous"
        let-next="next"
        let-canGoPrevious="canGoPrevious"
      >
        <div class="custom-header">
          <span class="custom-title">{{ title }}</span>
          <button class="custom-previous" [disabled]="!canGoPrevious" (click)="previous()">Back</button>
          <button class="custom-next" (click)="next()">Forward</button>
        </div>
      </ng-template>
    </tls-calendar>
  `,
})
class CustomHeaderHost {
  public readonly activeDate = new Date(2026, 6, 20);
  public readonly minDate = new Date(2026, 6, 15);
}

describe('Calendar', () => {
  let component: Calendar;
  let fixture: ComponentFixture<Calendar>;

  const queryDayCells = () =>
    (fixture.nativeElement as HTMLElement).querySelectorAll('.tls-calendar-month-view__day');
  const queryTitle = () =>
    (fixture.nativeElement as HTMLElement).querySelector('.tls-calendar__title');
  const hostClasses = () => Array.from((fixture.nativeElement as HTMLElement).classList);
  const queryMonthView = () =>
    (fixture.nativeElement as HTMLElement).querySelector('tls-calendar-month-view');
  const queryHeader = () =>
    (fixture.nativeElement as HTMLElement).querySelector('.tls-calendar__header');
  const queryNav = () => (fixture.nativeElement as HTMLElement).querySelector('.tls-calendar__nav');
  const querySwitcher = () =>
    (fixture.nativeElement as HTMLElement).querySelector('.tls-calendar__views');
  const querySwitcherLabels = () =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.tls-toggle-group__option'),
    ).map(option => (option.textContent ?? '').trim());

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Calendar],
    }).compileComponents();

    fixture = TestBed.createComponent(Calendar);
    component = fixture.componentInstance;
    // A fixed anchor so the rendered month is deterministic.
    fixture.componentRef.setInput('activeDate', new Date(2026, 6, 20));
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders a full 6-week month grid', () => {
    expect(queryDayCells().length).toBe(MONTH_GRID_ROWS * DAYS_PER_WEEK);
  });

  it('titles the header with the active month', () => {
    expect(queryTitle()?.textContent).toContain('July 2026');
  });

  it('advances the anchor month with next()', async () => {
    component.next();
    await fixture.whenStable();
    expect(queryTitle()?.textContent).toContain('August 2026');
  });

  it('rewinds the anchor month with previous()', async () => {
    component.previous();
    await fixture.whenStable();
    expect(queryTitle()?.textContent).toContain('June 2026');
  });

  it('emits the visible range covering the active month', async () => {
    const ranges: CalendarRange[] = [];
    component.rangeChange.subscribe(range => ranges.push(range));
    component.next();
    await fixture.whenStable();

    const latest = ranges[ranges.length - 1];
    expect(latest.start.getTime()).toBeLessThanOrEqual(new Date(2026, 7, 1).getTime());
    expect(latest.end.getTime()).toBeGreaterThan(new Date(2026, 7, 31).getTime());
  });

  it('renders the peek weeks around the six-week grid', async () => {
    fixture.componentRef.setInput('peekWeeks', 1);
    await fixture.whenStable();

    const cells = queryDayCells();
    expect(cells.length).toBe((MONTH_GRID_ROWS + 2) * DAYS_PER_WEEK);
    // Sunday-start July 2026 opens on Jun 28; the peek week above it opens on Jun 21.
    expect((cells[0].textContent ?? '').trim()).toBe('21');
    expect(queryMonthView()?.classList).toContain('tls-calendar-month-view--peek');
  });

  it('renders a peek on one edge alone', async () => {
    fixture.componentRef.setInput('peekWeeks', { before: 1, after: 0 });
    await fixture.whenStable();

    const cells = queryDayCells();
    expect(cells.length).toBe((MONTH_GRID_ROWS + 1) * DAYS_PER_WEEK);
    // The peek week above opens on Jun 21; the grid closes on the month's own last row, Aug 8.
    expect((cells[0].textContent ?? '').trim()).toBe('21');
    expect((cells[cells.length - 1].textContent ?? '').trim()).toBe('8');
    expect(queryMonthView()?.classList).toContain('tls-calendar-month-view--peek');
  });

  it('settles a peek that is no whole count of weeks on one that is', async () => {
    fixture.componentRef.setInput('peekWeeks', 1.8);
    await fixture.whenStable();
    expect(queryDayCells().length).toBe((MONTH_GRID_ROWS + 2) * DAYS_PER_WEEK);

    fixture.componentRef.setInput('peekWeeks', -2);
    await fixture.whenStable();
    expect(queryDayCells().length).toBe(MONTH_GRID_ROWS * DAYS_PER_WEEK);
  });

  it('leaves the grid unfaded without peek weeks', () => {
    expect(queryMonthView()?.classList).not.toContain('tls-calendar-month-view--peek');
  });

  it('reports a range that takes in the peek weeks', async () => {
    const ranges: CalendarRange[] = [];
    component.rangeChange.subscribe(range => ranges.push(range));
    fixture.componentRef.setInput('peekWeeks', 1);
    await fixture.whenStable();

    const latest = ranges[ranges.length - 1];
    expect(latest.start).toEqual(new Date(2026, 5, 21));
    // Half-open: eight weeks on from the start.
    expect(latest.end).toEqual(new Date(2026, 7, 16));
  });

  it('offers only the views it was given, in that order', async () => {
    fixture.componentRef.setInput('views', ['agenda', 'day']);
    await fixture.whenStable();

    expect(querySwitcherLabels()).toEqual(['Agenda', 'Day']);
  });

  it('pulls the active view back into the offered set', async () => {
    fixture.componentRef.setInput('views', ['week', 'day']);
    await fixture.whenStable();

    expect(component.view()).toBe('week');
  });

  it('hides the switcher when a single view is offered', async () => {
    fixture.componentRef.setInput('views', ['month']);
    await fixture.whenStable();

    expect(querySwitcher()).toBeNull();
    expect(queryHeader()).not.toBeNull();
  });

  it('hides individual header parts on request', async () => {
    fixture.componentRef.setInput('showNavigation', false);
    fixture.componentRef.setInput('showTitle', false);
    await fixture.whenStable();

    expect(queryNav()).toBeNull();
    expect(queryTitle()).toBeNull();
    expect(querySwitcher()).not.toBeNull();
  });

  it('drops the header once every part of it is hidden', async () => {
    fixture.componentRef.setInput('showNavigation', false);
    fixture.componentRef.setInput('showTitle', false);
    fixture.componentRef.setInput('showViewSwitcher', false);
    await fixture.whenStable();

    expect(queryHeader()).toBeNull();
    // The view itself is untouched by header composition.
    expect(queryDayCells().length).toBe(MONTH_GRID_ROWS * DAYS_PER_WEEK);
  });

  it('keeps navigating with the header hidden', async () => {
    fixture.componentRef.setInput('showHeader', false);
    await fixture.whenStable();
    component.next();
    await fixture.whenStable();

    expect(component.activeDate().getMonth()).toBe(7);
  });

  it('defers the density decision to the rendered width by default', () => {
    expect(hostClasses()).toContain('tls-calendar--compact-auto');
    expect(hostClasses()).not.toContain('tls-calendar--compact');
  });

  it('pins the dense layout on', async () => {
    fixture.componentRef.setInput('compact', true);
    await fixture.whenStable();

    expect(hostClasses()).toContain('tls-calendar--compact');
    expect(hostClasses()).not.toContain('tls-calendar--compact-auto');
  });

  it('pins the dense layout off, leaving neither density class to match', async () => {
    fixture.componentRef.setInput('compact', false);
    await fixture.whenStable();

    expect(hostClasses()).not.toContain('tls-calendar--compact');
    expect(hostClasses()).not.toContain('tls-calendar--compact-auto');
  });

  it('lets day cells size to their events by default', () => {
    expect(queryMonthView()?.classList).not.toContain('tls-calendar-month-view--square');
  });

  it('holds day cells to a square on request', async () => {
    fixture.componentRef.setInput('squareCells', true);
    await fixture.whenStable();

    expect(queryMonthView()?.classList).toContain('tls-calendar-month-view--square');
  });

  it('sizes the month to its events by default', () => {
    expect(queryMonthView()?.classList).not.toContain('tls-calendar-month-view--fit');
  });

  it('fits the month to the height it is given on request', async () => {
    fixture.componentRef.setInput('fitHeight', true);
    await fixture.whenStable();

    expect(queryMonthView()?.classList).toContain('tls-calendar-month-view--fit');
  });

  it('marks a day with one dot per event, capped', async () => {
    const start = new Date(2026, 6, 20);
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'A', start, color: 'success' },
      { id: '2', title: 'B', start },
      { id: '3', title: 'C', start },
      { id: '4', title: 'D', start },
    ]);
    await fixture.whenStable();

    const markers = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.tls-calendar-month-view__marker'),
    );
    expect(markers.length).toBe(MAX_DAY_MARKERS);
    expect(markers[0].classList).toContain('tls-calendar-month-view__marker--success');
    expect(markers[1].className).toBe('tls-calendar-month-view__marker');
  });

  it('summarises a marked day for assistive technology, counting past the dot cap', async () => {
    const start = new Date(2026, 6, 20);
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'A', start },
      { id: '2', title: 'B', start },
      { id: '3', title: 'C', start },
      { id: '4', title: 'D', start },
    ]);
    await fixture.whenStable();

    const label = (fixture.nativeElement as HTMLElement).querySelector(
      '.tls-calendar-month-view__markers-label',
    );
    expect(label?.textContent?.trim()).toBe('4 events');
  });

  it('draws each event marker with its shape', async () => {
    const start = new Date(2026, 6, 20);
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'A', start, marker: 'ring' },
      { id: '2', title: 'B', start, marker: 'triangle' },
      { id: '3', title: 'C', start },
    ]);
    await fixture.whenStable();

    const markers = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.tls-calendar-month-view__marker'),
    );
    expect(markers[0].classList).toContain('tls-calendar-month-view__marker--ring');
    expect(markers[1].classList).toContain('tls-calendar-month-view__marker--triangle');
    expect(markers[2].className).toBe('tls-calendar-month-view__marker');
  });

  it("reads a day's marks with the given label", async () => {
    const start = new Date(2026, 6, 20);
    fixture.componentRef.setInput('events', [
      { id: '1', title: 'A', start },
      { id: '2', title: 'B', start },
    ]);
    fixture.componentRef.setInput(
      'markersLabel',
      (events: CalendarEvent[]) => `${events.length} done`,
    );
    await fixture.whenStable();

    const label = (fixture.nativeElement as HTMLElement).querySelector(
      '.tls-calendar-month-view__markers-label',
    );
    expect(label?.textContent?.trim()).toBe('2 done');
  });

  it('marks the selected date, and only it', async () => {
    fixture.componentRef.setInput('selectedDate', new Date(2026, 6, 22, 15, 30));
    await fixture.whenStable();

    const selected = Array.from(queryDayCells()).filter(cell =>
      cell.classList.contains('tls-calendar-month-view__day--selected'),
    );
    expect(selected.length).toBe(1);
    expect(selected[0].getAttribute('aria-selected')).toBe('true');
    expect(selected[0].textContent?.trim()).toBe('22');
  });

  describe('limits', () => {
    /** The cells of July 2026 itself, by day number, leaving out the padding months. */
    const julyCell = (day: number): HTMLElement => {
      const cells = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
        '.tls-calendar-month-view__day',
      );
      const cell = Array.from(cells).find(
        candidate =>
          !candidate.classList.contains('tls-calendar-month-view__day--outside') &&
          (candidate.textContent ?? '').trim() === String(day),
      );
      if (!cell) throw new Error(`July ${day} not rendered`);
      return cell;
    };
    const queryPrevious = (): HTMLButtonElement | null =>
      (fixture.nativeElement as HTMLElement).querySelector('.tls-calendar__nav-button button');

    it('disables the days before the minimum and picks none of them', async () => {
      const picked: Date[] = [];
      component.dateSelect.subscribe(date => picked.push(date));
      fixture.componentRef.setInput('minDate', new Date(2026, 6, 15, 18));
      await fixture.whenStable();

      expect(julyCell(14).getAttribute('aria-disabled')).toBe('true');
      expect(julyCell(14).classList).toContain('tls-calendar-month-view__day--disabled');
      expect(julyCell(15).getAttribute('aria-disabled')).not.toBe('true');

      julyCell(14).click();
      julyCell(14).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      julyCell(16).click();

      expect(picked.map(date => date.getDate())).toEqual([16]);
    });

    it('disables a day the filter turns away', async () => {
      fixture.componentRef.setInput('dateFilter', (date: Date) => date.getDate() !== 20);
      await fixture.whenStable();

      expect(julyCell(20).getAttribute('aria-disabled')).toBe('true');
      expect(julyCell(21).getAttribute('aria-disabled')).not.toBe('true');
    });

    it('stops going back at the month holding the minimum', async () => {
      fixture.componentRef.setInput('minDate', new Date(2026, 6, 15));
      await fixture.whenStable();

      expect(queryPrevious()?.disabled).toBe(true);
      component.previous();
      await fixture.whenStable();
      expect(queryTitle()?.textContent).toContain('July 2026');

      component.next();
      await fixture.whenStable();
      expect(queryPrevious()?.disabled).toBe(false);
    });
  });

  it('draws a header template in place of its own, handing it the period and the paging', async () => {
    const hostFixture = TestBed.createComponent(CustomHeaderHost);
    await hostFixture.whenStable();
    const element: HTMLElement = hostFixture.nativeElement;
    const button = (name: string) => element.querySelector<HTMLButtonElement>(`.custom-${name}`);

    expect(element.querySelector('.tls-calendar__header')).toBeNull();
    expect(element.querySelector('.custom-title')?.textContent).toContain('July 2026');
    expect(button('previous')?.disabled).toBe(true);

    button('next')?.click();
    await hostFixture.whenStable();

    expect(element.querySelector('.custom-title')?.textContent).toContain('August 2026');
    expect(button('previous')?.disabled).toBe(false);
  });

  it('exposes no selection while no date is selected', () => {
    const cells = Array.from(queryDayCells());

    expect(cells.some(cell => cell.classList.contains('tls-calendar-month-view__day--selected'))).toBe(false);
    expect(cells.some(cell => cell.hasAttribute('aria-selected'))).toBe(false);
  });

  it('leaves an unmarked day without a marker group at all', async () => {
    fixture.componentRef.setInput('events', []);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.tls-calendar-month-view__markers')
        .length,
    ).toBe(0);
  });

  it('hands a day cell over to a consumer template, with that day and its events', async () => {
    @Component({
      selector: 'tls-day-template-host',
      imports: [Calendar],
      template: `
        <tls-calendar [activeDate]="date" [events]="events">
          <ng-template #dayTemplate let-day let-events="events" let-isToday="isToday">
            <span class="custom-day" [class.custom-day--today]="isToday">
              {{ day.getDate() }}/{{ events.length }}
            </span>
          </ng-template>
        </tls-calendar>
      `,
    })
    class DayTemplateHost {
      readonly date = new Date(2026, 6, 20);
      readonly events: CalendarEvent[] = [
        { id: '1', title: 'A', start: new Date(2026, 6, 20) },
        { id: '2', title: 'B', start: new Date(2026, 6, 20) },
      ];
    }

    const host = TestBed.createComponent(DayTemplateHost);
    await host.whenStable();
    const element = host.nativeElement as HTMLElement;

    // The slot replaces the default cell content everywhere, not just on days that have events.
    expect(element.querySelectorAll('.custom-day').length).toBe(MONTH_GRID_ROWS * DAYS_PER_WEEK);
    expect(element.querySelector('.tls-calendar-month-view__day-number')).toBeNull();

    const cells = Array.from(element.querySelectorAll('.custom-day')).map(cell =>
      (cell.textContent ?? '').trim(),
    );
    expect(cells).toContain('20/2');
    expect(cells).toContain('21/0');
  });

  it('renders a multi-day event as one bar spanning its days', async () => {
    const event: CalendarEvent = {
      id: '1',
      title: 'Conference',
      start: new Date(2026, 6, 20),
      end: new Date(2026, 6, 22),
    };
    fixture.componentRef.setInput('events', [event]);
    await fixture.whenStable();

    const bars = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      'tls-calendar-event',
    );
    expect(bars.length).toBe(1);
    // Jul 20 is a Monday → column 2, spanning 3 days (Mon–Wed).
    expect(bars[0].style.gridColumn).toBe('2 / span 3');
  });

  it('applies a modifier class for a semantic color and none for an uncolored event', async () => {
    fixture.componentRef.setInput('events', [
      { id: 'token', title: 'Token', start: new Date(2026, 6, 20), color: 'success' },
      { id: 'plain', title: 'Plain', start: new Date(2026, 6, 21) },
    ]);
    await fixture.whenStable();

    const chips = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
        '.tls-calendar-event__button',
      ),
    );
    const tokenChip = chips.find(chip => (chip.textContent ?? '').includes('Token'));
    const plainChip = chips.find(chip => (chip.textContent ?? '').includes('Plain'));

    expect(tokenChip).toBeTruthy();
    expect(plainChip).toBeTruthy();
    if (!tokenChip || !plainChip) return;

    expect(tokenChip.classList).toContain('tls-calendar-event__button--success');
    expect(plainChip.classList).not.toContain('tls-calendar-event__button--success');
    expect(plainChip.className).toBe('tls-calendar-event__button');
  });
});

describe('Calendar week start', () => {
  const createCalendar = (providers: (Provider | EnvironmentProviders)[]) => {
    TestBed.configureTestingModule({ imports: [Calendar], providers });
    const fixture = TestBed.createComponent(Calendar);
    fixture.componentRef.setInput('activeDate', new Date(2026, 6, 20));
    return fixture;
  };
  const firstWeekday = (fixture: ComponentFixture<Calendar>) =>
    (fixture.nativeElement as HTMLElement)
      .querySelector('.tls-calendar-month-view__weekday')
      ?.textContent?.trim();

  it("starts the month grid on the locale's first day", async () => {
    const fixture = createCalendar([
      { provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } },
    ]);
    await fixture.whenStable();

    expect(firstWeekday(fixture)).toBe('Пн');
  });

  it('titles a month standing alone, capitalized, in the locale', async () => {
    const fixture = createCalendar([
      { provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } },
    ]);
    await fixture.whenStable();

    const title = (fixture.nativeElement as HTMLElement).querySelector('.tls-calendar__title');
    expect(title?.textContent?.trim()).toBe('Июль 2026');
  });

  it('titles a week and a day in the order the locale writes them', async () => {
    const fixture = createCalendar([
      { provide: LOCALE_CONFIG, useValue: { dateFns: ru, hourCycle: 'locale' } },
      provideWeekStartsOn(() => signal<Day>(1)),
    ]);
    const title = () =>
      (fixture.nativeElement as HTMLElement)
        .querySelector('.tls-calendar__title')
        ?.textContent?.replace(/\s+/gu, ' ')
        .replace(/ ?[–—] ?/gu, ' - ')
        .trim();

    fixture.componentRef.setInput('view', 'week');
    await fixture.whenStable();
    expect(title()).toBe('20 - 26 июл. 2026 г.');

    fixture.componentRef.setInput('view', 'day');
    await fixture.whenStable();
    expect(title()).toBe('Понедельник, 20 июля 2026 г.');
  });

  it('re-emits rangeChange when the token changes', async () => {
    const source = signal<Day>(0);
    const fixture = createCalendar([provideWeekStartsOn(() => source)]);
    const ranges: CalendarRange[] = [];
    fixture.componentInstance.rangeChange.subscribe(range => ranges.push(range));
    await fixture.whenStable();

    source.set(1);
    await fixture.whenStable();

    expect(firstWeekday(fixture)).toBe('Mo');
    expect(ranges.at(-1)?.start.getDay()).toBe(1);
    expect(ranges.at(-2)?.start.getDay()).toBe(0);
  });

  it('the config wins over the token', async () => {
    const fixture = createCalendar([
      provideWeekStartsOn(() => signal<Day>(1)),
      { provide: CALENDAR_CONFIG, useValue: { ...DEFAULT_CALENDAR_CONFIG, weekStartsOn: 3 } },
    ]);
    await fixture.whenStable();

    expect(firstWeekday(fixture)).toBe('We');
  });
});

describe('Calendar paging drag', () => {
  /** Resting grid height the drag measures; Sunday-start July 2026's six rows are 100px each. */
  const GRID_HEIGHT = 600;

  let component: Calendar;
  let fixture: ComponentFixture<Calendar>;

  const element = () => fixture.nativeElement as HTMLElement;
  const queryGrid = () => element().querySelector('.tls-calendar-month-view__grid') as HTMLElement;
  const queryTitle = () => (element().querySelector('.tls-calendar__title')?.textContent ?? '').trim();
  const queryWeekCount = () => element().querySelectorAll('.tls-calendar-month-view__week').length;
  /** The travel the grid is drawn at while a scroll or drag holds it. */
  const queryOffset = () => queryGrid().style.getPropertyValue('--tls-calendar-grid-offset');
  /** Whether the grid is widened and moved, by a finger or a settle. */
  const isMoving = () =>
    queryGrid().classList.contains('tls-calendar-month-view__grid--dragging') ||
    queryGrid().classList.contains('tls-calendar-month-view__grid--settling');
  const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

  /**
   * jsdom ships no full PointerEvent implementation, so pointer events are built from
   * MouseEvent with the pointer fields and a controllable timeStamp defined on the instance.
   */
  const createPointerEvent = (type: string, y: number, timeStamp: number): PointerEvent => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 100, clientY: y });
    Object.defineProperties(event, {
      pointerId: { value: 1 },
      pointerType: { value: 'touch' },
      isPrimary: { value: true },
      timeStamp: { value: timeStamp },
    });

    return event as unknown as PointerEvent;
  };

  /** Presses a day and carries the finger past the slop, so the drag locks onto the grid. */
  const press = (): void => {
    const day = element().querySelector('.tls-calendar-month-view__day') as HTMLElement;
    day.dispatchEvent(createPointerEvent('pointerdown', 300, 0));
    document.dispatchEvent(createPointerEvent('pointermove', 280, 100));
  };

  /** Moves the pressed finger to `distance` px from where it went down. */
  const move = (distance: number, timeStamp: number): void => {
    document.dispatchEvent(createPointerEvent('pointermove', 300 + distance, timeStamp));
  };

  /** Lets go `distance` px from where the finger went down, then lets the glide settle. */
  const release = async (distance: number, timeStamp: number): Promise<void> => {
    document.dispatchEvent(createPointerEvent('pointerup', 300 + distance, timeStamp));
    await fixture.whenStable();
    await nextFrame();
    await fixture.whenStable();
  };

  /** A whole slow drag: pressed, carried `distance` px and let go without a flick. */
  const drag = async (distance: number): Promise<void> => {
    press();
    move(distance, 400);
    await release(distance, 400);
  };

  beforeEach(async () => {
    // jsdom throws NotFoundError from the pointer-capture methods because it tracks no active
    // pointers; the gesture only needs them to exist.
    Element.prototype.setPointerCapture = () => undefined;
    Element.prototype.releasePointerCapture = () => undefined;
    Element.prototype.hasPointerCapture = () => true;

    await TestBed.configureTestingModule({ imports: [Calendar] }).compileComponents();

    fixture = TestBed.createComponent(Calendar);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('activeDate', new Date(2026, 6, 20));
    fixture.componentRef.setInput('swipeNavigation', true);
    await fixture.whenStable();

    // jsdom lays nothing out; the drag needs a resting grid height to move by.
    queryGrid().getBoundingClientRect = () =>
      ({ top: 0, bottom: GRID_HEIGHT, height: GRID_HEIGHT, left: 0, right: 700, width: 700 }) as DOMRect;
  });

  it('renders the neighbouring months and moves the grid with the finger', () => {
    press();
    move(-60, 200);

    // June opens May 31 and August Jul 26, four rows either side of July's six.
    expect(queryWeekCount()).toBe(14);
    // At rest four rows down the widened grid, carried by the 40px travelled since the lock.
    expect(queryOffset()).toBe('-440px');
    expect(queryGrid().classList).toContain('tls-calendar-month-view__grid--dragging');
  });

  it('pages forward once a drag up passes the commit point', async () => {
    await drag(-120);

    expect(queryTitle()).toBe('August 2026');
    expect(queryWeekCount()).toBe(6);
    expect(isMoving()).toBe(false);
  });

  it('pages back once a drag down passes the commit point', async () => {
    await drag(120);

    expect(queryTitle()).toBe('June 2026');
  });

  it('goes back to rest for a drag that falls short', async () => {
    await drag(-60);

    expect(queryTitle()).toBe('July 2026');
    expect(queryWeekCount()).toBe(6);
  });

  it('pages on a short flick', async () => {
    press();
    move(-60, 130);
    await release(-60, 130);

    expect(queryTitle()).toBe('August 2026');
  });

  it('never carries the grid past the neighbouring month', () => {
    press();
    move(-900, 400);

    expect(queryOffset()).toBe('-800px');
  });

  it('only stretches toward a month before minDate, and stays on release', async () => {
    fixture.componentRef.setInput('minDate', new Date(2026, 6, 15));
    await fixture.whenStable();

    press();
    move(100, 200);
    // A quarter of the 120px travelled since the lock, below the resting row offset.
    expect(queryOffset()).toBe('-370px');

    // Flicked, even: there is no month to page back to.
    move(160, 220);
    await release(160, 220);

    expect(queryTitle()).toBe('July 2026');
    expect(component.activeDate().getMonth()).toBe(6);
  });

  it('settles nothing on a grid torn down mid-glide', async () => {
    const errors: unknown[] = [];
    const onError = (event: ErrorEvent) => errors.push(event.error);
    window.addEventListener('error', onError);

    press();
    move(-120, 400);
    document.dispatchEvent(createPointerEvent('pointerup', 180, 400));
    // The month grid leaves with its glide still to settle on the next frame.
    fixture.componentRef.setInput('view', 'week');
    await fixture.whenStable();
    await nextFrame();
    await nextFrame();
    window.removeEventListener('error', onError);

    expect(errors).toEqual([]);
  });

  it('catches a settle back from the stretch where it is drawn', () => {
    fixture.componentRef.setInput('minDate', new Date(2026, 6, 15));
    fixture.detectChanges();

    press();
    move(100, 200);
    document.dispatchEvent(createPointerEvent('pointerup', 400, 200));
    // Grabbed again before the settle back has moved: still drawn stretched by 30px.
    // jsdom has neither a computed transform nor DOMMatrixReadOnly to read it.
    const grid = queryGrid();
    const realComputed = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation(target =>
      target === grid
        ? ({ transform: 'matrix(1, 0, 0, 1, 0, -370)' } as CSSStyleDeclaration)
        : realComputed(target),
    );
    vi.stubGlobal(
      'DOMMatrixReadOnly',
      class {
        readonly m41 = 0;
        readonly m42 = -370;
      },
    );
    try {
      press();
      move(-20, 300);
    } finally {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    }

    // The grid holds where the finger took it.
    expect(queryOffset()).toBe('-370px');
  });

  it('leaves the grid alone while paging is off', async () => {
    fixture.componentRef.setInput('swipeNavigation', false);
    await fixture.whenStable();

    await drag(-200);

    expect(queryTitle()).toBe('July 2026');
    expect(queryWeekCount()).toBe(6);
  });
});
