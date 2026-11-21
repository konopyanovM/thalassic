import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  linkedSignal,
  model,
  ModelSignal,
  Signal,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { Day, format, isAfter, isBefore } from 'date-fns';
import { FORM_CONTROL, ValueFormControl } from '../../../abstract/form';
import {
  formatSkeleton,
  formatStandalone,
  injectWeekDays,
  injectWeekStartsOn,
  isHour12,
  localeFormatOptions,
  LOCALE_CONFIG,
} from '../../../abstract/locale';
import { controlSize } from '../../../types';
import { Icon, systemIcon } from '../../icon';
import { Loader } from '../../loader';
import { Popover } from '../../popover';
import { DatePickerCalendar } from './calendar';
import {
  DATE_LABEL_OPTIONS,
  MONTH_LABEL_FORMAT,
  TIME_LABEL_FORMAT_12,
  TIME_LABEL_FORMAT_24,
  YEAR_LABEL_FORMAT,
} from './date-time-picker.constants';
import { DATE_TIME_PICKER_CONFIG } from './date-time-picker.token';
import { dateTimePickerMode } from './date-time-picker.types';
import { MonthPicker } from './month-picker';
import { TimePicker } from './time-picker';
import { YearPicker } from './year-picker';

type ActiveView = 'calendar' | 'month-picker' | 'year-picker' | 'time-picker' | 'date-time';

@Component({
  selector: 'tls-date-time-picker',
  imports: [
    DatePickerCalendar,
    MonthPicker,
    YearPicker,
    TimePicker,
    Popover,
    NgTemplateOutlet,
    Icon,
    Loader,
  ],
  templateUrl: './date-time-picker.html',
  host: { class: 'tls-date-time-picker', '[class]': 'hostClasses()' },
  providers: [{ provide: FORM_CONTROL, useExisting: forwardRef(() => DateTimePicker) }],
})
export class DateTimePicker extends ValueFormControl<Date | null> {
  // Injections
  private readonly config = inject(DATE_TIME_PICKER_CONFIG);
  private readonly _locale = inject(LOCALE_CONFIG);

  private readonly _dateOptions = localeFormatOptions(this._locale);
  private readonly _timeFormat = isHour12(this._locale)
    ? TIME_LABEL_FORMAT_12
    : TIME_LABEL_FORMAT_24;

  // View children
  private readonly popoverComponent: Signal<Popover | undefined> = viewChild<Popover>('popoverRef');

