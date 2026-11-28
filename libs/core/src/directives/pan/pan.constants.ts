/**
 * Distance in px a pointer must travel before the gesture axis-locks. Below the
 * slop the gesture stays undecided and the browser keeps control (scroll, click).
 */
export const PAN_DEFAULT_THRESHOLD = 10;

/** Width in px of the start zone when `edge` is set. */
export const PAN_DEFAULT_EDGE_SIZE = 24;

/**
 * How far one axis must outweigh the other before the gesture locks onto it. At
 * 1 the larger component always wins, so a 46° drag counts as horizontal; above
 * 1 an ambiguous diagonal stays undecided and the browser keeps the pointer.
 */
export const PAN_DEFAULT_LOCK_RATIO = 1;

/**
 * Duration in ms of the rolling sample window velocity is computed over. A short
 * window makes a slow drag that ends in a fast flick report the flick's velocity
 * rather than averaging it away over the whole gesture.
 */
export const PAN_VELOCITY_WINDOW = 100;

/** Minimum travel in px for a released pan to commit as a swipe. */
export const SWIPE_DEFAULT_MIN_DISTANCE = 48;

/**
 * Minimum dominant-axis release velocity in px/ms for a released pan to commit
 * as a swipe regardless of distance (a flick).
 */
export const SWIPE_DEFAULT_MIN_VELOCITY = 0.4;

/**
 * Share of the distance to the next page a paging drag let go without a flick
 * must have covered to step there. One number for every paged surface, so they
 * all commit at the same point.
 */
export const PAGING_COMMIT_RATIO = 0.2;

/** Release speed in px/ms at which a paging drag steps however short its travel. */
export const PAGING_FLICK_VELOCITY = 0.4;

/**
 * Divisor damping paging-drag travel toward a side with no page behind it, so
 * the end of the run stretches under the finger rather than following it.
 */
export const PAGING_EDGE_RESISTANCE = 4;

/**
 * Fraction of a panel's extent a drag must cover for the release to dismiss
 * rather than snap back. A flick commits regardless of distance, so this only
 * governs slow drags, where releasing past the panel's midpoint would feel
 * late. One number for every drag-dismissable surface, so they all commit at
 * the same point.
 */
export const DRAG_DISMISS_RATIO = 0.4;

/**
 * Pointer types allowed to drag a panel shut. Dragging is a touch idiom; on a
 * mouse the drag would instead fight text selection through the gesture's
 * slop, and a close affordance and Escape already serve that pointer.
 */
export const DRAG_DISMISS_POINTER_TYPES: readonly string[] = ['touch', 'pen'];
