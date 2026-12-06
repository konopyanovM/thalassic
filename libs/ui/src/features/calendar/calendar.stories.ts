import { argsToTemplate, Meta, StoryObj } from '@storybook/angular';
import { addDays, setHours, startOfMonth, startOfWeek } from 'date-fns';
import { Calendar } from './calendar';
import { CalendarEvent } from './calendar.types';

const monthStart = startOfMonth(new Date());
const weekStart = startOfWeek(new Date());

const timed = (dayOffset: number, startHour: number, endHour: number) => ({
  start: setHours(addDays(weekStart, dayOffset), startHour),
  end: setHours(addDays(weekStart, dayOffset), endHour),
});

const TIMED_EVENTS: CalendarEvent[] = [
  { id: 'w1', title: 'Standup', ...timed(1, 9, 10), color: 'info' },
  // Overlaps w1 to show side-by-side lanes.
  { id: 'w2', title: 'Pairing', ...timed(1, 9, 11) },
  { id: 'w3', title: 'Lunch', ...timed(2, 12, 13) },
  { id: 'w4', title: 'Workshop', ...timed(3, 13, 15), color: 'success' },
  { id: 'w5', title: 'Company holiday', start: addDays(weekStart, 4), allDay: true, color: 'danger' },
];

const SAMPLE_EVENTS: CalendarEvent[] = [
  { id: '1', title: 'Team standup', start: addDays(monthStart, 2), color: 'success' },
  { id: '2', title: 'Design review', start: addDays(monthStart, 9), color: 'info' },
  { id: '3', title: 'Conference', start: addDays(monthStart, 14), end: addDays(monthStart, 16) },
  { id: '4', title: '1:1 with Sam', start: addDays(monthStart, 14) },
  { id: '5', title: 'Sprint planning', start: addDays(monthStart, 14) },
  { id: '6', title: 'Release cut', start: addDays(monthStart, 14), color: 'danger' },
  { id: '7', title: 'Retro', start: addDays(monthStart, 21), color: 'tertiary' },
];

const meta: Meta<Calendar> = {
  component: Calendar,
  title: 'Calendar',
  args: {
    view: 'month',
    hourStart: 0,
    hourEnd: 24,
    showAllDayRow: true,
    maxEventsPerDay: 3,
    views: ['month', 'week', 'day', 'agenda'],
    showHeader: true,
    showTitle: true,
    showNavigation: true,
    showViewSwitcher: true,
    compact: 'auto',
    squareCells: false,
    fitHeight: false,
    swipeNavigation: false,
    peekWeeks: 0,
    ariaLabel: 'Calendar',
    events: SAMPLE_EVENTS,
  },
  argTypes: {
    view: { control: { type: 'select' }, options: ['month', 'week', 'day', 'agenda'] },
    views: {
      control: { type: 'check' },
      options: ['month', 'week', 'day', 'agenda'],
    },
    showHeader: { control: { type: 'boolean' } },
    showTitle: { control: { type: 'boolean' } },
    showNavigation: { control: { type: 'boolean' } },
    showViewSwitcher: { control: { type: 'boolean' } },
    compact: { control: { type: 'select' }, options: [true, false, 'auto'] },
    squareCells: { control: { type: 'boolean' } },
    swipeNavigation: { control: { type: 'boolean' } },
    peekWeeks: { control: { type: 'number', min: 0 } },
    weeks: { control: { type: 'number', min: 1 } },
    weekStartsOn: { control: { type: 'select' }, options: [0, 1, 2, 3, 4, 5, 6] },
    hourStart: { control: { type: 'number', min: 0, max: 24 } },
    hourEnd: { control: { type: 'number', min: 0, max: 24 } },
    showAllDayRow: { control: { type: 'boolean' } },
    maxEventsPerDay: { control: { type: 'number', min: 1 } },
    ariaLabel: { control: { type: 'text' } },
    // Fixtures and derived state — driven by the stories, not the controls panel.
    events: { control: false },
    activeDate: { control: false },
    collapsedTo: { control: false },
  },
  render: args => ({
    props: args,
    template: `<tls-calendar ${argsToTemplate(args)} />`,
  }),
};
export default meta;

