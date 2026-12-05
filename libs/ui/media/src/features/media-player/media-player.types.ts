import { Type } from '@angular/core';

/**
 * Lifecycle of an attached media element, collapsed to the single state the
 * chrome renders: exactly one of poster, spinner, playing surface, replay
 * affordance, or error panel is showing at a time.
 */
export type mediaState = 'idle' | 'loading' | 'ready' | 'playing' | 'ended' | 'error';

/** One contiguous buffered span of the media timeline, in seconds. */
export interface TimeRange {
  start: number;
  end: number;
}

/** A text track of the media element, projected for the captions menu. */
export interface MediaTextTrack {
  id: string;
  label: string;
  language: string;
  active: boolean;
}

/** A selectable quality rendition reported by a {@link MediaSourceEngine}. */
export interface MediaLevel {
  id: string;
  height: number;
  bitrate: number;
  label: string;
}

/** A captions/subtitles source rendered as a `<track>` element. */
export interface MediaCaptionSource {
  src: string;
  srclang: string;
  label: string;
  default?: boolean;
}

/** A control the video player ships, named for a place in its layout. */
export type videoControlId =
  | 'play'
  | 'volume'
  | 'time'
  | 'settings'
  | 'pictureInPicture'
  | 'fullscreen';

/**
 * One entry of a layout zone: a control the player ships, by its id, or a
 * component drawn in its place. A component is created inside the player, so it
 * injects the player's `MediaController`, `FullscreenController` and
 * `MediaChromeController`.
 */
export type VideoControl = videoControlId | Type<unknown>;

/**
 * A place in the video player that holds controls: a corner, named by block
 * and inline edge, or the `center` of the picture, where controls are drawn
 * larger and stand apart from the bars along its edges.
 */
export type videoControlZone = 'topStart' | 'topEnd' | 'center' | 'bottomStart' | 'bottomEnd';

/**
 * Where the scrubber runs: `above` the bottom controls, inset like them, or
 * along the picture's bottom `edge`, flush with it, beneath the controls, its
 * thumb straddling the edge.
 */
export type videoScrubberPlacement = 'above' | 'edge';

/** Arrangement of the video player's controls over its picture. */
export interface VideoPlayerLayout {
  /** Where the scrubber runs. */
  scrubber: videoScrubberPlacement;
  /** The controls of each zone, in the order they are drawn from the zone's start. */
  controls: Record<videoControlZone, VideoControl[]>;
  /**
   * A component drawn in place of the whole control layer, zones and scrubber
   * included; `null` draws the zones.
   *
   * The component is created inside the player, so it injects the player's
   * `MediaController`, `FullscreenController` and `MediaChromeController`, and
   * the player's control components work inside it as they do in the zones. It
   * fills a layer spanning the picture, which lets presses through to the video
   * beneath: each region the component draws controls in sets
   * `pointer-events: auto` to take them. The player goes on fading the layer
   * out during playback, and keeps its keyboard shortcuts.
   */
  chrome: Type<unknown> | null;
}

/** A change to a {@link VideoPlayerLayout}: whatever is left out keeps the value it overrides. */
export interface VideoPlayerLayoutOverride {
  /** Where the scrubber runs. */
  scrubber?: videoScrubberPlacement;
  /**
   * The controls of each zone. Given at all, it replaces the overridden
   * layout's controls whole, and a zone left out is empty: merged zone by zone,
   * a control moved to another zone would also stay where it was.
   */
  controls?: Partial<Record<videoControlZone, VideoControl[]>>;
  /** A component drawn in place of the whole control layer; `null` returns to the zones. */
  chrome?: Type<unknown> | null;
}

/**
 * A change to a video player layout that also says what differs on a compact
 * screen. The compact part is applied after everything else, and only while
 * the viewport is at or below the configured compact breakpoint.
 */
export interface AdaptiveVideoPlayerLayoutOverride extends VideoPlayerLayoutOverride {
  /** A further change applied on a compact screen, by the same rules as the override itself. */
  compact?: VideoPlayerLayoutOverride;
}
