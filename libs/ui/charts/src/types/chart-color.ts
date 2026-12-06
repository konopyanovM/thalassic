import { color } from '@thalassic/ui';
import { chartSeriesSlot } from './chart-series-slot';

/**
 * The colour a series or a slice is drawn in: a categorical slot, kept by the
 * entity it names so filtering others never repaints it, or a kit colour role
 * — the usual choice for a chart of a single series.
 */
export type chartColor = color | chartSeriesSlot;
