import {
  DEFAULT_CONTROLS_HIDE_DELAY,
  DEFAULT_FILL_TOLERANCE,
  DEFAULT_RATE_OPTIONS,
  DEFAULT_SEEK_STEP,
} from './media-player.constants';
import { breakpoint } from '@thalassic/core';
import { VideoPlayerLayout, VideoPlayerLayoutOverride } from './media-player.types';

/** Accessible names and visible copy of the player chrome, overridable for i18n. */
export interface MediaPlayerLabels {
  play: string;
  pause: string;
  replay: string;
  mute: string;
  unmute: string;
  volume: string;
  seek: string;
  /** Joins current and total time in the scrubber's `aria-valuetext`, e.g. "1:23 {timeSeparator} 4:05". */
  timeSeparator: string;
  settings: string;
  captions: string;
  captionsOff: string;
  playbackRate: string;
  quality: string;
  fullscreen: string;
  exitFullscreen: string;
  pictureInPicture: string;
  errorMessage: string;
  retry: string;
}

export interface MediaPlayerConfig {
  seekStep: number;
  rateOptions: number[];
  /**
   * Milliseconds without input after which the video player's controls fade
   * out during playback. `null` keeps them shown throughout.
   */
  controlsHideDelay: number | null;
  preload: 'none' | 'metadata' | 'auto';
  labels: MediaPlayerLabels;
  /** Arrangement of the video player's controls, overridable for one player through its `layout` input. */
  video: VideoPlayerConfig;
}

/**
 * The video player's arrangement at every screen size: the layout it takes by
 * default, and what changes about it on a compact screen.
 */
export interface VideoPlayerConfig extends VideoPlayerLayout {
  /**
   * What changes at or below {@link compactBelow}, applied over the layout by
   * the rules of any override. A narrow screen has no room for every control a
   * wide one shows, and often keeps its scrubber elsewhere.
   */
  compact: VideoPlayerLayoutOverride;
  /**
   * Breakpoint at or below which {@link compact} applies. `null` keeps the one
   * layout at every width. Takes effect only when the app provides the
   * viewport (`provideViewport()`).
   */
  compactBelow: breakpoint | null;
  /**
   * How far the footage may be from the shape of the player's frame and still
   * fill it, losing a sliver along two edges, as a fraction of the frame's
   * shape: `0.03` allows 3%. Footage further off is shown whole, with bars
   * beside it. `0` shows everything whole but footage of exactly the frame's
   * shape.
   */
  fillTolerance: number;
}

/**
 * The arrangement a video player takes when none is configured: the scrubber
 * above one row of controls, playback and volume at its start and the display
 * controls at its end.
 */
export const DEFAULT_VIDEO_PLAYER_LAYOUT: VideoPlayerLayout = {
  /** Inset like the controls it sits above, with a thumb to grab. */
  scrubber: 'above',
  /** One row along the bottom; nothing over the top of the picture. */
  controls: {
    topStart: [],
    topEnd: [],
    center: [],
    /** What is watched and heard: playback, volume, position. */
    bottomStart: ['play', 'volume', 'time'],
    /** How it is shown: playback choices, then the two ways out of the page's frame. */
    bottomEnd: ['settings', 'pictureInPicture', 'fullscreen'],
  },
  /** The player draws its own bars. */
  chrome: null,
};

/**
 * What a video player changes about its layout on a compact screen when
 * nothing else is configured: the arrangement handheld players share. Play
 * stands alone in the centre, where a thumb finds it without looking; settings
 * keep to the top corner; the position and fullscreen sit along the bottom,
 * over a scrubber run along the picture's edge. Volume is left out, a handheld
 * device having keys for it.
 */
export const DEFAULT_COMPACT_VIDEO_PLAYER_LAYOUT: VideoPlayerLayoutOverride = {
  scrubber: 'edge',
  controls: {
    topEnd: ['settings'],
    center: ['play'],
    bottomStart: ['time'],
    bottomEnd: ['fullscreen'],
  },
};

/** The video player's configuration when none is given: one layout at every width. */
export const DEFAULT_VIDEO_PLAYER_CONFIG: VideoPlayerConfig = {
  ...DEFAULT_VIDEO_PLAYER_LAYOUT,
  compact: DEFAULT_COMPACT_VIDEO_PLAYER_LAYOUT,
  /** Off until an app names the width at which its layout turns compact. */
  compactBelow: null,
  fillTolerance: DEFAULT_FILL_TOLERANCE,
};

export const DEFAULT_MEDIA_PLAYER_CONFIG: MediaPlayerConfig = {
  seekStep: DEFAULT_SEEK_STEP,
  rateOptions: DEFAULT_RATE_OPTIONS,
  controlsHideDelay: DEFAULT_CONTROLS_HIDE_DELAY,
  preload: 'metadata',
  labels: {
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    seek: 'Seek',
    timeSeparator: 'of',
    settings: 'Settings',
    captions: 'Captions',
    captionsOff: 'Off',
    playbackRate: 'Speed',
    quality: 'Quality',
    fullscreen: 'Enter fullscreen',
    exitFullscreen: 'Exit fullscreen',
    pictureInPicture: 'Picture in picture',
    errorMessage: 'The media could not be played.',
    retry: 'Retry',
  },
  video: DEFAULT_VIDEO_PLAYER_CONFIG,
};
