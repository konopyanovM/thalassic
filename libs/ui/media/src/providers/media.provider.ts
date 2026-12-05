import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { breakpoint, deepMerge } from '@thalassic/core';
import { DEFAULT_FILL_TOLERANCE } from '../features/media-player/media-player.constants';
import {
  DEFAULT_COMPACT_VIDEO_PLAYER_LAYOUT,
  DEFAULT_MEDIA_PLAYER_CONFIG,
  DEFAULT_VIDEO_PLAYER_LAYOUT,
  MediaPlayerConfig,
  MediaPlayerLabels,
} from '../features/media-player/media-player.config';
import { MEDIA_PLAYER_CONFIG } from '../features/media-player/media-player.token';
import { AdaptiveVideoPlayerLayoutOverride } from '../features/media-player/media-player.types';
import { resolveVideoPlayerLayout } from '../features/media-player/resolve-video-player-layout';

/**
 * Consumer-facing shape of the video player's configuration: a change to the
 * default layout, what differs on a compact screen, and where compact begins.
 */
export interface VideoPlayerConfigOverride extends AdaptiveVideoPlayerLayoutOverride {
  /** Breakpoint at or below which the compact layout applies; `null`, the default, keeps one layout at every width. */
  compactBelow?: breakpoint | null;
  /** How far footage may be from the frame's shape and still fill it, as a fraction; `0` always shows it whole. */
  fillTolerance?: number;
}

/** Consumer-facing override shape: every field optional, `labels` deep-partial. */
export interface MediaPlayerConfigOverride
  extends Partial<Omit<MediaPlayerConfig, 'labels' | 'video'>> {
  /** Any of the player's labels; the rest keep their defaults. */
  labels?: Partial<MediaPlayerLabels>;
  /**
   * The video player's layout, applied over the default by the layout's own
   * rules. A `compact` layout given here replaces the default compact layout
   * whole.
   */
  video?: VideoPlayerConfigOverride;
}

/**
 * Sets the media players' configuration for the application: what is given
 * replaces the default, labels one by one and the video layout by its own
 * rules (see {@link VideoPlayerLayoutOverride}), and everything left out keeps
 * its default.
 */
export const provideThalassicMediaConfig = (
  config: MediaPlayerConfigOverride = {},
): EnvironmentProviders => {
  // The layout is resolved apart from the rest: a deep merge would combine its
  // controls zone by zone, where an override replaces them whole.
  const { video = {}, ...rest } = config;
  const {
    compact = DEFAULT_COMPACT_VIDEO_PLAYER_LAYOUT,
    compactBelow = null,
    fillTolerance = DEFAULT_FILL_TOLERANCE,
  } = video;

  return makeEnvironmentProviders([
    {
      provide: MEDIA_PLAYER_CONFIG,
      useValue: {
        // `labels` is a deep-partial override; deepMerge merges it recursively, but its
        // `Partial<T>` signature only models a shallow partial, so cast to it.
        ...deepMerge(DEFAULT_MEDIA_PLAYER_CONFIG, rest as Partial<MediaPlayerConfig>),
        video: {
          ...resolveVideoPlayerLayout(DEFAULT_VIDEO_PLAYER_LAYOUT, video),
          compact,
          compactBelow,
          fillTolerance,
        },
      } satisfies MediaPlayerConfig,
    },
  ]);
};
