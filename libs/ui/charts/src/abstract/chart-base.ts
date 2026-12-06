import { Directionality } from '@angular/cdk/bidi';
import {
  afterRenderEffect,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  InputSignal,
  LOCALE_ID,
  Signal,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MotionService, ThemeService } from '@thalassic/core';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import { CHART_CONFIG, CHART_FACTORY, ChartConfig, ChartHandle } from '../config';
import {
  ChartDrawContext,
  chartLegend,
  ChartLegendEntry,
  ChartLegendItem,
  ChartTable,
  ChartTheme,
  chartValueFormat,
} from '../types';
import { chartColorVariable, mergeChartData, readChartTheme } from '../utils';

/**
 * What every kit chart shares: one Chart.js chart on its canvas, created once
 * and redrawn in place whenever an input, the theme, the motion level or the
 * layout direction changes; a legend that names and toggles its series in text;
 * and its values as a table for assistive technology. A chart type supplies its
 * Chart.js configuration, its legend entries and its table.
 */
@Directive({
  host: {
    class: 'tls-chart',
  },
})
export abstract class ChartBase {
  // Injections
  /** App-wide chart defaults and the words the table is written with. */
  protected readonly config: ChartConfig = inject(CHART_CONFIG);
  /** The app's locale, for dates and numbers. */
  protected readonly localeId: string = inject(LOCALE_ID);
  /** The chart element, whose theme tokens the chart reads. */
  private readonly _elementRef: ElementRef<HTMLElement> = inject(ElementRef);
  /** Creates the Chart.js chart. */
  private readonly _chartFactory = inject(CHART_FACTORY);
  /** The theme, whose changes re-read every token. */
  private readonly _themeService = inject(ThemeService, { optional: true });
  /** The motion level, which decides whether the chart animates. */
  private readonly _motionService = inject(MotionService, { optional: true });
  /** The layout direction, which decides which way the horizontal axis runs. */
  private readonly _directionality = inject(Directionality);
  /** Releases the chart with the component. */
  private readonly _destroyRef = inject(DestroyRef);

  // Inputs
  /** Names the chart for assistive technology, and captions its table. */
  public readonly ariaLabel = input.required<string>();
  /** Points at text describing the chart further. */
  public readonly ariaDescribedby = input<string | undefined>(undefined);
  /** Whether the chart names its series in a legend. */
  public readonly legend = input<chartLegend>('auto');
  /** How values are written; the locale's number format when not given. */
  public readonly valueFormat = input<chartValueFormat | undefined>(undefined);
  /** Chart.js options merged deeply over everything the chart sets, for what its inputs do not cover. */
  public readonly options: InputSignal<ChartOptions | undefined> = input<ChartOptions | undefined>(undefined);

  // State
  /**
   * Names of the series or slices the legend has hidden: kept by name, so a
   * hidden series stays hidden when the ones around it are added, removed or
   * reordered.
   */
  protected readonly hiddenLabels = signal<ReadonlySet<string>>(new Set());
  /** The canvas the chart is drawn on. */
  private readonly _canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  /** The layout direction as it changes. */
  private readonly _direction = toSignal(this._directionality.change, {
    initialValue: this._directionality.value,
  });
  /**
   * How many entries the legend needs before it is drawn under `auto`: more
   * than one series, since one is named by the chart's own title; a chart of
   * slices lowers it to one.
   */
  protected readonly legendMinimum: number = 2;
  /** The Chart.js chart, once drawn. */
  private _chart: ChartHandle | null = null;

  // Computed
  /** What the legend names, one entry per series or slice. */
  protected abstract readonly entries: Signal<readonly ChartLegendEntry[]>;
  /** The chart's values as a table. */
  protected abstract readonly table: Signal<ChartTable>;
  /** Positions of the series or slices the legend has hidden, as the drawing reads them. */
  protected readonly hidden = computed<ReadonlySet<number>>(() => {
    const hiddenLabels = this.hiddenLabels();
    const positions = new Set<number>();
    this.entries().forEach((entry, index) => {
      if (hiddenLabels.has(entry.label)) positions.add(index);
    });
    return positions;
  });

  /** The legend's entries as drawn. */
  protected readonly legendEntries = computed<ChartLegendItem[]>(() => {
    const hidden = this.hidden();
    return this.entries().map((entry, index) => ({
      label: entry.label,
      cssColor: `var(${chartColorVariable(entry.color)})`,
      shown: !hidden.has(index),
    }));
  });

  /** Whether the legend is drawn. */
  protected readonly showsLegend = computed(
    () => this.legend() === 'auto' && this.entries().length >= this.legendMinimum,
  );

  /** How values are written. */
  protected readonly formatValue = computed<chartValueFormat>(() => {
    const valueFormat = this.valueFormat();
    if (valueFormat) return valueFormat;

    const numberFormat = new Intl.NumberFormat(this.localeId);
    return (value) => numberFormat.format(value);
  });

  /** What the chart is drawn under besides its data and theme. */
  protected readonly drawContext = computed<ChartDrawContext>(() => {
    const motion = this._motionService ? this._motionService.currentMotionLevel() : 'full';
    return {
      animates: motion === 'full',
      rightToLeft: this._direction() === 'rtl',
      locale: this.localeId,
      valueFormat: this.formatValue(),
    };
  });

  // Constructor
  /** Draws the chart once it is rendered, redraws it on every change, and releases it with the component. */
  constructor() {
    afterRenderEffect(() => {
      // The theme's tokens are read from the rendered element, so a theme
      // change is followed after it has been applied.
      if (this._themeService) this._themeService.currentTheme();
      const context = this.drawContext();
      const configuration = this.buildConfiguration(
        readChartTheme(this._elementRef.nativeElement),
        context,
      );
      untracked(() => this._draw(configuration, context.animates));
    });

    this._destroyRef.onDestroy(() => {
      if (this._chart) this._chart.destroy();
    });
  }

  // Protected methods
  /** Shows or hides a series or slice from its legend entry. */
  protected toggleEntry(index: number): void {
    const entry = this.entries()[index];
    if (!entry) return;

    this.hiddenLabels.update((hiddenLabels) => {
      const next = new Set(hiddenLabels);
      if (next.has(entry.label)) next.delete(entry.label);
      else next.add(entry.label);
      return next;
    });
  }

  /** The chart's Chart.js configuration, read from its inputs. */
  protected abstract buildConfiguration(theme: ChartTheme, context: ChartDrawContext): ChartConfiguration;

  // Private methods
  /**
   * Draws the chart the first time, and takes new data and options onto it in
   * place after that, keeping the datasets Chart.js tracks so a change animates
   * from where the chart stood rather than replaying its opening; without
   * animation a change is drawn at once.
   */
  private _draw(configuration: ChartConfiguration, animates: boolean): void {
    if (!this._chart) {
      this._chart = this._chartFactory(this._canvas().nativeElement, configuration);
      return;
    }

    mergeChartData(this._chart.data, configuration.data);
    if (configuration.options) this._chart.options = configuration.options;
    if (animates) this._chart.update();
    else this._chart.update('none');
  }
}
