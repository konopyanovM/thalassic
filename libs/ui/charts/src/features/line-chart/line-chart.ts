import { Component } from '@angular/core';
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
 * A line chart: each series as a 2px line through its points, over named
 * categories, numbers, or calendar time. A series may draw as bars, an area or
 * bare points on the same axes.
 */
@Component({
  selector: 'tls-line-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-line-chart',
  },
})
export class LineChart extends CartesianChartBase {
  // State
  /** The mark this chart's series take unless they name another. */
  protected readonly defaultMark: chartMark = 'line';
  /** The horizontal axis this chart takes when given none. */
  protected readonly defaultXAxis: chartXAxis = 'category';
  /** A line reads change, so its axis fits the values rather than reaching down to zero. */
  protected readonly defaultBeginAtZero = false;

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
