/** Half the window a lone moment is shown in: a day around it. */
const HALF_DAY = 43_200_000;

/**
 * Gives a time axis holding a single moment a day around it. Left alone,
 * Chart.js pads equal bounds by a share of the value itself, which for epoch
 * milliseconds spans years.
 */
export function widenSingleMoment(scale: { min: number; max: number }): void {
  if (scale.min !== scale.max) return;

  scale.min -= HALF_DAY;
  scale.max += HALF_DAY;
}
