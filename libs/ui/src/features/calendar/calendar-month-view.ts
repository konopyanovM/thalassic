import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  signal,
  Signal,
  TemplateRef,
  untracked,
  viewChild,
  viewChildren
} from '@angular/core';
import { Grid, GridCell, GridRow } from '@angular/aria/grid';
import {
  DEFAULT_PAN_CONFIG,
  PAGING_COMMIT_RATIO,
  PAGING_EDGE_RESISTANCE,
  PAGING_FLICK_VELOCITY,
  PAN_CONFIG,
  PanDirective,
  PanEvent,
  resistPagingDrag,
  resolvePagingStep,
} from '@thalassic/core';
import {
  addDays,
  addMonths,
  Day,
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isSameDay,
  isSameMonth,
} from 'date-fns';
import { LOCALE_CONFIG, localeFormatOptions } from '../../abstract/locale';
import { NOW_REFRESH_INTERVAL_MS } from '../../constants';
import { createDaySignal, createNowSignal, rotateWeekDays } from '../../utils';
import { RippleDirective } from '../ripple';
import { assignWeekLanes } from './assign-week-lanes';
import { buildMonthDragPlan, MonthDragPlan } from './build-month-drag-plan';
import { buildMonthScrollPlan } from './build-month-scroll-plan';
import { buildMonthWindow, MonthWindow } from './build-month-window';
import { CalendarEventItem } from './calendar-event';
import { fitLanes } from './fit-lanes';
import { isDayAvailable } from './is-day-available';
import {
  DAY_NUMBER_FORMAT,
  DAYS_PER_WEEK,
  MAX_DAY_MARKERS,
  MONTH_GRID_SCROLL_RELEASED_CLASS,
  MONTH_GRID_SCROLLING_CLASS,
  NO_PEEK_WEEKS,
  SWIPE_POINTER_TYPES,
} from './calendar.constants';
import { CALENDAR_CONFIG } from './calendar.token';
import {
  CalendarDateFilter,
  CalendarDayContext,
  CalendarEvent,
  CalendarEventContext,
  calendarPageStep,
  CalendarPeekWeeks,
} from './calendar.types';

/** A dot marking one of a day's events in the dense layout, tinted by that event's color. */
interface MonthDayMarker {
  id: string;
  /** Resolved with the cell so the binding keeps one array rather than rebuilding per check. */
  classes: string[];
}

/** A day cell in the month grid: its number and how many of its events are hidden. */
interface MonthDay {
  date: Date;
  dayNumber: string;
  inCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  /** Outside `minDate` or turned away by `dateFilter`: drawn and announced, never picked. */
  isDisabled: boolean;
  hiddenCount: number;
  /** How many events cover the day in total, however the layout chooses to present them. */
  eventCount: number;
  markers: MonthDayMarker[];
  /** What the day's markers say to assistive technology, the only textual form they have. */
  markersLabel: string;
  /** Built with the cell so a template slot is not handed a fresh object on every check. */
  context: CalendarDayContext;
}

