/** One bubble: a position and a magnitude its area is drawn in proportion to. */
export interface ChartBubblePoint {
  /** Horizontal position. */
  x: number;
  /** Vertical position. */
  y: number;
  /** The magnitude the bubble's area stands for, a data value rather than pixels. */
  size: number;
}
