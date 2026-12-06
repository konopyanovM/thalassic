/** A chart's values as a table, for assistive technology. */
export interface ChartTable {
  /** Column headings, the first naming what each row is. */
  head: string[];
  /** One row per category, moment or slice. */
  rows: ChartTableRow[];
}

/** One row of a chart's table. */
export interface ChartTableRow {
  /** What the row is: a category, a moment, a slice. */
  label: string;
  /** Its value in each column, written as the tooltip writes it; empty where it has none. */
  cells: string[];
}