/** A visible event bar placed on the week's lane overlay. */
interface MonthEventBar {
  event: CalendarEvent;
  gridColumn: string;
  gridRow: string;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

/** One week row: the base day cells plus the event bars overlaid across them. */
interface MonthWeek {
  days: MonthDay[];
  bars: MonthEventBar[];
}

/** A paging drag the finger holds the grid by. */
interface MonthDrag {
  plan: MonthDragPlan;
  /** Height of one week row in px, as the resting grid measured it. */
  rowHeight: number;
  /**
   * Finger travel in px that would have carried the grid from rest to where it stood when the
   * finger took it: nonzero only when caught mid-glide, and larger than the distance itself
   * when the grid was caught stretched toward a month it cannot page to.
   */
  origin: number;
  /** Pointer travel spent crossing the slop before the gesture locked, in px. */
  lockDelta: number;
}

/** Where a grid in motion stood at the moment it was caught. */
interface MonthGridPosition {
  /** First day of the window it rendered. */
  windowStart: Date;
  /** Its translate along the block axis, in px. */
  translate: number;
}

@Component({
  selector: 'tls-calendar-month-view',
  templateUrl: './calendar-month-view.html',
  imports: [Grid, GridRow, GridCell, CalendarEventItem, NgTemplateOutlet, RippleDirective],
  // Paging drags the grid month by month along the block axis; `paging` turns it on.
  hostDirectives: [{ directive: PanDirective, inputs: ['tlsPan: paging'] }],
  providers: [
    {
      // The gesture's shape is fixed, so it arrives through the token rather than as bindings.
      // Provided on this element it also overrides any ancestor gesture (a pull-to-refresh pane)
      // that reconfigures pans for its whole subtree, and the `touch-action` claim it keeps is
      // exactly what tells such an ancestor to stand aside.
      provide: PAN_CONFIG,
      useValue: {
        ...DEFAULT_PAN_CONFIG,
        enabled: false,
        axis: 'y',
        pointerTypes: SWIPE_POINTER_TYPES,
      },
    },
  ],
  host: {
    class: 'tls-calendar-month-view',
    '[class.tls-calendar-month-view--square]': 'squareCells()',
    '[class.tls-calendar-month-view--fit]': 'fitHeight()',
    '[class.tls-calendar-month-view--peek]': 'peekWeeks().before + peekWeeks().after > 0',
    '[style.--tls-calendar-peek-weeks-before]': 'peekWeeks().before',
    '[style.--tls-calendar-peek-weeks-after]': 'peekWeeks().after',
    '[style.--tls-calendar-week-rows]': 'gridWindow().weekCount',
  },
})
export class CalendarMonthView {
  // Injections
  private readonly _locale = inject(LOCALE_CONFIG);
  private readonly _config = inject(CALENDAR_CONFIG);
  private readonly _changeDetectorRef = inject(ChangeDetectorRef);
  private readonly _injector = inject(Injector);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _pan = inject(PanDirective);

  // Inputs
  public readonly activeDate: InputSignal<Date> = input.required<Date>();
  public readonly events: InputSignal<CalendarEvent[]> = input.required<CalendarEvent[]>();
  public readonly weekStartsOn: InputSignal<Day> = input.required<Day>();
  public readonly weekDays: InputSignal<string[]> = input.required<string[]>();
  public readonly maxEventsPerDay: InputSignal<number> = input.required<number>();
  /** Whether day cells are held to a 1:1 ratio instead of sizing to the events they hold. */
  public readonly squareCells: InputSignal<boolean> = input<boolean>(false);
  /** Whether the grid fills the height it is given, showing per day only the bars that fit. */
  public readonly fitHeight: InputSignal<boolean> = input<boolean>(false);
  /**
   * Week rows rendered beyond the month's own window, counted for each edge of the grid,
   * fading out toward that edge.
   */
  public readonly peekWeeks: InputSignal<CalendarPeekWeeks> =
    input<CalendarPeekWeeks>(NO_PEEK_WEEKS);
  public readonly eventTemplate = input<TemplateRef<CalendarEventContext> | undefined>(undefined);
  /** Replaces what a day cell renders, leaving the cell's own semantics and chrome in place. */
  public readonly dayTemplate = input<TemplateRef<CalendarDayContext> | undefined>(undefined);
  /** Accessible name for the grid, announced when focus enters it. */
  public readonly label = input<string | undefined>(undefined);
  /** The selected day, drawn and exposed as selected; none while null. */
  public readonly selectedDate: InputSignal<Date | null> = input<Date | null>(null);
  /** Replaces the dense layout's spoken event count for a day with the consumer's own sentence. */
  public readonly markersLabel = input<((events: CalendarEvent[]) => string) | undefined>(
    undefined,
  );
  /** The earliest day that can be picked; every day before it is disabled. */
  public readonly minDate: InputSignal<Date | null> = input<Date | null>(null);
  /** Whether a day can be picked; a day it turns away is disabled. */
  public readonly dateFilter: InputSignal<CalendarDateFilter | null> =
    input<CalendarDateFilter | null>(null);
  /**
   * Whether a month before the active one can be paged to. While it cannot, a paging drag
   * toward it only stretches under the finger and goes back on release.
   */
  public readonly canPageBack: InputSignal<boolean> = input<boolean>(true);

