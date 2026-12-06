import { ChartDrawContext, ChartTheme } from '../types';

/** A theme with every colour named after what it is, for asserting where each one lands. */
export const TEST_CHART_THEME: ChartTheme = {
  color: (color) => `color:${color}`,
  wash: (color) => `wash:${color}`,
  surface: 'surface',
  grid: 'grid',
  axis: 'axis',
  ticks: 'ticks',
  tooltipBackground: 'tooltip',
  tooltipColor: 'tooltip-ink',
  tooltipSecondaryColor: 'tooltip-secondary',
  tooltipRadius: 8,
  lineWidth: 2,
  pointRadius: 4,
  barRadius: 4,
  bubbleMaxRadius: 20,
  fontFamily: 'Test Sans',
  fontSize: 13,
};

/** A plain drawing context: no animation, left to right, English. */
export const TEST_DRAW_CONTEXT: ChartDrawContext = {
  animates: false,
  rightToLeft: false,
  locale: 'en-US',
  valueFormat: (value) => `${value}`,
};
