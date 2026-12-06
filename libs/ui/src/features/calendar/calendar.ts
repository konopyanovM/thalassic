import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  effect,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  model,
  ModelSignal,
  output,
  OutputEmitterRef,
  Signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import {
  addDays,
  addMonths,
  addWeeks,
  Day,
  eachDayOfInterval,
  endOfWeek,
  isAfter,
  isSameDay,
  isSameMonth,
  isSameWeek,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  formatSkeleton,
  formatSkeletonRange,
  formatStandalone,
  injectWeekDays,
  injectWeekStartsOn,
  LOCALE_CONFIG,
  titlecaseFirstWord,
} from '../../abstract/locale';
import { Button } from '../button';
import { ToggleGroup } from '../form/toggle-group';
import { Icon } from '../icon';
import { NOW_REFRESH_INTERVAL_MS } from '../../constants';
import { createDaySignal, createNowSignal } from '../../utils';
import { CalendarAgendaView } from './calendar-agenda-view';
import { CalendarMonthView } from './calendar-month-view';
import { CalendarTimeGrid } from './calendar-time-grid';
import { CalendarLabels } from './calendar.config';
import { calendarVisibleRange } from './calendar-visible-range';
import {
  DAY_TITLE_OPTIONS,
  MONTH_TITLE_FORMAT,
  NO_PEEK_WEEKS,
  WEEK_TITLE_OPTIONS,
} from './calendar.constants';
import { CALENDAR_CONFIG } from './calendar.token';
import {
  calendarCompact,
  CalendarDateFilter,
  CalendarDayContext,
  CalendarEvent,
  CalendarEventContext,
  CalendarHeaderContext,
  calendarPageStep,
  CalendarPeekWeeks,
  CalendarRange,
  calendarView,
} from './calendar.types';
import { resolvePeekWeeks } from './resolve-peek-weeks';

@Component({
  selector: 'tls-calendar',
  templateUrl: './calendar.html',
  imports: [
    Button,
    ToggleGroup,
    CalendarMonthView,
    CalendarTimeGrid,
    CalendarAgendaView,
    Icon,
    NgTemplateOutlet,
  ],
  host: {
    class: 'tls-calendar',
    '[class]': 'hostClasses()',
  },
})
export class Calendar {
  // Injections
  private readonly _config = inject(CALENDAR_CONFIG);
  private readonly _locale = inject(LOCALE_CONFIG);