  // Outputs
  public readonly dateSelect: OutputEmitterRef<Date> = output<Date>();
  public readonly eventSelect: OutputEmitterRef<CalendarEvent> = output<CalendarEvent>();
  /**
   * Asks to page one month forward (`1`) or back (`-1`) once a paging drag is let go past the
   * point of committing. The grid is already gliding to that month, and lands on it once
   * `activeDate` follows.
   */
  public readonly page: OutputEmitterRef<calendarPageStep> = output<calendarPageStep>();

  // State
  private readonly _dateOptions = localeFormatOptions(this._locale);
  /** Today, so the today highlight moves across midnight and the grid rebuilds only then. */
  private readonly _today = createDaySignal(createNowSignal(NOW_REFRESH_INTERVAL_MS));

  /** Widened week window a navigation scroll or a paging drag renders; unset while the grid rests. */
  private readonly _widenedWindow = signal<MonthWindow | null>(null);

  private readonly _grid = viewChild.required<ElementRef<HTMLElement>>('grid');

  /** Each week's lane overlay; its height is the room a week's rows leave for bars. */
  private readonly _bars = viewChildren<ElementRef<HTMLElement>>('bars');

  /**
   * The lanes a week row has room for, measured while the grid fits its height; null until
   * measured, and whenever the bars are not laid out (the dense layout hides them).
   */
  private readonly _fittingLanes = signal<number | null>(null);

  /** Settles the scroll or glide in flight at once, so a follow-up navigation starts from rest. */
  private _finalizeScroll: (() => void) | null = null;

  /** The paging drag in progress; null while no finger holds the grid. */
  private _drag: MonthDrag | null = null;

  /** The grid's translate along the block axis while widened, in px. */
  private _translate = 0;

  /**
   * Month a committed paging drag is gliding to, so its arrival as `activeDate` is recognised
   * as the glide's own destination rather than scrolled to a second time.
   */
  private _pageTarget: Date | null = null;

  /** Anchor the grid last rendered for, naming the window a navigation scrolls away from. */
  private _renderedDate: Date | null = null;

  // Computed
  /** The week rows the grid holds at rest: the month's window plus its peek weeks. */
  protected readonly gridWindow: Signal<MonthWindow> = computed(() =>
    buildMonthWindow(this.activeDate(), this.weekStartsOn(), this.peekWeeks()),
  );

  /** Bars a day shows before counting the rest as "+N more". */
  protected readonly lanes: Signal<number> = computed(() => {
    const maxLanes = this.maxEventsPerDay();
    const fitting = this._fittingLanes();
    if (!this.fitHeight() || fitting === null) return maxLanes;

    return Math.min(maxLanes, fitting);
  });

  protected readonly weekdayHeaders: Signal<string[]> = computed(() =>
    rotateWeekDays(this.weekDays(), this.weekStartsOn()),
  );

