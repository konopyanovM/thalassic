/** One legend entry as the legend draws it. */
export interface ChartLegendItem {
  /** Its name. */
  label: string;
  /** Its swatch colour, as a CSS value reading the theme token. */
  cssColor: string;
  /** Whether its series or slice is drawn. */
  shown: boolean;
}
