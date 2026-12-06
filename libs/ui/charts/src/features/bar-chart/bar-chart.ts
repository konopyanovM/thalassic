import { booleanAttribute, Component, computed, input } from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { orientation } from '@thalassic/ui';
import { CartesianChartBase } from '../../abstract';
import { chartMark, chartXAxis } from '../../types';

/**
 * A bar chart: each series as bars over named categories, rising from a
 * baseline at zero, side by side or stacked, upright or running sideways. A
 * series may draw as a line, an area or points on the same axes — a target or
 * an average over the bars, never joining their stack.
 */
@Component({
  selector: 'tls-bar-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-bar-chart',
  },
})
export class BarChart extends CartesianChartBase {
  // Inputs
  /** Stacks the bars of each category, so the top of the stack reads as their total. */
  public readonly stacked = input(false, { transform: booleanAttribute });
  /** Which way the bars run from their baseline. */
  public readonly orientation = input<orientation>('vertical');

  // State
  /** The mark this chart's series take unless they name another. */
  protected readonly defaultMark: chartMark = 'bar';
  /** The horizontal axis this chart takes when given none. */
  protected readonly defaultXAxis: chartXAxis = 'category';
  /** A bar's length is its value, so its axis starts at zero. */
  protected readonly defaultBeginAtZero = true;

  // Computed
  /** Whether the chart stacks, as its `stacked` input says. */
  protected override readonly stacks = computed(() => this.stacked());
  /** Which way the bars run, as the `orientation` input says. */
  protected override readonly barOrientation = computed(() => this.orientation());

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(
      BarController,
      BarElement,
      LineController,
      LineElement,
      PointElement,
      CategoryScale,
      LinearScale,
      Filler,
      Tooltip,
    );
  }
}