  protected readonly weeks: Signal<MonthWeek[]> = computed(() => {
    const activeDate = this.activeDate();
    const maxLanes = this.lanes();
    const events = this.events();
    const today = this._today();
    const selectedDate = this.selectedDate();
    const markersLabel = this.markersLabel();
    const minDate = this.minDate();
    const dateFilter = this.dateFilter();

    // A window of fixed length keeps the grid height from reflowing between months. While a
    // navigation scroll plays, the window widens to the union of the outgoing and incoming
    // grids — and under a paging drag to the neighbouring months either side — so the rows
    // they share stay one element travelling between them.
    const { start, weekCount } = this._widenedWindow() ?? this.gridWindow();
    const days = eachDayOfInterval({
      start,
      end: addDays(start, weekCount * DAYS_PER_WEEK - 1),
    });

    const weeks: MonthWeek[] = [];
    for (let index = 0; index < days.length; index += DAYS_PER_WEEK) {
      const weekDays = days.slice(index, index + DAYS_PER_WEEK);
      const segments = assignWeekLanes(weekDays, events);

      const hiddenPerColumn = new Array<number>(weekDays.length).fill(0);
      // Segments already carry each event clipped to the columns it covers, so bucketing them
      // here costs nothing beyond the walk — far cheaper than re-testing every event per day.
      const eventsPerColumn: CalendarEvent[][] = weekDays.map(() => []);
      const bars: MonthEventBar[] = [];
      for (const segment of segments) {
        const beyondLanes = segment.lane >= maxLanes;
        if (!beyondLanes) {
          bars.push({
            event: segment.event,
            gridColumn: `${segment.startColumn + 1} / span ${segment.endColumn - segment.startColumn + 1}`,
            gridRow: `${segment.lane + 1}`,
            continuesBefore: segment.continuesBefore,
            continuesAfter: segment.continuesAfter,
          });
        }

        for (let column = segment.startColumn; column <= segment.endColumn; column++) {
          eventsPerColumn[column].push(segment.event);
          if (beyondLanes) hiddenPerColumn[column]++;
        }
      }

      const cells: MonthDay[] = weekDays.map((date, column) => {
        // Lane packing orders segments by column and span; a day's own events read chronologically.
        const dayEvents = eventsPerColumn[column].sort(
          (first, second) => first.start.getTime() - second.start.getTime(),
        );
        const dayNumber = format(date, DAY_NUMBER_FORMAT, this._dateOptions);
        const inCurrentMonth = isSameMonth(date, activeDate);
        const isToday = isSameDay(date, today);
        const isSelected = selectedDate !== null && isSameDay(date, selectedDate);
        const isDisabled = !isDayAvailable(date, minDate, dateFilter);
        return {
          date,
          dayNumber,
          inCurrentMonth,
          isToday,
          isSelected,
          isDisabled,
          hiddenCount: hiddenPerColumn[column],
          context: {
            $implicit: date,
            isDisabled,
            dayNumber,
            inCurrentMonth,
            isToday,
            isSelected,
            events: dayEvents,
          },
          eventCount: dayEvents.length,
          markersLabel: markersLabel
            ? markersLabel(dayEvents)
            : this._config.labels.eventCount(dayEvents.length),
          markers: dayEvents.slice(0, MAX_DAY_MARKERS).map(event => ({
            id: event.id,
            classes: this._markerClasses(event),
          })),
        };
      });

      weeks.push({ days: cells, bars });
    }
    return weeks;
  });

  constructor() {
    // A month change scrolls the grid between the two windows; the first render
    // has no outgoing window to scroll away from.
    effect(() => {
      const activeDate = this.activeDate();
      const previous = this._renderedDate;
      this._renderedDate = activeDate;
      if (!previous) return;

      untracked(() => this._scrollBetween(previous, activeDate));
    });

    this._pan.panStart.subscribe(event => this._onDragStart(event));
    this._pan.panMove.subscribe(event => this._onDragMove(event));
    this._pan.panEnd.subscribe(event => this._onDragEnd(event));
    this._pan.panCancel.subscribe(() => this._onDragCancel());

    // A fitted grid's rows change height with the space it is given, and so does the number
    // of bars each can hold; the grid's own size is what tracks that space.
    afterNextRender(
      () => {
        // An environment without layout (a test DOM) has nothing to measure.
        if (typeof ResizeObserver === 'undefined') return;

        const observer = new ResizeObserver(() => this._measureLanes());
        observer.observe(this._grid().nativeElement);
        this._destroyRef.onDestroy(() => observer.disconnect());
      },
      { injector: this._injector },
    );
  }

  // Protected methods
  /** Localized "+N more" label for a day cell with `count` hidden events. */
  protected moreLabel(count: number): string {
    return this._config.labels.more(count);
  }

  /** Picks a day by pointer or Enter; a disabled day stays focusable but picks nothing. */
  protected onDayPick(day: MonthDay): void {
    if (!day.isDisabled) this.dateSelect.emit(day.date);
  }

