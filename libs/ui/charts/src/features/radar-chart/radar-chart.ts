import { Component, computed, input } from '@angular/core';
import {
  Chart,
  ChartConfiguration,
  Filler,
  LineElement,
  PointElement,
  RadarController,
  RadialLinearScale,
  Tooltip,
} from 'chart.js';
import { ChartBase } from '../../abstract';
import { ChartDrawContext, ChartLegendEntry, ChartRadarSeries, ChartTable, ChartTheme } from '../../types';
import { buildRadarConfiguration, buildRadarTable, resolveSeriesColors } from '../../utils';

/**
 * A radar chart: several measures on axes around a centre, each series a shape
 * joining its values, to compare profiles at a glance.
 */
@Component({
  selector: 'tls-radar-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-radar-chart',
  },
})
export class RadarChart extends ChartBase {
  // Inputs
  /** The measures, named around the chart, in order. */
  public readonly axes = input.required<readonly string[]>();
  /** The series, each holding one value per axis. */
  public readonly series = input.required<readonly ChartRadarSeries[]>();

  // Computed
  /** Each series' colour. */
  protected readonly colors = computed(() =>
    resolveSeriesColors(this.series().map((series) => series.color)),
  );

  /** The legend's entries, one per series in order, each in its resolved colour. */
  protected readonly entries = computed<readonly ChartLegendEntry[]>(() => {
    const colors = this.colors();
    return this.series().map((series, index) => ({ label: series.label, color: colors[index] ?? 'neutral' }));
  });

  /** The chart's values as a table for assistive technology. */
  protected readonly table = computed<ChartTable>(() =>
    buildRadarTable(this.axes(), this.series(), this.drawContext()),
  );

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(RadarController, RadialLinearScale, LineElement, PointElement, Filler, Tooltip);
  }

  // Protected methods
  /** The chart's Chart.js configuration, read from its inputs. */
  protected buildConfiguration(theme: ChartTheme, context: ChartDrawContext): ChartConfiguration {
    return buildRadarConfiguration(
      {
        axes: this.axes(),
        series: this.series(),
        colors: this.colors(),
        hidden: this.hidden(),
        defaults: this.config.options,
        options: this.options(),
      },
      theme,
      context,
    );
  }
}
