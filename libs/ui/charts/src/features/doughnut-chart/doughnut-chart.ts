import { Component } from '@angular/core';
import { ArcElement, Chart, DoughnutController, Tooltip } from 'chart.js';
import { SliceChartBase } from '../../abstract';
import { chartSliceType } from '../../types';

/** A doughnut chart: a pie with its middle open, read by the length of each arc. */
@Component({
  selector: 'tls-doughnut-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-doughnut-chart',
  },
})
export class DoughnutChart extends SliceChartBase {
  // State
  /** How this chart draws its slices. */
  protected readonly sliceType: chartSliceType = 'doughnut';

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(DoughnutController, ArcElement, Tooltip);
  }
}