  /** Space would scroll the page; consume it and pick the focused day instead. */
  protected onDaySpace(event: Event, day: MonthDay): void {
    event.preventDefault();
    this.onDayPick(day);
  }

  // Private methods
  /**
   * Slides the grid from `from`'s window to `to`'s: the union of both windows renders at once,
   * pinned to the resting row height, and a translate transition carries it from the outgoing
   * offset to the incoming one. Rows the windows share keep their DOM identity, so their cells
   * cross-fade out of the outside dimming in place rather than being rebuilt.
   */
  private _scrollBetween(from: Date, to: Date): void {
    // A paging drag that committed to this month is already gliding the grid there.
    const pageTarget = this._pageTarget;
    this._pageTarget = null;
    if (pageTarget && isSameMonth(pageTarget, to)) return;

    // A navigation while a finger holds the grid (a second pointer on a header control) lets
    // go of the drag; the pan's remaining moves then find no drag to steer.
    if (this._drag) {
      this._drag = null;
      this._collapse();
    }

    const plan = buildMonthScrollPlan(from, to, this.weekStartsOn(), this.peekWeeks());
    if (!plan) return;

    // A navigation mid-scroll settles the previous scroll first, so the grid is measured at rest.
    if (this._finalizeScroll) this._finalizeScroll();

    const rowHeight = this._measureRowHeight();
    if (rowHeight === null) return;

    this._widen({ start: plan.unionStart, weekCount: plan.weekCount }, rowHeight);
    this._translateGrid(-plan.fromRow * rowHeight);

    // Until the glide starts, a further navigation settles the widened grid straight back.
    const pending = (): void => {
      if (this._finalizeScroll !== pending) return;
      this._finalizeScroll = null;
      this._collapse();
    };
    this._finalizeScroll = pending;

    afterNextRender(
      () => {
        // The union rows are in the DOM at the outgoing offset; give them a painted frame,
        // then let the offset change animate.
        requestAnimationFrame(() => {
          if (this._finalizeScroll !== pending) return;
          this._glideTo(-plan.toRow * rowHeight, false);
        });
      },
      { injector: this._injector },
    );
  }

