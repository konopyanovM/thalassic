import { chartColor } from './chart-color';

/**
 * A colour a series is actually drawn in: one it was given or a slot it took,
 * or the neutral colour of a series the palette has no slot left for.
 */
export type chartResolvedColor = chartColor | 'neutral';
