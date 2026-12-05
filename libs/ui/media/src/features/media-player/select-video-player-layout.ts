import { VideoPlayerConfig } from './media-player.config';
import { AdaptiveVideoPlayerLayoutOverride, VideoPlayerLayout } from './media-player.types';
import { resolveVideoPlayerLayout } from './resolve-video-player-layout';

/**
 * The layout one video player draws, from the configuration, the player's own
 * override and whether the screen is compact. Each later source overrides the
 * earlier ones, by the rules of {@link resolveVideoPlayerLayout}: the
 * configured layout, then the configured compact layout, then the player's
 * override, then the player's compact override. Both compact sources are left
 * out on a screen that is not compact. A player's own override therefore
 * outranks the app-wide compact layout: what is said about one player is more
 * specific than what is said about every player on a narrow screen.
 *
 * @example
 * const config = {
 *   scrubber: 'above',
 *   controls: { topStart: [], topEnd: [], center: [], bottomStart: ['play', 'volume'], bottomEnd: ['fullscreen'] },
 *   chrome: null,
 *   compact: { scrubber: 'edge', controls: { bottomStart: ['play'] } },
 *   compactBelow: 'sm',
 * };
 *
 * selectVideoPlayerLayout(config, undefined, false).scrubber;              // 'above'
 * selectVideoPlayerLayout(config, undefined, true).scrubber;               // 'edge'
 * selectVideoPlayerLayout(config, undefined, true).controls.bottomEnd;     // []  compact controls replace the wide ones whole
 * selectVideoPlayerLayout(config, { scrubber: 'above' }, true).scrubber;   // 'above'  the player's override outranks the compact layout
 * selectVideoPlayerLayout(config, { compact: { controls: { bottomStart: ['time'] } } }, true)
 *   .controls.bottomStart;                                                 // ['time']  the player's compact override comes last
 */
export const selectVideoPlayerLayout = (
  config: VideoPlayerConfig,
  override: AdaptiveVideoPlayerLayoutOverride | undefined,
  compact: boolean,
): VideoPlayerLayout => {
  if (!compact) return resolveVideoPlayerLayout(config, override);

  const configured = resolveVideoPlayerLayout(config, config.compact);
  if (!override) return configured;

  return resolveVideoPlayerLayout(resolveVideoPlayerLayout(configured, override), override.compact);
};
