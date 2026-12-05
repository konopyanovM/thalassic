/**
 * How much of an overlay's origin can be seen: all of it, part of it, or none of it, judged
 * against every edge that can hide it — the viewport's and those of the scroll containers
 * around it.
 */
export type originVisibility = 'visible' | 'clipped' | 'hidden';

/** The edges of a box in viewport coordinates, as `getBoundingClientRect` reports them. */
export type ViewBounds = Readonly<Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left'>>;

/**
 * Measures how much of `origin` shows through every one of `containers`. Hidden behind any one
 * of them is hidden, since each clips everything inside it.
 */
export function measureOriginVisibility(
  origin: ViewBounds,
  containers: readonly ViewBounds[],
): originVisibility {
  const hidden = containers.some(
    container =>
      origin.bottom <= container.top ||
      origin.top >= container.bottom ||
      origin.right <= container.left ||
      origin.left >= container.right,
  );
  if (hidden) return 'hidden';

  const clipped = containers.some(
    container =>
      origin.top < container.top ||
      origin.bottom > container.bottom ||
      origin.left < container.left ||
      origin.right > container.right,
  );

  return clipped ? 'clipped' : 'visible';
}

/**
 * Whether a scroll has carried an origin out of view, so a panel anchored to it would be left
 * beside nothing. An origin that starts to pass an edge has left view; one already partly cut
 * off when its panel opened — a field half behind an edge that was pressed anyway — has left
 * only once it is gone entirely, so the panel does not close at the first scroll after opening.
 *
 * @example
 * originLeftView('visible', 'visible'); // false
 * originLeftView('visible', 'clipped'); // true  — starts to pass an edge
 * originLeftView('clipped', 'clipped'); // false — was already cut off when it opened
 * originLeftView('clipped', 'hidden');  // true  — gone entirely
 * originLeftView('clipped', 'visible'); // false — scrolled back into view
 */
export function originLeftView(previous: originVisibility, current: originVisibility): boolean {
  if (current === 'hidden') return true;

  return current === 'clipped' && previous === 'visible';
}