  // Inputs
  public readonly events: InputSignal<CalendarEvent[]> = input<CalendarEvent[]>([]);
  /**
   * First day of the week (`date-fns` convention: 0 = Sunday) for this instance alone. Unset, it
   * follows the component config's `weekStartsOn`, then the app-wide `WEEK_STARTS_ON`.
   */
  public readonly weekStartsOn: InputSignal<Day | undefined> = input<Day | undefined>(undefined);
  /**
   * Weekday names, Sunday first, for this instance alone. Unset, they follow the component
   * config's `weekDays`, then the configured `date-fns` locale.
   */
  public readonly weekDays: InputSignal<string[] | undefined> = input<string[] | undefined>(
    undefined,
  );
  public readonly hourStart: InputSignal<number> = input<number>(this._config.hourStart);
  public readonly hourEnd: InputSignal<number> = input<number>(this._config.hourEnd);
  public readonly showAllDayRow: InputSignal<boolean> = input<boolean>(this._config.showAllDayRow);
  public readonly maxEventsPerDay: InputSignal<number> = input<number>(
    this._config.maxEventsPerDay,
  );
  /**
   * Views the switcher offers, in the order they appear. Narrowing it to one entry hides the
   * switcher, and the active view is pulled back into the set whenever it falls outside.
   */
  public readonly views: InputSignal<calendarView[]> = input<calendarView[]>(this._config.views);
  /** Whether the header renders at all; when false, drive the calendar through its own API. */
  public readonly showHeader: InputSignal<boolean> = input<boolean>(true);
  /** Whether the header shows the period title. */
  public readonly showTitle: InputSignal<boolean> = input<boolean>(true);
  /** Whether the header shows the previous/today/next controls. */
  public readonly showNavigation: InputSignal<boolean> = input<boolean>(true);
  /** Whether the header shows the view switcher; it is hidden anyway with fewer than two views. */
  public readonly showViewSwitcher: InputSignal<boolean> = input<boolean>(true);
  /**
   * Density of the layout: `'auto'` lets the rendered width decide, `true` pins the dense layout
   * on and `false` pins it off. The dense month grid marks each day with a dot per event rather
   * than laying out event bars, so only `dateSelect` fires there — `eventSelect` has no target.
   */
  public readonly compact: InputSignal<calendarCompact> = input<calendarCompact>('auto');
  /**
   * Whether the month grid holds its day cells to a 1:1 ratio. Off by default, where a cell is
   * as tall as the events it has to show; on, the grid's height follows from its width alone.
   */
  public readonly squareCells: InputSignal<boolean> = input<boolean>(false);
  /**
   * Whether the month grid fills the height its host is given rather than growing to its
   * events: the weeks share that height, and each day shows as many event bars as fit,
   * counting the rest in its "+N more" — never more than `maxEventsPerDay`. Needs a host
   * with a definite height; without one the rows settle at their smallest.
   */
  public readonly fitHeight: InputSignal<boolean> = input<boolean>(false);
  /**
   * Whether a vertical touch drag over the month grid pages the calendar: the grid follows the
   * finger, with the next month waiting below and the previous one above, and settles on
   * whichever the release commits to. Off by default: the gesture claims vertical pans from the
   * browser, so it belongs only on a grid that is not itself inside something it must scroll.
   */
  public readonly swipeNavigation: InputSignal<boolean> = input<boolean>(false);
  /**
   * Week rows the month grid shows beyond the month's own six, fading out toward the grid's
   * edge so the month reads as a stretch of a continuous run of weeks. A number widens the
   * grid by that many rows above and below alike; a `{ before, after }` pair counts each edge
   * on its own, for a grid that wants only one of them — the month's six rows often close on
   * a week or two of the month that follows, where a further row adds little. They are days
   * like any other: selectable, and covered by the range `rangeChange` reports.
   */
  public readonly peekWeeks: InputSignalWithTransform<
    CalendarPeekWeeks,
    number | CalendarPeekWeeks
  > = input(NO_PEEK_WEEKS, { transform: resolvePeekWeeks });
  /**
   * Collapses the month grid to the week row holding this day, below the weekday headings, and
   * unfolds it back to the whole month, or to the run of `weeks`, once it returns to null — the
   * default. The week keeps
   * the month's cells, selection, marks and density, and draws all seven of its days whichever
   * month they belong to, so a week that straddles two months never reads as cut short. While
   * collapsed, `rangeChange` reports that week, `swipeNavigation` has no effect, and a change
   * of `activeDate` swaps the grid in place. The week is the one holding the day. Over a month,
   * keep `activeDate` in the day's month for the title to name it; in a run, `activeDate`
   * anchors the run and the built-in title names its month.
   *
   * The built-in header hides its previous, next and Today buttons while collapsed, since
   * `collapsedTo` is an input the calendar cannot move and paging `activeDate` alone would leave
   * the row on the old week under a title naming another month; the title stays. A consumer
   * that wants paging while collapsed drives both `activeDate` and `collapsedTo` from its own
   * header, through `headerTemplate` or outside the calendar.
   *
   * With `fitHeight` on, the one row stretches to the host's full height; turn `fitHeight` off
   * while collapsed for a strip at its own height.
   */
  public readonly collapsedTo: InputSignal<Date | null> = input<Date | null>(null);
  /**
   * Draws the month grid as one continuous run of this many week rows, from the week holding
   * the 1st of `activeDate`'s month, in place of the month's own six rows and its peek weeks —
   * for a grid sized to the room it is given rather than to one month. The month that follows
   * carries on in the same rows, so a week the two share is drawn once; days outside
   * `activeDate`'s month are set back as the month grid sets back its outside days, so the month
   * the title names stands out, each month's 1st carries its short name above its number, and
   * every day is named to assistive technology by its full date. A `dayTemplate` replaces both
   * of those along with the rest of the cell's contents, so a template drawn in a run names its
   * own days. A count that is no whole number of at least one week settles on one that is. Null —
   * the default — draws the month's own window.
   *
   * While set, `rangeChange` reports the run, a change of `activeDate` scrolls to the run of the
   * month it moves to, and `swipeNavigation` pages between the months' runs. `collapsedTo` folds
   * the run down to the row holding its day, and back out to the run. With `fitHeight` on, the
   * rows share the host's height.
   */
  public readonly weeks: InputSignal<number | null> = input<number | null>(null);
  /** Accessible name forwarded to the active view's grid. */
  public readonly ariaLabel = input<string | undefined>(undefined);
  /**
   * The selected day, drawn and exposed as selected in the month grid. While null — the default —
   * nothing is selected and the grid exposes no selection at all. Picking a day only emits
   * `dateSelect`; the consumer decides whether that moves the selection.
   */
  public readonly selectedDate: InputSignal<Date | null> = input<Date | null>(null);
  /**
   * Replaces the spoken summary of a day's markers in the dense month layout ("3 events") with the
   * consumer's own sentence for that day's events, so the marks can say what they mean.
   */
  public readonly markersLabel = input<((events: CalendarEvent[]) => string) | undefined>(
    undefined,
  );
  /**
   * The earliest day that can be picked. The month grid disables every day before it, and the
   * previous control stops at the period that holds it, since nothing earlier can be picked.
   */
  public readonly minDate: InputSignal<Date | null> = input<Date | null>(null);
  /** Whether a day can be picked; the month grid disables a day it turns away. */
  public readonly dateFilter: InputSignal<CalendarDateFilter | null> =
    input<CalendarDateFilter | null>(null);

