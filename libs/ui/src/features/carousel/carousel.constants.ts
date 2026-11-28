/** Custom property the live drag offset of the track is written to, in px. */
export const CAROUSEL_DRAG_PROPERTY = '--tls-carousel-drag';

/** Pointer travel in px beyond which a press becomes a drag rather than a click. */
export const CAROUSEL_DRAG_START_SLOP = 10;

/**
 * How far horizontal travel must outweigh vertical before the drag locks onto
 * the carousel. Above 1 an ambiguous diagonal stays with the browser, so a page
 * scroll that starts across a slide still scrolls.
 */
export const CAROUSEL_DRAG_LOCK_RATIO = 1.5;

/**
 * Window in ms after a drag within which a click is swallowed as that drag's
 * tail. Self-expiring, so a drag that ends without a click (the pointer left the
 * window) cannot leave a later genuine click suppressed.
 */
export const CAROUSEL_CLICK_SUPPRESSION_WINDOW = 300;