type Story = StoryObj<Calendar>;

export const Default: Story = {};

/**
 * A vertical touch drag over the month grid pages it: the grid follows the finger, with the next
 * month waiting below and the previous one above, and settles on whichever the release commits to.
 */
export const SwipeNavigation: Story = {
  args: { swipeNavigation: true },
};

/**
 * Peek weeks: a further week above and below the month's own six, dissolving toward the grid's
 * edge. Navigating slides the weeks beneath the fade, so they dim and clear as they cross it.
 */
export const PeekWeeks: Story = {
  args: { peekWeeks: 1 },
};

/**
 * A peek on one edge alone: a week above the month and none below it, where the month's own
 * rows already run on into the next month. Only the edge that has a peek fades.
 */
export const PeekWeeksBefore: Story = {
  args: { peekWeeks: { before: 1, after: 0 } },
};

/**
 * Collapsed to one week: the month folds down to the row of the week holding `collapsedTo`, below
 * the weekday headings, and unfolds back to the whole month once it returns to null. The row
 * draws all seven of its days. Here the month fills a host of fixed height and the week takes
 * only the height it needs, leaving the room below for the day's content. Pick a day to fold the
 * month down to its week; the button folds and unfolds it. The header's paging buttons are hidden
 * while collapsed, as the strip would stay on its week.
 */