  // Outputs
  public readonly eventSelect: OutputEmitterRef<CalendarEvent> = output<CalendarEvent>();
  public readonly dateSelect: OutputEmitterRef<Date> = output<Date>();
  /** Fires whenever the visible span changes, so consumers can lazy-load that window's events. */
  public readonly rangeChange: OutputEmitterRef<CalendarRange> = output<CalendarRange>();

  // State
  public readonly view: ModelSignal<calendarView> = model<calendarView>(this._config.view);
  /** Anchor date driving the visible range; navigation shifts it by the view's unit. */
  public readonly activeDate: ModelSignal<Date> = model<Date>(new Date());

  protected readonly labels: CalendarLabels = this._config.labels;

  protected readonly eventTemplate =
    contentChild<TemplateRef<CalendarEventContext>>('eventTemplate');
  protected readonly dayTemplate = contentChild<TemplateRef<CalendarDayContext>>('dayTemplate');
  /**
   * Replaces the built-in header with the consumer's own, handed the period and the navigation
   * through {@link CalendarHeaderContext}. Shown while `showHeader` is on; the switches for the
   * built-in header's parts do not apply to it.
   */
  protected readonly headerTemplate =
    contentChild<TemplateRef<CalendarHeaderContext>>('headerTemplate');

  /** The month view while it is the active view; absent in every other. */
  private readonly _monthView = viewChild(CalendarMonthView);

  /** Today, so the "Today" affordance stays correct across midnight. */
  private readonly _today = createDaySignal(createNowSignal(NOW_REFRESH_INTERVAL_MS));

  // Computed
  /** The first day of the week this instance lays its days out from. */
  protected readonly resolvedWeekStartsOn: Signal<Day> = injectWeekStartsOn(
    this.weekStartsOn,
    this._config.weekStartsOn,
  );
  /** The weekday names this instance heads its days with, Sunday first. */
  protected readonly resolvedWeekDays: Signal<string[]> = injectWeekDays(
    this.weekDays,
    this._config.weekDays,
    'short',
  );
  protected readonly hostClasses: Signal<string[]> = computed(() => {
    const classes = ['tls-calendar', `tls-calendar--${this.view()}`];
    // Pinned off contributes no class at all, so neither dense rule can match.
    const compact = this.compact();
    if (compact === true) classes.push('tls-calendar--compact');
    if (compact === 'auto') classes.push('tls-calendar--compact-auto');

    return classes;
  });

  protected readonly viewOptions: Signal<{ label: string; value: calendarView }[]> = computed(() =>
    this.views().map(value => ({ label: this.labels.views[value], value })),
  );

  /** A lone view has nothing to switch between, so the group is suppressed regardless. */
  protected readonly showsViewSwitcher: Signal<boolean> = computed(
    () => this.showViewSwitcher() && this.views().length > 1,
  );

  /** Whether the built-in header offers paging; a collapsed grid stays on its week, so it does not. */
  protected readonly showsNavigation: Signal<boolean> = computed(
    () => this.showNavigation() && this.collapsedTo() === null,
  );

  /** Suppresses the header wrapper once every part it would hold is hidden. */
  protected readonly showsHeader: Signal<boolean> = computed(
    () =>
      this.showHeader() && (this.showsNavigation() || this.showTitle() || this.showsViewSwitcher()),
  );

  /** Whether an earlier period holds a day that can be picked; false at the one holding `minDate`. */
  protected readonly canGoPrevious: Signal<boolean> = computed(() => {
    const minDate = this.minDate();
    if (minDate === null) return true;

    const activeDate = this.activeDate();
    let periodStart: Date;
    switch (this.view()) {
      case 'week':
        periodStart = startOfWeek(activeDate, { weekStartsOn: this.resolvedWeekStartsOn() });
        break;
      case 'day':
        periodStart = startOfDay(activeDate);
        break;
      default:
        periodStart = startOfMonth(activeDate);
    }

    return isAfter(periodStart, startOfDay(minDate));
  });

