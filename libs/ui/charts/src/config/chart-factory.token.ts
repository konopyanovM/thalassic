import { InjectionToken } from '@angular/core';
import { Chart, ChartConfiguration } from 'chart.js';
import { ChartHandle } from './chart-handle';

/** Draws a chart on a canvas; replaceable so a test can stand in for Chart.js. */
export type chartFactory = (canvas: HTMLCanvasElement, configuration: ChartConfiguration) => ChartHandle;

/** Creates the Chart.js chart behind every kit chart. */
export const CHART_FACTORY = new InjectionToken<chartFactory>('CHART_FACTORY', {
  factory: () => (canvas, configuration) => new Chart(canvas, configuration),
});
