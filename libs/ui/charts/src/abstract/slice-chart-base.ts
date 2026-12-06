import { computed, Directive, input } from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { ChartDrawContext, ChartLegendEntry, ChartSlice, chartSliceType, ChartTable, ChartTheme } from '../types';
import { buildSliceConfiguration, buildSliceTable, resolveSeriesColors } from '../utils';
import { ChartBase } from './chart-base';

/**
 * A chart of shares of a whole: pie, doughnut and polar area. Every slice is
 * named in the legend, which hides and shows it.
 */
@Directive()
export abstract class SliceChartBase extends ChartBase {
  // Inputs
  /** The slices, in the order they are drawn and listed. */
  public readonly slices = input.required<readonly ChartSlice[]>();

  // State
  /** How the slices are drawn. */
  protected abstract readonly sliceType: chartSliceType;
  /** Slices have no title naming them, so even one is named in the legend. */
  protected override readonly legendMinimum: number = 1;

  // Computed
  /** Each slice's colour. */
  protected readonly colors = computed(() =>
    resolveSeriesColors(this.slices().map((slice) => slice.color)),
  );

  /** The legend's entries, one per slice in order, each in its resolved colour. */
  protected readonly entries = computed<readonly ChartLegendEntry[]>(() => {
    const colors = this.colors();
    return this.slices().map((slice, index) => ({ label: slice.label, color: colors[index] ?? 'neutral' }));
  });

  /** The chart's values as a table for assistive technology. */
  protected readonly table = computed<ChartTable>(() =>
    buildSliceTable(this.slices(), this.config.labels.value, this.drawContext()),
  );

  // Protected methods
  /** The chart's Chart.js configuration, read from its inputs. */
  protected buildConfiguration(theme: ChartTheme, context: ChartDrawContext): ChartConfiguration {
    return buildSliceConfiguration(
      {
        type: this.sliceType,
        slices: this.slices(),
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
