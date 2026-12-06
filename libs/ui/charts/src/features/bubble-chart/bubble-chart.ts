import { Component, computed, input } from '@angular/core';
import { BubbleController, Chart, ChartConfiguration, LinearScale, PointElement, Tooltip } from 'chart.js';
import { ChartBase } from '../../abstract';
import {
  ChartBubbleSeries,
  ChartDrawContext,
  ChartLegendEntry,
  ChartTable,
  ChartTheme,
  chartValueFormat,
} from '../../types';
import { buildBubbleConfiguration, buildBubbleTable, resolveSeriesColors } from '../../utils';

/**
 * A bubble chart: points placed by two numbers, each sized by a third whose
 * value its area stands for. Every pair of series is compared, so it reads best
 * with three series at most.
 */
@Component({
  selector: 'tls-bubble-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-bubble-chart',
  },
})
export class BubbleChart extends ChartBase {
  // Inputs
  /** The series of bubbles. */
  public readonly series = input.required<readonly ChartBubbleSeries[]>();
  /** How a bubble's size is written; the chart's value format when not given. */
  public readonly sizeFormat = input<chartValueFormat | undefined>(undefined);

  // Computed
  /** Each series' colour. */
  protected readonly colors = computed(() =>
    resolveSeriesColors(this.series().map((series) => series.color)),
  );

  /** How sizes are written. */
  protected readonly formatSize = computed<chartValueFormat>(() => this.sizeFormat() ?? this.formatValue());

  /** The legend's entries, one per series in order, each in its resolved colour. */
  protected readonly entries = computed<readonly ChartLegendEntry[]>(() => {
    const colors = this.colors();
    return this.series().map((series, index) => ({ label: series.label, color: colors[index] ?? 'neutral' }));
  });

  /** The chart's values as a table for assistive technology. */
  protected readonly table = computed<ChartTable>(() =>
    buildBubbleTable(this.series(), this.config.labels, this.formatSize(), this.drawContext()),
  );

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(BubbleController, PointElement, LinearScale, Tooltip);
  }

  // Protected methods
  /** The chart's Chart.js configuration, read from its inputs. */
  protected buildConfiguration(theme: ChartTheme, context: ChartDrawContext): ChartConfiguration {
    return buildBubbleConfiguration(
      {
        series: this.series(),
        colors: this.colors(),
        hidden: this.hidden(),
        sizeFormat: this.formatSize(),
        defaults: this.config.options,
        options: this.options(),
      },
      theme,
      context,
    );
  }
}
