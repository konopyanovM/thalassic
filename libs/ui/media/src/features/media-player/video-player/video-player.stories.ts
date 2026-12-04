import { Component, inject } from '@angular/core';
import {
  applicationConfig,
  componentWrapperDecorator,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { provideViewport } from '@thalassic/core';
import { Icon } from '@thalassic/ui';
import { provideThalassicMediaConfig } from '../../../providers';
import { MediaPlayToggle } from '../controls/play-toggle/play-toggle';
import { MediaScrubber } from '../controls/scrubber/scrubber';
import { MediaTimeDisplay } from '../controls/time-display/time-display';
import { MediaController } from '../media-controller';
import { MediaCaptionSource } from '../media-player.types';
import { VideoPlayer } from './video-player';

/** Seconds the story's own control moves the playhead back. */
const REWIND_SECONDS = 10;

/**
 * A control of a consumer's own, drawn in a layout zone beside the player's:
 * it reaches the player through the injected {@link MediaController}, and takes
 * the footprint and plate of the controls around it from the `--tls-media-*`
 * custom properties the theme sets on the player.
 */
@Component({
  selector: 'tls-story-rewind-control',
  imports: [Icon],
  template: `
    <button type="button" class="button" aria-label="Back 10 seconds" (click)="rewind()">
      <tls-icon name="replay" />
    </button>
  `,
  // Plain CSS: an inline style is not run through Sass, so rules stay flat.
  styles: `
    :host {
      display: inline-flex;
      border-radius: var(--tls-media-control-radius);
      background-color: var(--tls-media-plate-color);
    }

    .button {
      width: var(--tls-media-control-size);
      height: var(--tls-media-control-size);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: none;
      border-radius: inherit;
      color: inherit;
      cursor: pointer;
    }

    .tls-icon {
      width: var(--tls-media-icon-size);
      height: var(--tls-media-icon-size);
    }
  `,
})
class StoryRewindControl {
  // Injections
  private readonly _controller = inject(MediaController);

  // Protected methods
  protected rewind(): void {
    this._controller.seekBy(-REWIND_SECONDS);
  }
}

/**
 * A whole chrome of a consumer's own, drawn in place of the player's bars and
 * assembled from the player's control parts. It fills the layer the player
 * gives it and keeps its one row at the bottom; the row takes pointer events
 * back from the layer, which otherwise lets them through to the video.
 */
@Component({
  selector: 'tls-story-chrome',
  imports: [MediaPlayToggle, MediaScrubber, MediaTimeDisplay],
  template: `
    <div class="row">
      <tls-media-play-toggle />
      <tls-media-scrubber class="row__scrubber" />
      <tls-media-time-display />
    </div>
  `,
  // Plain CSS: an inline style is not run through Sass, so rules stay flat.
  styles: `
    :host {
      display: flex;
      align-items: flex-end;
    }

    .row {
      padding: var(--spacing-3);
      display: flex;
      flex: 1 1 0;
      align-items: center;
      gap: var(--spacing-3);
      pointer-events: auto;
    }

    .row__scrubber {
      flex: 1 1 0;
    }
  `,
})
class StoryChrome {}

/**
 * Wikimedia's Big Buck Bunny 720p transcode: true 16:9 (fills the player frame
 * edge-to-edge), a modern VP9 encode, ten minutes long, and an audio track with
 * verified audible content — the trifecta no other stable public sample offers.
 * Rejected alternatives: the W3C Sintel trailer (2.35:1 letterbox baked into
 * the pixels), the W3C bunny movie (2010-era encode that trips a decode error
 * in current Chrome), test-videos.co.uk files (no audio track at all), and
 * MDN's flower clip (its audio track decodes to digital silence).
 */
const BUNNY_MOVIE_SOURCE =
  'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm.720p.vp9.webm';
const BUNNY_POSTER_SOURCE =
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/960px-Big_buck_bunny_poster_big.jpg';
const NOT_FOUND_SOURCE = 'https://media.w3.org/2010/05/bunny/does-not-exist.mp4';

const ENGLISH_CAPTION_TRACK: MediaCaptionSource = {
  src: 'data:text/vtt;charset=utf-8,WEBVTT%0A%0A00:00.000 --> 00:04.000%0AHello',
  srclang: 'en',
  label: 'English',
  default: true,
};

const meta: Meta<VideoPlayer> = {
  component: VideoPlayer,
  title: 'Media/Video Player',
  /**
   * The player fills its container; unconstrained on a wide canvas its 16:9
   * box grows taller than the viewport, so the stories frame it. Layout
   * direction is stamped on the document root exactly as DirectionService does
   * in an app — the theme's RTL overrides and CDK Directionality both read the
   * root, so per-story direction must land there (and reset on story switch).
   */
  decorators: [
    (story, context) => {
      document.documentElement.dir = (context.parameters['direction'] as string) ?? 'ltr';
      return story();
    },
    componentWrapperDecorator(
      (story) => `<div style="max-width: 860px; margin-inline: auto;">${story}</div>`,
    ),
  ],
  args: {
    source: BUNNY_MOVIE_SOURCE,
    title: undefined,
    poster: undefined,
    captions: [],
    autoplay: false,
    loop: false,
    muted: false,
    preload: 'metadata',
    layout: undefined,
    ariaLabel: 'Big Buck Bunny',
  },
  argTypes: {
    preload: {
      control: { type: 'select' },
      options: ['none', 'metadata', 'auto'],
    },
  },
};
export default meta;

type Story = StoryObj<VideoPlayer>;

export const Default: Story = {
  args: {},
};

export const WithPoster: Story = {
  args: {
    poster: BUNNY_POSTER_SOURCE,
  },
};

/** Browsers only honor autoplay when the element is also muted; a rejected unmuted request degrades to poster + play affordance. */
export const MutedAutoplay: Story = {
  args: {
    poster: BUNNY_POSTER_SOURCE,
    autoplay: true,
    muted: true,
  },
};

export const Captions: Story = {
  args: {
    captions: [ENGLISH_CAPTION_TRACK],
  },
};

/** A source that 404s, driving the controller into its `error` state and surfacing the retry panel. */
export const ErrorState: Story = {
  args: {
    source: NOT_FOUND_SOURCE,
  },
};

/**
 * The player in a right-to-left layout, exercising the feature's
 * logical-property styling and direction-resolved pointer math. Direction is
 * applied to the document root (see the meta decorator) — the theme's RTL
 * overrides key on `:root[dir='rtl']` and CDK `Directionality` reads the root,
 * so a wrapper `dir` attribute alone would render a broken half-flipped state
 * no real app produces.
 */
export const RTL: Story = {
  parameters: { direction: 'rtl' },
};

/** The scrubber flush along the picture's bottom edge, beneath the controls. */
export const EdgeScrubber: Story = {
  args: {
    layout: { scrubber: 'edge' },
  },
};

/** Controls spread over the zones: settings alone in the top corner, the rest along the bottom. */
export const SettingsInTopCorner: Story = {
  args: {
    layout: {
      scrubber: 'edge',
      controls: {
        topEnd: ['settings'],
        bottomStart: ['play', 'volume', 'time'],
        bottomEnd: ['pictureInPicture', 'fullscreen'],
      },
    },
  },
};

/** A zone holding a consumer's own component between two of the player's controls. */
export const OwnControlInZone: Story = {
  args: {
    layout: {
      controls: {
        bottomStart: ['play', StoryRewindControl, 'volume', 'time'],
        bottomEnd: ['settings', 'pictureInPicture', 'fullscreen'],
      },
    },
  },
};

/** The player's bars replaced by a consumer's chrome component, built from the exported control parts. */
export const OwnChrome: Story = {
  args: {
    layout: { chrome: StoryChrome },
  },
};

/**
 * One layout on a wide viewport and another at or below `sm`: the scrubber
 * above every control when there is room, and along the edge beneath the few a
 * narrow row holds. Narrow the viewport past the breakpoint to watch the player
 * change over.
 */
export const CompactLayout: Story = {
  decorators: [
    applicationConfig({
      providers: [
        provideViewport(),
        provideThalassicMediaConfig({
          video: {
            compact: {
              scrubber: 'edge',
              controls: {
                bottomStart: ['play', 'volume', 'time'],
                bottomEnd: ['settings', 'fullscreen'],
              },
            },
            compactBelow: 'sm',
          },
        }),
      ],
    }),
  ],
};