export const CollapsedToWeek: Story = {
  args: { compact: true },
  render: args => ({
    props: { ...args, selected: addDays(monthStart, 14), collapsed: false },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px; max-width: 420px">
        <button type="button" style="align-self: start" (click)="collapsed = !collapsed">
          {{ collapsed ? 'Show the month' : 'Collapse to the week' }}
        </button>
        <tls-calendar
          ${argsToTemplate(args, { exclude: ['fitHeight'] })}
          style="height: 480px"
          [fitHeight]="!collapsed"
          [selectedDate]="selected"
          [collapsedTo]="collapsed ? selected : null"
          (dateSelect)="selected = $event; collapsed = true"
        />
      </div>
    `,
  }),
};

/**
 * A run of weeks: the grid draws as many week rows as `weeks` asks for from the week holding the
 * 1st, and the next month carries on in the same rows, so a week the two share is drawn once;
 * days outside the month on screen are set back. Each month's 1st carries its month's short name.
 * Here the run fills a host of fixed height, its rows sharing it; pick a day to fold the run down
 * to its week, and use the button to unfold it.
 */
export const RunOfWeeks: Story = {
  args: { weeks: 8 },
  render: args => ({
    props: { ...args, selected: addDays(monthStart, 14), collapsed: false },
    template: `
      <div style="display: flex; flex-direction: column; gap: 12px">
        <button type="button" style="align-self: start" (click)="collapsed = !collapsed">
          {{ collapsed ? 'Show the run' : 'Collapse to the week' }}
        </button>
        <tls-calendar
          ${argsToTemplate(args, { exclude: ['fitHeight'] })}
          style="height: 720px"
          [fitHeight]="!collapsed"
          [selectedDate]="selected"
          [collapsedTo]="collapsed ? selected : null"
          (dateSelect)="selected = $event; collapsed = true"
        />
      </div>
    `,
  }),
};

/** Week view: a time-grid with overlapping events laid into side-by-side lanes. */
export const Week: Story = {
  args: { view: 'week', events: TIMED_EVENTS },
};

/** Day view: the same time-grid narrowed to a single column. */
export const Day: Story = {
  args: { view: 'day', events: TIMED_EVENTS, activeDate: addDays(weekStart, 1) },
};

/** Agenda view: the month's events as a chronological list, empty days omitted. */
export const Agenda: Story = {
  args: { view: 'agenda' },
};

/**
 * The dense layout resolving on its own: at 380px the header reflows to two rows and the month
 * grid trades its event bars for a dot per event under each day number, all from the calendar's
 * own width. Selecting a single event is not reachable here — days emit `dateSelect` instead.
 */
export const Compact: Story = {
  render: args => ({
    props: args,
    template: `<div style="max-width: 380px"><tls-calendar ${argsToTemplate(args)} /></div>`,
  }),
};

/**
 * Square day cells: the grid's height follows from its width, so the month keeps one shape at
 * every size instead of growing with the events a day holds.
 */
export const SquareCells: Story = {
  args: { squareCells: true },
};

/** The dense layout pinned on, regardless of how much room the calendar actually has. */
export const CompactForced: Story = {
  args: { compact: true },
};

/**
 * A narrow-layout setup that sidesteps the month grid altogether, offering only the two views
 * that read well in a single column.
 */
export const NarrowViews: Story = {
  args: { view: 'agenda', views: ['day', 'agenda'], maxEventsPerDay: 2 },
  render: args => ({
    props: args,
    template: `<div style="max-width: 380px"><tls-calendar ${argsToTemplate(args)} /></div>`,
  }),
};

/**
 * Grid lines are custom properties rather than inputs, so a family can be retinted, rethickened
 * or dropped from a single declaration, and the change reaches every view at once:
 * `--tls-calendar-line-horizontal`, `--tls-calendar-line-vertical` and `--tls-calendar-line-outer`.
 */
export const GridLines: Story = {
  render: args => ({
    props: args,
    template: `
      <tls-calendar
        ${argsToTemplate(args)}
        style="--tls-calendar-line-vertical: none; --tls-calendar-line-outer: none"
      />
    `,
  }),
};

/**
 * With the enclosing border dropped, the line under the weekday headings can stay on its own:
 * `--tls-calendar-line-weekdays`, which otherwise follows the outer line.
 */
export const WeekdaysLine: Story = {
  render: args => ({
    props: args,
    template: `
      <tls-calendar
        ${argsToTemplate(args)}
        style="
          --tls-calendar-line-outer: none;
          --tls-calendar-line-weekdays: 1px solid var(--color-outline-variant);
        "
      />
    `,
  }),
};

/**
 * The month fills a host of fixed height instead of growing to its events: each day shows as
 * many bars as its share of the height holds and counts the rest in "+N more". Resize the
 * canvas to watch the bars per day follow the room.
 */
export const FitHeight: Story = {
  args: { fitHeight: true },
  render: args => ({
    props: args,
    template: `<tls-calendar ${argsToTemplate(args)} style="height: 520px" />`,
  }),
};

/**
 * A header of the consumer's own design in place of the built-in one: a `#headerTemplate` is
 * handed the period's title and the paging, with `canGoPrevious` and `isViewingToday` to drive
 * its controls, so it pages the calendar exactly as the built-in header does.
 */
export const HeaderTemplate: Story = {
  render: args => ({
    props: args,
    template: `
      <tls-calendar ${argsToTemplate(args)} [views]="['month']">
        <ng-template #headerTemplate let-title let-previous="previous" let-next="next"
          let-today="today" let-isViewingToday="isViewingToday">
          <div style="display: flex; align-items: center; gap: 8px; padding-block: 8px">
            <strong style="flex: 1">{{ title }}</strong>
            <button type="button" (click)="previous()">Previous</button>
            <button type="button" (click)="next()">Next</button>
            @if (!isViewingToday) {
              <button type="button" (click)="today()">Today</button>
            }
          </div>
        </ng-template>
      </tls-calendar>
    `,
  }),
};

/**
 * Limits which days can be picked: `minDate` disables every day before it and stops the previous
 * control at its month, and `dateFilter` turns away any other day. A disabled day stays in the
 * keyboard's path and is announced as unavailable, but picks nothing.
 */
export const Limits: Story = {
  args: {
    minDate: new Date(),
    dateFilter: (date: Date) => date.getDay() !== 0,
    selectedDate: new Date(),
  },
  render: args => ({
    props: args,
    template: `<tls-calendar ${argsToTemplate(args)} [views]="['month']" compact />`,
  }),
};

/**
 * Day cells take their fill and the size of their numbers from custom properties, so a grid can
 * sit straight on the page with larger numbers: `--tls-calendar-day-background`,
 * `--tls-calendar-outside-background`, `--tls-calendar-outside-color`,
 * `--tls-calendar-day-number-size` and `--tls-calendar-day-number-font-size`.
 */
export const DaySurface: Story = {
  render: args => ({
    props: args,
    template: `
      <tls-calendar
        ${argsToTemplate(args)}
        style="
          --tls-calendar-line-horizontal: none;
          --tls-calendar-line-vertical: none;
          --tls-calendar-line-outer: none;
          --tls-calendar-day-background: transparent;
          --tls-calendar-outside-background: transparent;
          --tls-calendar-day-number-size: 34px;
          --tls-calendar-day-number-font-size: var(--font-label-large-size);
        "
      />
    `,
  }),
};

/** Header suppressed entirely, leaving the surrounding page to own the calendar's chrome. */
export const HeadlessHeader: Story = {
  args: { showHeader: false },
};

/**
 * A consumer `#dayTemplate` replaces what a month day cell renders — its number, event dots and
 * "+N more" — while the cell keeps its grid semantics, selection and borders. The context carries
 * the day, its formatted number, `inCurrentMonth`, `isToday` and every event covering it.
 *
 * Event bars are laid out by the week row, above the cells, so they survive a custom cell.
 * Pair with `maxEventsPerDay: 0` to suppress them and own the day's presentation entirely.
 */
export const CustomDayTemplate: Story = {
  args: { maxEventsPerDay: 0 },
  render: args => ({
    props: args,
    template: `
      <tls-calendar ${argsToTemplate(args)}>
        <ng-template #dayTemplate let-day let-events="events" let-inCurrentMonth="inCurrentMonth">
          <div style="display: flex; flex-direction: column; gap: 4px; padding: 4px">
            <strong [style.opacity]="inCurrentMonth ? 1 : 0.4">{{ day.getDate() }}</strong>
            @for (event of events; track event.id) {
              <small>{{ event.title }}</small>
            }
          </div>
        </ng-template>
      </tls-calendar>
    `,
  }),
};

/** A consumer `#eventTemplate` fully overrides the default event chip. */
export const CustomEventTemplate: Story = {
  render: args => ({
    props: args,
    template: `
      <tls-calendar ${argsToTemplate(args)}>
        <ng-template #eventTemplate let-event>
          &#9679; {{ event.title }}
        </ng-template>
      </tls-calendar>
    `,
  }),
};

const MARKED_EVENTS: CalendarEvent[] = [
  { id: 'm1', title: 'Done', start: addDays(monthStart, 3), color: 'success' },
  { id: 'm2', title: 'Planned', start: addDays(monthStart, 3), color: 'primary', marker: 'ring' },
  { id: 'm3', title: 'Overdue', start: addDays(monthStart, 5), color: 'warning', marker: 'triangle' },
  { id: 'm4', title: 'Set aside', start: addDays(monthStart, 6), color: 'secondary', marker: 'dash' },
];

/**
 * A selected day takes the fill and today steps back to a ring; marker shapes tell kinds of
 * event apart in the dense layout without leaning on colour.
 */
export const SelectedDateAndMarkers: Story = {
  args: {
    compact: true,
    events: MARKED_EVENTS,
    selectedDate: addDays(monthStart, 5),
    markersLabel: (events: CalendarEvent[]) => events.map(event => event.title).join(', '),
  },
};