  /**
   * Takes the grid under the finger: the neighbouring months render either side of the active
   * one, so the drag reveals whichever it heads toward. A grid still gliding or scrolling is
   * caught where it stands rather than snapped to its destination first.
   */
  private _onDragStart(event: PanEvent): void {
    const caught = this._catchMotion();
    const rowHeight = this._measureRowHeight();
    if (rowHeight === null) return;

    const plan = buildMonthDragPlan(this.activeDate(), this.weekStartsOn(), this.peekWeeks());
    let origin = 0;
    if (caught) {
      // The caught grid rendered another window; the same rows sit this many further down in
      // the drag's, so the translate that keeps them on screen grows by as many rows.
      const shiftRows =
        differenceInCalendarDays(plan.window.start, caught.windowStart) / DAYS_PER_WEEK;
      const position = caught.translate + (shiftRows + plan.previousRows) * rowHeight;
      // The drag damps the travel it is handed toward a month it cannot page to, so a grid
      // caught already stretched that way is handed the travel that stretched it that far.
      origin =
        position > 0 && !this.canPageBack() ? position * PAGING_EDGE_RESISTANCE : position;
    }

    const drag: MonthDrag = { plan, rowHeight, origin, lockDelta: event.deltaY };
    this._drag = drag;
    this._widen(plan.window, rowHeight);
    this._translateGrid(this._dragTranslate(drag, event.deltaY));
    // The widened rows must be in the DOM before the shifted grid paints, or the frame between
    // would show the resting rows moved off their place.
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Fired at pointer rate outside the Angular zone (see {@link PanDirective}), so the grid is
   * moved by a direct style write rather than through a binding.
   */
  private _onDragMove(event: PanEvent): void {
    if (this._drag) this._translateGrid(this._dragTranslate(this._drag, event.deltaY));
  }

  /**
   * Lets the grid go: a release past the commit point, or a flick, glides on to the month it
   * was heading for and asks to page there; anything else glides back to rest.
   */
  private _onDragEnd(event: PanEvent): void {
    const drag = this._drag;
    if (!drag) return;
    this._drag = null;

    const { plan, rowHeight } = drag;
    const offset = this._dragOffset(drag, event.deltaY);
    const heading = resolvePagingStep({
      offset,
      velocity: event.velocityY,
      extent: (offset < 0 ? plan.nextRows : plan.previousRows) * rowHeight,
      commitRatio: PAGING_COMMIT_RATIO,
      flickVelocity: PAGING_FLICK_VELOCITY,
    });

    // The grid carried up brings on the next month waiting below it, and carried down the
    // previous one above — where there is one to page to.
    let step: calendarPageStep | null = null;
    let targetRow = plan.previousRows;
    if (heading < 0) {
      step = 1;
      targetRow = plan.previousRows + plan.nextRows;
    }
    if (heading > 0 && this.canPageBack()) {
      step = -1;
      targetRow = 0;
    }

    this._glideTo(-targetRow * rowHeight, true);
    if (step === null) return;

    this._pageTarget = addMonths(this.activeDate(), step);
    this.page.emit(step);
  }

  /** The platform took the pointer back mid-drag; the grid returns to rest. */
  private _onDragCancel(): void {
    const drag = this._drag;
    if (!drag) return;
    this._drag = null;

    this._glideTo(-drag.plan.previousRows * drag.rowHeight, true);
  }

  /**
   * How far from rest the drag carries the grid, in px: the finger's travel since the gesture
   * locked, added to where the grid stood when taken. Toward a month that cannot be paged to
   * it only stretches, and it never travels past the neighbouring month's grid, beyond which
   * the drag renders nothing.
   */
  private _dragOffset(drag: MonthDrag, deltaY: number): number {
    const { plan, rowHeight } = drag;
    const travel = drag.origin + deltaY - drag.lockDelta;
    // Positive travel pulls the month above — the previous one — into view.
    const resisted = resistPagingDrag(
      travel,
      travel < 0 || this.canPageBack(),
      PAGING_EDGE_RESISTANCE,
    );

    return Math.min(
      Math.max(resisted, -plan.nextRows * rowHeight),
      plan.previousRows * rowHeight,
    );
  }

  /** The grid's translate for a drag at `deltaY`: the drag's offset from the resting row. */
  private _dragTranslate(drag: MonthDrag, deltaY: number): number {
    return -drag.plan.previousRows * drag.rowHeight + this._dragOffset(drag, deltaY);
  }

  /** One resting week row's height in px, or null where nothing is laid out to measure. */
  private _measureRowHeight(): number | null {
    const restingHeight = this._grid().nativeElement.getBoundingClientRect().height;
    // Nothing visible to move (display: none, detached test DOM).
    if (restingHeight === 0) return null;

    return restingHeight / this.gridWindow().weekCount;
  }

  /**
   * Renders `window` in place of the resting grid with its rows pinned to `rowHeight`. The
   * viewport wraps the resting grid, so its own height (grid plus its border) is held while
   * the widened grid overflows it.
   *
   * Style writes go to the element directly: the widened render and its offset must paint
   * together, and so must the collapse and its reset — frame boundaries a template binding
   * cannot express.
   */
  private _widen(window: MonthWindow, rowHeight: number): void {
    const grid = this._grid().nativeElement;
    const viewport = grid.parentElement;
    if (viewport) viewport.style.height = `${viewport.getBoundingClientRect().height}px`;

    this._widenedWindow.set(window);
    grid.classList.add(MONTH_GRID_SCROLLING_CLASS);
    grid.style.setProperty('--tls-calendar-scroll-row-height', `${rowHeight}px`);
  }

  /**
   * Moves the widened grid to `translate` px at once. The measurements before a jump flushed
   * a style pass holding the previous translate, so without the inline suppression the
   * browser would read the jump as a change to animate.
   */
  private _translateGrid(translate: number): void {
    const grid = this._grid().nativeElement;
    grid.style.transition = 'none';
    grid.style.translate = `0 ${translate}px`;
    this._translate = translate;
  }

  /**
   * Carries the widened grid to `translate` px with the scroll transition, then collapses it
   * to the resting render. A glide that continues a released drag decelerates into place: it
   * starts at the finger's own pace rather than from rest.
   */
  private _glideTo(translate: number, released: boolean): void {
    const grid = this._grid().nativeElement;

    const finalize = (): void => {
      if (this._finalizeScroll !== finalize) return;
      this._finalizeScroll = null;
      grid.removeEventListener('transitionend', onTransitionEnd);
      this._collapse();
    };
    this._finalizeScroll = finalize;

    // Already in place — a release where the drag began — there is no change to transition.
    if (Math.abs(translate - this._translate) < 1) {
      finalize();
      return;
    }

    const onTransitionEnd = (event: TransitionEvent): void => {
      if (event.target === grid && event.propertyName === 'translate') finalize();
    };
    grid.addEventListener('transitionend', onTransitionEnd);

    grid.classList.toggle(MONTH_GRID_SCROLL_RELEASED_CLASS, released);
    grid.style.transition = '';
    grid.style.translate = `0 ${translate}px`;
    this._translate = translate;

    // With motion disabled the transition never runs, so no `transitionend` would ever
    // settle the glide — resolve it as an instant swap instead.
    requestAnimationFrame(() => {
      if (this._finalizeScroll !== finalize) return;
      if (!parseFloat(getComputedStyle(grid).transitionDuration)) finalize();
    });
  }

  /**
   * Stops a glide or scroll in flight and settles the grid at rest, reporting where the moving
   * grid stood so a drag can take it from there; null when the grid was already at rest.
   */
  private _catchMotion(): MonthGridPosition | null {
    const window = this._widenedWindow();
    if (!this._finalizeScroll || !window) return null;

    // The computed translate is the transition's current frame, not its destination. It
    // serializes as `none`, `<x>` or `<x> <y>`; a missing `y` is zero.
    const [, y] = getComputedStyle(this._grid().nativeElement)
      .getPropertyValue('translate')
      .split(' ');
    const translate = y ? parseFloat(y) : 0;
    this._finalizeScroll();

    return { windowStart: window.start, translate };
  }

  /**
   * Collapses to the resting render and clears the motion styles within one task, so the
   * resting rows and the reset translate paint together, pixel-identical to the motion's
   * final frame.
   */
  private _collapse(): void {
    const grid = this._grid().nativeElement;
    const viewport = grid.parentElement;

    // A page the consumer never followed leaves nothing to arrive.
    this._pageTarget = null;
    this._widenedWindow.set(null);
    this._changeDetectorRef.detectChanges();
    grid.classList.remove(MONTH_GRID_SCROLLING_CLASS, MONTH_GRID_SCROLL_RELEASED_CLASS);
    grid.style.transition = '';
    grid.style.translate = '';
    grid.style.removeProperty('--tls-calendar-scroll-row-height');
    if (viewport) viewport.style.height = '';
    this._translate = 0;
  }

  /**
   * Reads how many lanes a week row has room for from its bar overlay, which spans exactly
   * the row's room for bars: below the day number, above the "+N more" line.
   */
  private _measureLanes(): void {
    const [first] = this._bars();
    if (!this.fitHeight() || !first) return;

    const bars = first.nativeElement;
    // The dense layout does not lay the bars out; they hold no room to measure.
    if (bars.clientHeight === 0) {
      this._fittingLanes.set(null);
      return;
    }

    const style = getComputedStyle(bars);
    this._fittingLanes.set(
      fitLanes(bars.clientHeight, parseFloat(style.gridAutoRows), parseFloat(style.rowGap)),
    );
  }

  private _markerClasses(event: CalendarEvent): string[] {
    const classes = ['tls-calendar-month-view__marker'];
    if (event.marker && event.marker !== 'dot') {
      classes.push(`tls-calendar-month-view__marker--${event.marker}`);
    }
    if (event.color) classes.push(`tls-calendar-month-view__marker--${event.color}`);

    return classes;
  }
}
