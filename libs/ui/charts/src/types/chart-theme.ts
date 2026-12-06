import { chartResolvedColor } from './chart-resolved-color';

/** The look a chart reads from its theme tokens, resolved to values Chart.js can draw. */
export interface ChartTheme {
  /** The concrete colour a series or slice is drawn in. */
  color: (color: chartResolvedColor) => string;
  /** The same colour as a low wash, for an area's fill. */
  wash: (color: chartResolvedColor) => string;
  /** The surface the chart sits on, for rings and segment gaps. */
  surface: string;
  /** Grid lines. */
  grid: string;
  /** Axis lines. */
  axis: string;
  /** Tick and axis label text. */
  ticks: string;
  /** Tooltip panel. */
  tooltipBackground: string;
  /** Tooltip title text. */
  tooltipColor: string;
  /** Tooltip body text. */
  tooltipSecondaryColor: string;
  /** Tooltip corner radius, in pixels. */
  tooltipRadius: number;
  /** Line width, in pixels. */
  lineWidth: number;
  /** Point radius, in pixels. */
  pointRadius: number;
  /** Bar corner radius, in pixels. */
  barRadius: number;
  /** The largest bubble's radius, in pixels. */
  bubbleMaxRadius: number;
  /** The font every text on the chart is set in. */
  fontFamily: string;
  /** Text size, in pixels. */
  fontSize: number;
}
