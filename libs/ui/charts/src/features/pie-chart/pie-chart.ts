import { Component } from '@angular/core';
import { ArcElement, Chart, PieController, Tooltip } from 'chart.js';
import { SliceChartBase } from '../../abstract';
import { chartSliceType } from '../../types';

/** A pie chart: each slice's share of the whole as an angle, slices parted by a gap. */
@Component({
  selector: 'tls-pie-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-pie-chart',
  },
})
export class PieChart extends SliceChartBase {
  // State
  /** How this chart draws its slices. */
  protected readonly sliceType: chartSliceType = 'pie';

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(PieController, ArcElement, Tooltip);
  }
}
