import { chartX } from './chart-x';

/** One value of a series, at its place on the horizontal axis. */
export interface ChartPoint {
  /** Where the value sits along the horizontal axis. */
  x: chartX;
  /** The value. */
  y: number;
}