  // Inputs
  public readonly value: ModelSignal<Date | null> = model<Date | null>(null);
  public readonly mode: InputSignal<dateTimePickerMode> = input<dateTimePickerMode>(
    this.config.mode,
  );
  public readonly inline: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this.config.inline,
    { transform: booleanAttribute },
  );
  public readonly placeholder: InputSignal<string> = input<string>(this.config.placeholder);
  public readonly size: InputSignal<controlSize> = input<controlSize>(this.config.size);
  public readonly fluid: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    false,
    { transform: booleanAttribute },
  );
  public readonly yearsPerPage: InputSignal<number> = input<number>(this.config.yearsPerPage);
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
  /** Earliest selectable day, inclusive; the calendar disables earlier days. */
  public readonly minDate: InputSignal<Date | null> = input<Date | null>(null);
  /** Latest selectable day, inclusive; the calendar disables later days. */
  public readonly maxDate: InputSignal<Date | null> = input<Date | null>(null);

  // State
  /**
   * The period the panel shows. Browsing moves it; a new value, and every opening of
   * the popover, bring it back to the home date — the panel always opens on what the
   * field holds, never on wherever an earlier visit left it.
   */
  protected readonly viewDate: WritableSignal<Date> = linkedSignal(() => this._homeDate());
  /** The drill-down level shown; each opening starts again at the mode's own level. */
  protected readonly activeView: WritableSignal<ActiveView> = linkedSignal<ActiveView>(() =>
    this.mode(),
  );

  // Computed
  /** The first day of the week this instance lays its days out from. */
  protected readonly resolvedWeekStartsOn: Signal<Day> = injectWeekStartsOn(
    this.weekStartsOn,
    this.config.weekStartsOn,
  );
  /** The weekday names this instance heads its days with, Sunday first. */
  protected readonly resolvedWeekDays: Signal<string[]> = injectWeekDays(
    this.weekDays,
    this.config.weekDays,
    'short',
  );
  protected readonly hostClasses: Signal<string[]> = computed(() => {
    const classes: string[] = ['tls-date-time-picker'];

    if (!this.inline()) {
      classes.push(`${this.CLASS_NAME}--${this.size()}`);
      if (this.fluid()) classes.push(`${this.CLASS_NAME}--fluid`);
      return classes.concat(this.controlClasses());
    }

    return classes;
  });

  protected readonly triggerLabel: Signal<string> = computed(() => {
    const value = this.value();
    if (!value) return this.placeholder();
    const mode = this.mode();
    const dateLabel = formatSkeleton(value, DATE_LABEL_OPTIONS, this._locale.dateFns);
    if (mode === 'calendar') return dateLabel;
    if (mode === 'month-picker') {
      return formatStandalone(value, MONTH_LABEL_FORMAT, this._locale.dateFns);
    }
    if (mode === 'year-picker') return format(value, YEAR_LABEL_FORMAT, this._dateOptions);
    if (mode === 'time-picker') return format(value, this._timeFormat, this._dateOptions);
    return `${dateLabel} ${format(value, this._timeFormat, this._dateOptions)}`;
  });

  /**
   * The icon at the trigger's end names what the panel holds, as the select's chevron says a
   * list will drop: a clock for a time alone, a calendar for anything with a date in it.
   */
  protected readonly triggerIcon: Signal<systemIcon> = computed(() =>
    this.mode() === 'time-picker' ? 'clock' : 'calendar',
  );

  // Public methods
  /**
   * Focus lands on the trigger and the picker opens with it: a date is chosen in the
   * calendar, so handing the control over without showing the calendar would stop one
   * step short of what was asked for.
   */
  public override activate(): void {
    this.focus();

    if (this.notInteractive()) return;

    const popover: Popover | undefined = this.popoverComponent();
    if (!popover || popover.isOpen()) return;

    this._resetView();
    popover.open(this.frameElement());
  }

  // Protected methods
  /**
   * Opens on the home date, or closes; browsing from an earlier visit never carries over.
   * The calendar is anchored to the field's frame rather than the trigger inside it, so it
   * starts at the field's outer edge.
   */
  protected onTriggerClick(): void {
    const popover: Popover | undefined = this.popoverComponent();
    if (!popover) return;
    if (!popover.isOpen()) this._resetView();
    popover.toggle(this.frameElement());
  }

  protected onViewDateChange(date: Date): void {
    this.viewDate.set(date);
  }

  protected onDaySelect(date: Date): void {
    if (this.notInteractive()) return;
    this.value.set(date);
    if (this.mode() === 'calendar') {
      this.popoverComponent()?.close();
    }
  }

  protected onMonthSelect(date: Date): void {
    this.viewDate.set(date);
    if (this.notInteractive()) return;
    if (this.mode() === 'month-picker') {
      this.value.set(date);
      this.popoverComponent()?.close();
    } else if (this.mode() === 'date-time') {
      this.activeView.set('date-time');
    } else {
      this.activeView.set('calendar');
    }
  }

  protected onYearSelect(date: Date): void {
    this.viewDate.set(date);
    if (this.notInteractive()) return;
    if (this.mode() === 'year-picker') {
      this.value.set(date);
      this.popoverComponent()?.close();
    } else {
      this.activeView.set('month-picker');
    }
  }

  protected onTimeChange(date: Date): void {
    if (this.notInteractive()) return;
    this.value.set(date);
  }

  // Private methods
  /** Returns the panel to the home date at the mode's own level. */
  private _resetView(): void {
    this.viewDate.set(this._homeDate());
    this.activeView.set(this.mode());
  }

  /**
   * The date the panel opens on: the selected one, or else today moved into the
   * selectable range, so an empty picker never opens on a page of disabled days.
   * Read fresh on every call rather than cached, so a page left open past midnight
   * still opens on the new day.
   */
  private _homeDate(): Date {
    const value = this.value();
    if (value) return value;
    const today = new Date();
    const minDate = this.minDate();
    if (minDate && isBefore(today, minDate)) return minDate;
    const maxDate = this.maxDate();
    if (maxDate && isAfter(today, maxDate)) return maxDate;
    return today;
  }
}
