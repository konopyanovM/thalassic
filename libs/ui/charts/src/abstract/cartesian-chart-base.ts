import { computed, Directive, input } from '@angular/core';
import { orientation } from '@thalassic/ui';
import { ChartConfiguration } from 'chart.js';
import {
  ChartDrawContext,
  ChartLegendEntry,
  chartMark,
  ChartSeries,
  ChartTable,
  ChartTheme,
  chartXAxis,
  chartXFormat,
} from '../types';
import {
  buildCartesianConfiguration,
  buildCartesianTable,
  deriveCategories,
  resolveSeriesColors,
} from '../utils';
import { ChartBase } from './chart-base';

/**
 * A chart of series over a horizontal axis and one value axis: line, area,
 * bar and scatter. A chart type names its own mark and axis defaults; every
 * series shares the two axes, and on line, area and bar charts a series may
 * name another mark to draw as.
 */
@Directive()
export abstract class CartesianChartBase extends ChartBase {
  // Inputs
  /** The series, in the order they are drawn and listed. */
  public readonly series = input.required<readonly ChartSeries[]>();
  /**
   * The categories a category axis names, in order; plain-number series are
   * read against them by position. Left out, the axis names the categories the
   * series' points carry, in the order they first appear.
   */
  public readonly categories = input<readonly string[] | undefined>(undefined);
  /** What the horizontal axis measures; each chart type has its own default. */
  public readonly xAxis = input<chartXAxis | undefined>(undefined);
  /** How positions on the horizontal axis are written. */
  public readonly xFormat = input<chartXFormat | undefined>(undefined);
  /** The value axis' lower bound; worked out from the values when not given. */
  public readonly yMin = input<number | undefined>(undefined);
  /** The value axis' upper bound; worked out from the values when not given. */
  public readonly yMax = input<number | undefined>(undefined);
  /** Whether the value axis starts at zero whatever the values; each chart type has its own default. */
  public readonly beginAtZero = input<boolean | undefined>(undefined);

  // State
  /** The mark a series takes unless it names another. */
  protected abstract readonly defaultMark: chartMark;
  /** The horizontal axis when the chart is given none. */
  protected abstract readonly defaultXAxis: chartXAxis;
  /** Whether the value axis starts at zero when the chart is not told. */
  protected abstract readonly defaultBeginAtZero: boolean;
  /** Whether a series may draw as another mark. */
  protected readonly takesMarks: boolean = true;

  // Computed
  /** The categories the category axis names, when the axis names categories. */
  protected readonly categoryList = computed<readonly string[] | undefined>(() => {
    if (this.axis() !== 'category') return undefined;
    return this.categories() ?? deriveCategories(this.series());
  });
  /** Whether bars and areas stack. */
  protected readonly stacks = computed(() => false);
  /** Which way bars run. */
  protected readonly barOrientation = computed<orientation>(() => 'vertical');

  /** Each series' colour. */
  protected readonly colors = computed(() =>
    resolveSeriesColors(this.series().map((series) => series.color)),
  );

  /** The horizontal axis in force. */
  protected readonly axis = computed(() => this.xAxis() ?? this.defaultXAxis);

  /** The legend's entries, one per series in order, each in its resolved colour. */
  protected readonly entries = computed<readonly ChartLegendEntry[]>(() => {
    const colors = this.colors();
    return this.series().map((series, index) => ({
      label: series.label,
      color: colors[index] ?? 'neutral',
    }));
  });

  /** The chart's values as a table for assistive technology. */
  protected readonly table = computed<ChartTable>(() =>
    buildCartesianTable(
      {
        series: this.series(),
        xAxis: this.axis(),
        categories: this.categoryList(),
        xFormat: this.xFormat(),
      },
      this.drawContext(),
    ),
  );

  // Protected methods
  /** The chart's Chart.js configuration, read from its inputs. */
  protected buildConfiguration(theme: ChartTheme, context: ChartDrawContext): ChartConfiguration {
    return buildCartesianConfiguration(
      {
        defaultMark: this.defaultMark,
        series: this.series(),
        colors: this.colors(),
        hidden: this.hidden(),
        xAxis: this.axis(),
        categories: this.categoryList(),
        xFormat: this.xFormat(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        beginAtZero: this.beginAtZero() ?? this.defaultBeginAtZero,
        stacked: this.stacks(),
        orientation: this.barOrientation(),
        takesMarks: this.takesMarks,
        defaults: this.config.options,
        options: this.options(),
      },
      theme,
      context,
    );
  }
}