  /** Whether the active period already includes today, so "Today" would be a no-op. */
  protected readonly isViewingToday: Signal<boolean> = computed(() => {
    const activeDate = this.activeDate();
    const today = this._today();
    switch (this.view()) {
      case 'week':
        return isSameWeek(activeDate, today, { weekStartsOn: this.resolvedWeekStartsOn() });
      case 'day':
        return isSameDay(activeDate, today);
      default:
        return isSameMonth(activeDate, today);
    }
  });

  protected readonly title: Signal<string> = computed(() => {
    const activeDate = this.activeDate();
    switch (this.view()) {
      case 'week':
        return this._weekTitle(activeDate);
      case 'day':
        return titlecaseFirstWord(
          formatSkeleton(activeDate, DAY_TITLE_OPTIONS, this._locale.dateFns),
          this._locale.dateFns,
        );
      default:
        return formatStandalone(activeDate, MONTH_TITLE_FORMAT, this._locale.dateFns);
    }
  });

  /** What a consumer's header template is handed; rebuilt as the period or its limits change. */
  protected readonly headerContext: Signal<CalendarHeaderContext> = computed(() => ({
    $implicit: this.title(),
    view: this.view(),
    canGoPrevious: this.canGoPrevious(),
    isViewingToday: this.isViewingToday(),
    previous: () => this.previous(),
    next: () => this.next(),
    today: () => this.today(),
  }));

  protected readonly visibleRange: Signal<CalendarRange> = computed(() =>
    calendarVisibleRange({
      view: this.view(),
      activeDate: this.activeDate(),
      weekStartsOn: this.resolvedWeekStartsOn(),
      peekWeeks: this.peekWeeks(),
      collapsedTo: this.collapsedTo(),
      weeks: this.weeks(),
    }),
  );

  /** Day columns fed to the time-grid: a full week for `week`, a single day for `day`. */
  protected readonly timeGridDays: Signal<Date[]> = computed(() => {
    const activeDate = this.activeDate();
    if (this.view() === 'day') return [startOfDay(activeDate)];

    return eachDayOfInterval(this._weekBounds(activeDate));
  });

  constructor() {
    // Surface the visible window so consumers can fetch events for it (fires on first render too).
    effect(() => this.rangeChange.emit(this.visibleRange()));

    // An active view outside the offered set would be unreachable once hidden from the
    // switcher, so it snaps to the first view on offer.
    effect(() => {
      const views = this.views();
      if (views.length === 0 || views.includes(this.view())) return;

      this.view.set(views[0]);
    });
  }

  // Public methods
  /** Moves to the next period in the current view's unit. */
  public next(): void {
    this._step(1);
  }

  /** Moves to the previous period in the current view's unit, never before the one holding `minDate`. */
  public previous(): void {
    if (this.canGoPrevious()) this._step(-1);
  }

  /** Snaps the anchor date back to today. */
  public today(): void {
    this.activeDate.set(startOfDay(new Date()));
  }

  /**
   * Returns keyboard focus to the cell of `date` in the month view, so a panel opened from a day
   * can hand focus back to it. For a day the grid does not draw, focus goes to the grid's current
   * cell instead. Does nothing in any other view.
   */
  public focusDate(date: Date): void {
    const monthView = this._monthView();
    if (monthView) monthView.focusDate(date);
  }

  // Protected methods
  protected onViewChange(views: calendarView[]): void {
    const [selected] = views;
    if (selected) this.view.set(selected);
  }

  /** A paging drag over the month grid committed to the neighbouring month. */
  protected onPage(step: calendarPageStep): void {
    if (step === 1) this.next();
    if (step === -1) this.previous();
  }

  // Private methods
  private _step(amount: number): void {
    switch (this.view()) {
      case 'week':
        this.activeDate.update(date => addWeeks(date, amount));
        break;
      case 'day':
        this.activeDate.update(date => addDays(date, amount));
        break;
      default:
        this.activeDate.update(date => addMonths(date, amount));
    }
  }

  private _weekBounds(activeDate: Date): { start: Date; end: Date } {
    const weekStartsOn = this.resolvedWeekStartsOn();
    return {
      start: startOfWeek(activeDate, { weekStartsOn }),
      end: endOfWeek(activeDate, { weekStartsOn }),
    };
  }

  private _weekTitle(activeDate: Date): string {
    const { start, end } = this._weekBounds(activeDate);
    return formatSkeletonRange(start, end, WEEK_TITLE_OPTIONS, this._locale.dateFns);
  }
}
