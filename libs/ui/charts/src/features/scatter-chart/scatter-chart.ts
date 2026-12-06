import { Component } from '@angular/core';
import { CategoryScale, Chart, LinearScale, PointElement, ScatterController, Tooltip } from 'chart.js';
import { CartesianChartBase } from '../../abstract';
import { chartMark, chartXAxis } from '../../types';

/**
 * A scatter chart: each series as points placed by two numbers, to show how
 * one measure moves with another. Every pair of series is compared, so it reads
 * best with three series at most.
 */
@Component({
  selector: 'tls-scatter-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-scatter-chart',
  },
})
export class ScatterChart extends CartesianChartBase {
  // State
  /** The mark this chart's series take unless they name another. */
  protected readonly defaultMark: chartMark = 'point';
  /** The horizontal axis this chart takes when given none. */
  protected readonly defaultXAxis: chartXAxis = 'linear';
  /** Points read against each other, so the axis fits the values. */
  protected readonly defaultBeginAtZero = false;
  /** Every series is points; a scatter chart combines no other marks. */
  protected override readonly takesMarks = false;

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(ScatterController, PointElement, CategoryScale, LinearScale, Tooltip);
  }
}
