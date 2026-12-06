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
import { CartesianChartBase } from '../../abstract';
import { chartMark, chartXAxis } from '../../types';

/**
 * An area chart: each series as a line with the space below it washed in its
 * colour; stacked, each area sits on the one before and the top edge is the
 * total. A series may draw as a line, bars or points on the same axes; a line
 * or points never join the stack.
 */
@Component({
  selector: 'tls-area-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-area-chart',
  },
})
export class AreaChart extends CartesianChartBase {
  // Inputs
  /** Stacks the areas, so the top edge reads as their total. */
  public readonly stacked = input(false, { transform: booleanAttribute });

  // State
  /** The mark this chart's series take unless they name another. */
  protected readonly defaultMark: chartMark = 'area';
  /** The horizontal axis this chart takes when given none. */
  protected readonly defaultXAxis: chartXAxis = 'category';
  /** An area's size is its value, so its axis starts at zero. */
  protected readonly defaultBeginAtZero = true;

  // Computed
  /** Whether the chart stacks, as its `stacked` input says. */
  protected override readonly stacks = computed(() => this.stacked());

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(
      LineController,
      LineElement,
      PointElement,
      BarController,
      BarElement,
      CategoryScale,
      LinearScale,
      Filler,
      Tooltip,
    );
  }
}
