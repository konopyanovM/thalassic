import { chartResolvedColor } from './chart-resolved-color';

/** One series or slice the legend names. */
export interface ChartLegendEntry {
  /** Its name. */
  label: string;
  /** The colour it is drawn in. */
  color: chartResolvedColor;
}
