import { Component } from '@angular/core';
import { ArcElement, Chart, PolarAreaController, RadialLinearScale, Tooltip } from 'chart.js';
import { SliceChartBase } from '../../abstract';
import { chartSliceType } from '../../types';

/**
 * A polar area chart: slices of equal angle, each reaching out as far as its
 * value on a round scale.
 */
@Component({
  selector: 'tls-polar-area-chart',
  templateUrl: '../../shell/chart.html',
  host: {
    class: 'tls-chart tls-polar-area-chart',
  },
})
export class PolarAreaChart extends SliceChartBase {
  // State
  /** How this chart draws its slices. */
  protected readonly sliceType: chartSliceType = 'polarArea';

  // Constructor
  /** Registers the Chart.js pieces this chart type draws with. */
  constructor() {
    super();
    Chart.register(PolarAreaController, ArcElement, RadialLinearScale, Tooltip);
  }
}
