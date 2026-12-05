import { VideoPlayerLayout, VideoPlayerLayoutOverride } from './media-player.types';

/**
 * Applies an override to a video player layout. The scrubber placement and the
 * chrome component each keep the base's value unless the override names one.
 * Controls are replaced whole rather than merged zone by zone, so a control
 * moved to another zone does not also stay in the zone it came from; a zone
 * the override leaves out is empty.
 *
 * @example
 * resolveVideoPlayerLayout(
 *   {
 *     scrubber: 'above',
 *     controls: {
 *       topStart: [],
 *       topEnd: [],
 *       center: [],
 *       bottomStart: ['play', 'volume', 'time'],
 *       bottomEnd: ['settings', 'pictureInPicture', 'fullscreen'],
 *     },
 *     chrome: null,
 *   },
 *   { controls: { topEnd: ['settings'] } },
 * );
 * // {
 * //   scrubber: 'above',                 // not named: kept
 * //   controls: {
 * //     topStart: [],
 * //     topEnd: ['settings'],
 * //     center: [],
 * //     bottomStart: [],                 // left out of the override: empty
 * //     bottomEnd: [],                   // no second settings control
 * //   },
 * //   chrome: null,                      // not named: kept
 * // }
 */
export const resolveVideoPlayerLayout = (
  base: VideoPlayerLayout,
  override: VideoPlayerLayoutOverride | undefined,
): VideoPlayerLayout => {
  if (!override) return base;

  const { scrubber, controls } = override;

  return {
    scrubber: scrubber ?? base.scrubber,
    controls: controls
      ? {
          topStart: controls.topStart ?? [],
          topEnd: controls.topEnd ?? [],
          center: controls.center ?? [],
          bottomStart: controls.bottomStart ?? [],
          bottomEnd: controls.bottomEnd ?? [],
        }
      : base.controls,
    // `null` is a value of its own here, returning to the zones, so only
    // `undefined` leaves the base's chrome in place.
    chrome: override.chrome === undefined ? base.chrome : override.chrome,
  };
};
