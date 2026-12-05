import { InputModalityDetector } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { Component, inject, signal } from '@angular/core';
import { ViewportService } from '@thalassic/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  DEFAULT_MEDIA_PLAYER_CONFIG,
  DEFAULT_VIDEO_PLAYER_CONFIG,
  MediaPlayerConfig,
} from '../media-player.config';
import { MEDIA_PLAYER_CONFIG } from '../media-player.token';
import { AdaptiveVideoPlayerLayoutOverride, MediaCaptionSource } from '../media-player.types';
import { MediaChromeController } from '../media-chrome-controller';
import { FullscreenController } from '../fullscreen-controller';
import { MediaPlayToggle, MediaScrubber } from '../index';
import { MediaController } from '../media-controller';
import { patchTextTracksEventTarget } from '../text-tracks-event-target.spec-helper';
import { VideoPlayer } from './video-player';

@Component({
  imports: [VideoPlayer],
  template: '<tls-video-player [source]="source()" [captions]="captions" />',
})
class VideoPlayerHost {
  public readonly source = signal('movie.mp4');
  protected readonly captions: MediaCaptionSource[] = [
    { src: 'en.vtt', srclang: 'en', label: 'English', default: true },
  ];
}

let restoreTextTracks: () => void;

/**
 * jsdom implements no media playback: HTMLMediaElement.prototype.play logs a
 * "not implemented" warning and returns undefined rather than a Promise,
 * which breaks MediaController.togglePlay's `.catch` on the result. Stub it
 * with a resolved Promise for the duration of this file, standing in for a
 * real browser's playback promise.
 */
let originalPlay: typeof HTMLMediaElement.prototype.play;

beforeAll(() => {
  restoreTextTracks = patchTextTracksEventTarget().restore;
  originalPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = () => Promise.resolve();
});

afterAll(() => {
  restoreTextTracks();
  HTMLMediaElement.prototype.play = originalPlay;
});

const setup = async (): Promise<ComponentFixture<VideoPlayerHost>> => {
  const fixture = TestBed.createComponent(VideoPlayerHost);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

@Component({
  imports: [VideoPlayer],
  template: '<tls-video-player [source]="source()" poster="poster.jpg" />',
})
class PosterHost {
  public readonly source = signal('movie.mp4');
}

@Component({
  imports: [VideoPlayer],
  template: '<tls-video-player source="movie.mp4" [layout]="layout()" />',
})
class LayoutHost {
  public readonly layout = signal<AdaptiveVideoPlayerLayoutOverride | undefined>(undefined);
}

@Component({ selector: 'tls-own-control', template: '' })
class OwnControl {
  public readonly controller = inject(MediaController);
}

@Component({
  selector: 'tls-own-chrome',
  imports: [MediaPlayToggle, MediaScrubber],
  template: '<tls-media-play-toggle /><tls-media-scrubber />',
})
class OwnChrome {
  public readonly controller = inject(MediaController);
  public readonly fullscreenController = inject(FullscreenController);
  public readonly chromeController = inject(MediaChromeController);
}

/** Counts its own constructions, which a control that is kept rather than rebuilt goes through once. */
@Component({ selector: 'tls-counted-control', template: '' })
class CountedControl {
  public static constructions = 0;

  constructor() {
    CountedControl.constructions += 1;
  }
}

/** Renders a player under the given layout override, set before its first render. */
const setupLayout = async (
  layout: AdaptiveVideoPlayerLayoutOverride | undefined,
): Promise<ComponentFixture<LayoutHost>> => {
  const fixture = TestBed.createComponent(LayoutHost);
  fixture.componentInstance.layout.set(layout);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
};

/** Tag names of the control hosts directly inside a bar or row, in DOM order, its spacer left out. */
const controlTags = (container: Element | null): string[] => {
  if (container === null) throw new Error('container not found');
  return Array.from(container.children)
    .filter(child => !child.classList.contains('bar__spacer'))
    .map(child => child.tagName.toLowerCase());
};

/** Index of a bar's or row's spacer among its children: what precedes it sits at the start, what follows at the end. */
const spacerIndex = (container: Element | null): number => {
  if (container === null) throw new Error('container not found');
  return Array.from(container.children).findIndex(child =>
    child.classList.contains('bar__spacer'),
  );
};

describe('VideoPlayer', () => {
  it('draws the poster as an image until playback shows a frame, and again for a new source', async () => {
    const fixture = TestBed.createComponent(PosterHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const poster = (): HTMLImageElement | null => fixture.nativeElement.querySelector('img.poster');
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;

    const shown = poster();
    if (shown === null) throw new Error('poster not drawn');
    expect(shown.getAttribute('src')).toBe('poster.jpg');

    // Asked to play, the video may still be fetching its first frame.
    videoElement.dispatchEvent(new Event('play'));
    await fixture.whenStable();
    expect(poster()).not.toBeNull();

    videoElement.dispatchEvent(new Event('playing'));
    await fixture.whenStable();
    expect(poster()).toBeNull();

    videoElement.dispatchEvent(new Event('pause'));
    await fixture.whenStable();
    expect(poster()).toBeNull();

    // Another source empties the element, even mid-playback, and has shown
    // nothing of its own yet.
    fixture.componentInstance.source.set('other.mp4');
    videoElement.dispatchEvent(new Event('emptied'));
    await fixture.whenStable();
    expect(poster()).not.toBeNull();
  });

  it('draws the poster once, leaving the video element without a poster of its own', async () => {
    const fixture = TestBed.createComponent(PosterHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;

    expect(fixture.nativeElement.querySelectorAll('img.poster').length).toBe(1);
    expect(videoElement.hasAttribute('poster')).toBe(false);
  });

  it('gives the poster way to the frame a seek lands on before any play', async () => {
    const fixture = TestBed.createComponent(PosterHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;

    // The test DOM loads no media; the seek is reported as landing on data.
    Object.defineProperty(videoElement, 'readyState', {
      value: HTMLMediaElement.HAVE_CURRENT_DATA,
      configurable: true,
    });
    videoElement.dispatchEvent(new Event('seeked'));
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('img.poster')).toBeNull();
  });

  it('renders track elements from the captions input', async () => {
    const fixture = await setup();
    const tracks = fixture.nativeElement.querySelectorAll('track');

    expect(tracks.length).toBe(1);
    expect(tracks[0].getAttribute('srclang')).toBe('en');
    expect(tracks[0].hasAttribute('default')).toBe(true);
  });

  it('maps player-level keys to controller calls', async () => {
    const fixture = await setup();
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const seekBy = vi.spyOn(controller, 'seekBy');
    const toggle = vi.spyOn(controller, 'togglePlay');
    const root = fixture.nativeElement.querySelector('tls-video-player') as HTMLElement;

    root.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(toggle).toHaveBeenCalled();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(seekBy).toHaveBeenCalledWith(5);
  });

  it('shows the error panel with a retry button in the error state', async () => {
    const fixture = await setup();
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;
    Object.defineProperty(videoElement, 'error', { value: { code: 4 }, configurable: true });

    videoElement.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    const retry = fixture.nativeElement.querySelector('.error__retry');
    expect(retry).toBeTruthy();
  });

  it('keeps controls visible while paused even after the hide delay', async () => {
    vi.useFakeTimers();
    const fixture = await setup();
    const root = fixture.nativeElement.querySelector('tls-video-player') as HTMLElement;

    root.dispatchEvent(new PointerEvent('pointermove'));
    vi.advanceTimersByTime(5000);
    fixture.detectChanges();
    const controls = root.querySelector('.chrome');
    expect(controls).not.toBeNull();
    if (controls === null) throw new Error('controls not found');
    expect(controls.classList.contains('chrome--hidden')).toBe(false);
    vi.useRealTimers();
  });

  it('arms the auto-hide timer once playback starts, with no pointer movement needed', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement.querySelector('tls-video-player') as HTMLElement;
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;
    // Focus inside the host would keep controls visible regardless of the timer.
    root.blur();
    vi.useFakeTimers();

    videoElement.dispatchEvent(new Event('play'));
    videoElement.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    vi.advanceTimersByTime(5000);
    fixture.detectChanges();

    const controls = root.querySelector('.chrome');
    expect(controls).not.toBeNull();
    if (controls === null) throw new Error('controls not found');
    expect(controls.classList.contains('chrome--hidden')).toBe(true);
    vi.useRealTimers();
  });

  it('keeps the controls shown during playback while a control holds the chrome', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement.querySelector('tls-video-player') as HTMLElement;
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;
    const chrome = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaChromeController);
    // Focus inside the host would keep controls visible regardless of the hold.
    root.blur();
    vi.useFakeTimers();

    const release = chrome.hold();
    videoElement.dispatchEvent(new Event('play'));
    videoElement.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    vi.advanceTimersByTime(5000);
    fixture.detectChanges();
    expect(root.classList.contains('tls-video-player--controls-hidden')).toBe(false);

    release();
    fixture.detectChanges();
    expect(root.classList.contains('tls-video-player--controls-hidden')).toBe(true);
    vi.useRealTimers();
  });

  it('hides the controls during playback when the settings control has nothing to offer', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MEDIA_PLAYER_CONFIG,
          useValue: {
            ...DEFAULT_MEDIA_PLAYER_CONFIG,
            // A single rate and no captions leave the settings control with nothing to offer.
            rateOptions: [1],
          } satisfies MediaPlayerConfig,
        },
      ],
    });
    const fixture = TestBed.createComponent(PosterHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement.querySelector('tls-video-player') as HTMLElement;
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;
    root.blur();
    vi.useFakeTimers();

    videoElement.dispatchEvent(new Event('play'));
    videoElement.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    vi.advanceTimersByTime(5000);
    fixture.detectChanges();

    expect(root.classList.contains('tls-video-player--controls-hidden')).toBe(true);
    vi.useRealTimers();
  });

  it('draws no top bar for picture in picture alone where the browser lacks it', async () => {
    // This block declares no picture-in-picture support, as the test DOM has none.
    const fixture = await setupLayout({ controls: { topEnd: ['pictureInPicture'] } });
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('.bar--top')).toBeNull();
    expect(root.querySelector('tls-media-picture-in-picture-toggle')).toBeNull();
  });

  it('shows an accumulating seek-feedback badge that clears after its window', async () => {
    const fixture = await setup();
    const root = fixture.nativeElement.querySelector('tls-video-player') as HTMLElement;
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;
    // Seeks clamp into [0, duration]; give the timeline room to accumulate.
    Object.defineProperty(videoElement, 'duration', { value: 300, configurable: true });
    videoElement.dispatchEvent(new Event('durationchange'));
    vi.useFakeTimers();

    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();

    const badge = root.querySelector('.seek-feedback');
    expect(badge).not.toBeNull();
    if (badge === null) throw new Error('badge not found');
    expect(badge.textContent).toContain('+10s');

    // An opposite-direction press restarts the count from its own step.
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    const restartedBadge = root.querySelector('.seek-feedback');
    if (restartedBadge === null) throw new Error('badge not found after direction change');
    expect(restartedBadge.textContent).toContain('−5s');

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(root.querySelector('.seek-feedback')).toBeNull();
    vi.useRealTimers();
  });

  it('reaches the media element when the source input changes after attach', async () => {
    const fixture = await setup();
    const videoElement = fixture.nativeElement.querySelector('video') as HTMLVideoElement;
    expect(videoElement.src).toContain('movie.mp4');

    fixture.componentInstance.source.set('other-movie.mp4');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(videoElement.src).toContain('other-movie.mp4');
  });

  it('flips ArrowRight to a backward seek under RTL', async () => {
    TestBed.inject(Directionality).valueSignal.set('rtl');
    const fixture = await setup();
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const seekBy = vi.spyOn(controller, 'seekBy');
    const root = fixture.nativeElement.querySelector('tls-video-player') as HTMLElement;

    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

    expect(seekBy).toHaveBeenCalledWith(-5);
  });
});

describe('VideoPlayer layout', () => {
  // The test DOM implements neither fullscreen nor picture in picture, and a
  // control whose feature is missing is left out of the layout; both are
  // declared for this block so the controls under test are drawn.
  beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'requestFullscreen', {
      value: () => Promise.resolve(),
      configurable: true,
    });
    Object.defineProperty(HTMLVideoElement.prototype, 'requestPictureInPicture', {
      value: () => Promise.resolve(),
      configurable: true,
    });
  });

  afterAll(() => {
    Reflect.deleteProperty(HTMLElement.prototype, 'requestFullscreen');
    Reflect.deleteProperty(HTMLVideoElement.prototype, 'requestPictureInPicture');
  });

  it('draws the default layout as one row of controls under the scrubber', async () => {
    const fixture = await setupLayout(undefined);
    const root = fixture.nativeElement as HTMLElement;
    const bottom = root.querySelector('.bar--bottom');
    const row = root.querySelector('.bar__row');

    expect(root.querySelector('.bar--top')).toBeNull();
    expect(controlTags(bottom)).toEqual(['tls-media-scrubber', 'div']);
    expect(controlTags(row)).toEqual([
      'tls-media-play-toggle',
      'tls-media-volume-control',
      'tls-media-time-display',
      'tls-media-settings-menu',
      'tls-media-picture-in-picture-toggle',
      'tls-media-fullscreen-toggle',
    ]);
    expect(spacerIndex(row)).toBe(3);
  });

  it('places controls in the zones the layout input names', async () => {
    const fixture = await setupLayout({
      controls: { topEnd: ['settings'], bottomStart: ['play'] },
    });
    const root = fixture.nativeElement as HTMLElement;
    const top = root.querySelector('.bar--top');
    const row = root.querySelector('.bar__row');

    expect(controlTags(top)).toEqual(['tls-media-settings-menu']);
    expect(spacerIndex(top)).toBe(0);
    expect(controlTags(row)).toEqual(['tls-media-play-toggle']);
    expect(spacerIndex(row)).toBe(1);
  });

  it('takes its layout from the config when the input is unset, and from the input over the config', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MEDIA_PLAYER_CONFIG,
          useValue: {
            ...DEFAULT_MEDIA_PLAYER_CONFIG,
            video: {
              ...DEFAULT_VIDEO_PLAYER_CONFIG,
              controls: { topStart: ['time'], topEnd: [], center: [], bottomStart: [], bottomEnd: [] },
            },
          } satisfies MediaPlayerConfig,
        },
      ],
    });
    const fixture = await setupLayout(undefined);
    const root = fixture.nativeElement as HTMLElement;

    expect(controlTags(root.querySelector('.bar--top'))).toEqual(['tls-media-time-display']);
    expect(root.querySelector('.bar__row')).toBeNull();

    fixture.componentInstance.layout.set({ controls: { bottomStart: ['play'] } });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(root.querySelector('.bar--top')).toBeNull();
    expect(controlTags(root.querySelector('.bar__row'))).toEqual(['tls-media-play-toggle']);
  });

  it("draws an app's component in a zone and gives it the player's controller", async () => {
    const fixture = await setupLayout({ controls: { bottomEnd: [OwnControl, 'fullscreen'] } });
    const root = fixture.nativeElement as HTMLElement;
    const player = fixture.debugElement.query(By.directive(VideoPlayer));
    const ownControl = fixture.debugElement.query(By.directive(OwnControl));

    expect(controlTags(root.querySelector('.bar__row'))).toEqual([
      'tls-own-control',
      'tls-media-fullscreen-toggle',
    ]);
    expect((ownControl.componentInstance as OwnControl).controller).toBe(
      player.injector.get(MediaController),
    );
  });

  it('builds a component once when a control placed before it only becomes available after the first render', async () => {
    CountedControl.constructions = 0;
    // Fullscreen support is detected when the player attaches to its video,
    // after the first render, so the fullscreen control arrives second.
    const fixture = await setupLayout({ controls: { bottomEnd: ['fullscreen', CountedControl] } });
    const root = fixture.nativeElement as HTMLElement;

    expect(controlTags(root.querySelector('.bar__row'))).toEqual([
      'tls-media-fullscreen-toggle',
      'tls-counted-control',
    ]);
    expect(CountedControl.constructions).toBe(1);
  });

  it('draws no top bar when its only control has nothing to offer', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MEDIA_PLAYER_CONFIG,
          useValue: {
            ...DEFAULT_MEDIA_PLAYER_CONFIG,
            // A single rate and no captions leave the settings control with nothing to offer.
            rateOptions: [1],
          } satisfies MediaPlayerConfig,
        },
      ],
    });
    const fixture = await setupLayout({ controls: { topEnd: ['settings'], bottomStart: ['play'] } });
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('.bar--top')).toBeNull();
    expect(root.querySelector('tls-media-settings-menu')).toBeNull();
  });

  it('runs the scrubber along the bottom edge, after the controls, when the layout asks', async () => {
    const fixture = await setupLayout({ scrubber: 'edge' });
    const root = fixture.nativeElement as HTMLElement;
    const bottom = root.querySelector('.bar--bottom');
    if (bottom === null) throw new Error('bottom bar not found');
    const scrubber = bottom.querySelector('tls-media-scrubber');
    if (scrubber === null) throw new Error('scrubber not found');

    expect(bottom.classList).toContain('bar--edge');
    expect(controlTags(bottom)).toEqual(['div', 'tls-media-scrubber']);
    expect(scrubber.classList).toContain('tls-media-scrubber--edge');
  });

  it('keeps the scrubber inset above the controls unless the layout asks for the edge', async () => {
    const fixture = await setupLayout(undefined);
    const root = fixture.nativeElement as HTMLElement;
    const bottom = root.querySelector('.bar--bottom');
    if (bottom === null) throw new Error('bottom bar not found');
    const scrubber = bottom.querySelector('tls-media-scrubber');
    if (scrubber === null) throw new Error('scrubber not found');

    expect(bottom.classList).not.toContain('bar--edge');
    expect(scrubber.classList).not.toContain('tls-media-scrubber--edge');
  });

  it('draws the centre zone’s controls over the picture, apart from the bars', async () => {
    const fixture = await setupLayout({ controls: { center: ['play'], bottomStart: ['time'] } });
    const root = fixture.nativeElement as HTMLElement;
    const center = root.querySelector('.chrome > .center');

    expect(controlTags(center)).toEqual(['tls-media-play-toggle']);
    expect(controlTags(root.querySelector('.bar__row'))).toEqual(['tls-media-time-display']);
  });

  it('takes the centre controls away while the picture’s middle holds the spinner or the error panel', async () => {
    const fixture = await setupLayout({ controls: { center: ['play'] } });
    const root = fixture.nativeElement as HTMLElement;
    const video = root.querySelector('video') as HTMLVideoElement;
    expect(root.querySelector('.center')).not.toBeNull();

    video.dispatchEvent(new Event('waiting'));
    fixture.detectChanges();
    expect(root.querySelector('.center')).toBeNull();

    video.dispatchEvent(new Event('canplay'));
    fixture.detectChanges();
    expect(root.querySelector('.center')).not.toBeNull();

    Object.defineProperty(video, 'error', { value: { code: 4 }, configurable: true });
    video.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(root.querySelector('.center')).toBeNull();
    expect(root.querySelector('.error__retry')).not.toBeNull();
  });

  it('draws no centre group for a layout with nothing in the centre', async () => {
    const fixture = await setupLayout(undefined);

    expect((fixture.nativeElement as HTMLElement).querySelector('.center')).toBeNull();
  });

  it('keeps the picture in a layer of its own, apart from the controls drawn over it', async () => {
    const fixture = await setupLayout(undefined);
    const root = fixture.nativeElement as HTMLElement;
    const picture = root.querySelector('tls-video-player > .picture');
    if (picture === null) throw new Error('picture layer not found');

    expect(picture.querySelector('video')).not.toBeNull();
    expect(picture.querySelector('.chrome')).toBeNull();
    expect(root.querySelector('tls-video-player > .chrome')).not.toBeNull();
  });

  it('draws a control named twice in both places', async () => {
    const fixture = await setupLayout({ controls: { topEnd: ['play'], bottomStart: ['play', 'play'] } });
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelectorAll('tls-media-play-toggle').length).toBe(3);
  });

  it('keeps its scrubber and its keyboard shortcuts with every zone empty', async () => {
    const fixture = await setupLayout({ controls: {} });
    const root = fixture.nativeElement as HTMLElement;
    const player = root.querySelector('tls-video-player') as HTMLElement;
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');

    expect(root.querySelector('.bar--top')).toBeNull();
    expect(root.querySelector('.bar__row')).toBeNull();
    expect(controlTags(root.querySelector('.bar--bottom'))).toEqual(['tls-media-scrubber']);

    player.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', bubbles: true }));
    expect(toggle).toHaveBeenCalled();
  });

  it("draws the layout's chrome component in place of the bars", async () => {
    const fixture = await setupLayout({ chrome: OwnChrome });
    const root = fixture.nativeElement as HTMLElement;
    const chrome = root.querySelector('.chrome');
    if (chrome === null) throw new Error('chrome layer not found');

    expect(controlTags(chrome)).toEqual(['tls-own-chrome']);
    expect(chrome.classList).toContain('chrome--own');
    expect(root.querySelector('.bar')).toBeNull();
    expect(root.querySelectorAll('tls-media-scrubber').length).toBe(1);
    expect(root.querySelector('tls-own-chrome tls-media-scrubber')).not.toBeNull();
  });

  it("gives the chrome component the player's three controllers", async () => {
    const fixture = await setupLayout({ chrome: OwnChrome });
    const injector = fixture.debugElement.query(By.directive(VideoPlayer)).injector;
    const ownChrome = fixture.debugElement.query(By.directive(OwnChrome))
      .componentInstance as OwnChrome;

    expect(ownChrome.controller).toBe(injector.get(MediaController));
    expect(ownChrome.fullscreenController).toBe(injector.get(FullscreenController));
    expect(ownChrome.chromeController).toBe(injector.get(MediaChromeController));
  });

  it('returns to the bars when the chrome component is taken away', async () => {
    const fixture = await setupLayout({ chrome: OwnChrome });
    const root = fixture.nativeElement as HTMLElement;

    fixture.componentInstance.layout.set({ chrome: null });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(root.querySelector('tls-own-chrome')).toBeNull();
    expect((root.querySelector('.chrome') as HTMLElement).classList).not.toContain('chrome--own');
    expect(root.querySelector('.bar--bottom')).not.toBeNull();
  });

  it('hides and holds an own chrome as it does the bars', async () => {
    const fixture = await setupLayout({ chrome: OwnChrome });
    const root = fixture.nativeElement as HTMLElement;
    const player = root.querySelector('tls-video-player') as HTMLElement;
    const layer = root.querySelector('.chrome') as HTMLElement;
    const videoElement = root.querySelector('video') as HTMLVideoElement;
    const ownChrome = fixture.debugElement.query(By.directive(OwnChrome))
      .componentInstance as OwnChrome;
    // Focus inside the host would keep the chrome shown regardless of the timer.
    player.blur();
    vi.useFakeTimers();

    videoElement.dispatchEvent(new Event('play'));
    videoElement.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    vi.advanceTimersByTime(5000);
    fixture.detectChanges();
    expect(layer.classList).toContain('chrome--hidden');

    const release = ownChrome.chromeController.hold();
    fixture.detectChanges();
    expect(layer.classList).not.toContain('chrome--hidden');

    release();
    vi.useRealTimers();
  });
});

describe('VideoPlayer compact layout', () => {
  /** Stands in for every `isBelow` query, since the test DOM cannot resize its viewport. */
  const below = signal(false);

  /** Configures the compact breakpoint and, unless told otherwise, a viewport reporting `below`. */
  const configure = (compactBelow: 'sm' | null, withViewport = true): void => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MEDIA_PLAYER_CONFIG,
          useValue: {
            ...DEFAULT_MEDIA_PLAYER_CONFIG,
            video: {
              ...DEFAULT_VIDEO_PLAYER_CONFIG,
              compact: { controls: { bottomStart: ['play', 'time'], bottomEnd: ['settings'] } },
              compactBelow,
            },
          } satisfies MediaPlayerConfig,
        },
        ...(withViewport
          ? [{ provide: ViewportService, useValue: { isBelow: () => below } }]
          : []),
      ],
    });
  };

  const rowTags = (fixture: ComponentFixture<LayoutHost>): string[] =>
    controlTags((fixture.nativeElement as HTMLElement).querySelector('.bar__row'));

  const WIDE_ROW = ['tls-media-play-toggle', 'tls-media-volume-control', 'tls-media-time-display', 'tls-media-settings-menu'];
  const COMPACT_ROW = ['tls-media-play-toggle', 'tls-media-time-display', 'tls-media-settings-menu'];

  beforeEach(() => below.set(false));

  it('draws the wide layout above the compact breakpoint', async () => {
    configure('sm');
    const fixture = await setupLayout(undefined);

    expect(rowTags(fixture)).toEqual(WIDE_ROW);
  });

  it('draws the compact layout at or below the breakpoint, and switches as the viewport crosses it', async () => {
    configure('sm');
    below.set(true);
    const fixture = await setupLayout(undefined);
    expect(rowTags(fixture)).toEqual(COMPACT_ROW);

    below.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(rowTags(fixture)).toEqual(WIDE_ROW);
  });

  it('marks itself compact only while the compact layout applies, so a theme can tell the two apart', async () => {
    configure('sm');
    below.set(true);
    const fixture = await setupLayout(undefined);
    const player = (fixture.nativeElement as HTMLElement).querySelector(
      'tls-video-player',
    ) as HTMLElement;
    expect(player.classList).toContain('tls-video-player--compact');

    below.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(player.classList).not.toContain('tls-video-player--compact');
  });

  it('keeps the wide layout on a narrow viewport while no breakpoint is configured', async () => {
    configure(null);
    below.set(true);
    const fixture = await setupLayout(undefined);

    expect(rowTags(fixture)).toEqual(WIDE_ROW);
  });

  it('keeps the wide layout where the app provides no viewport', async () => {
    configure('sm', false);
    const fixture = await setupLayout(undefined);

    expect(rowTags(fixture)).toEqual(WIDE_ROW);
  });

  it("applies a player's own compact override on a compact viewport", async () => {
    configure('sm');
    below.set(true);
    const fixture = await setupLayout({ compact: { scrubber: 'edge', controls: { bottomStart: ['play'] } } });
    const bottom = (fixture.nativeElement as HTMLElement).querySelector('.bar--bottom');
    if (bottom === null) throw new Error('bottom bar not found');

    expect(rowTags(fixture)).toEqual(['tls-media-play-toggle']);
    expect(bottom.classList).toContain('bar--edge');
  });
});

describe('VideoPlayer controls auto-hide', () => {
  /** Past the default hide delay, in milliseconds. */
  const PAST_DELAY = 5000;

  /** Says which kind of input the player is to take the latest one for. */
  const lastInput = (modality: 'keyboard' | 'mouse' | 'touch'): void => {
    vi.spyOn(TestBed.inject(InputModalityDetector), 'mostRecentModality', 'get').mockReturnValue(
      modality,
    );
  };

  const parts = (
    fixture: ComponentFixture<unknown>,
  ): { player: HTMLElement; video: HTMLVideoElement; chrome: HTMLElement } => {
    const root = fixture.nativeElement as HTMLElement;
    return {
      player: root.querySelector('tls-video-player') as HTMLElement,
      video: root.querySelector('video') as HTMLVideoElement,
      chrome: root.querySelector('.chrome') as HTMLElement,
    };
  };

  const startPlayback = (fixture: ComponentFixture<unknown>): void => {
    const { video } = parts(fixture);
    video.dispatchEvent(new Event('play'));
    video.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
  };

  const hidden = (fixture: ComponentFixture<unknown>): boolean => {
    fixture.detectChanges();
    return parts(fixture).player.classList.contains('tls-video-player--controls-hidden');
  };

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('hides the controls during playback though a press left focus in the player', async () => {
    const fixture = await setupLayout(undefined);
    lastInput('mouse');
    parts(fixture).player.focus();
    startPlayback(fixture);

    vi.advanceTimersByTime(PAST_DELAY);

    expect(hidden(fixture)).toBe(true);
  });

  it('keeps the controls shown during playback while the keyboard has focus in the player', async () => {
    const fixture = await setupLayout(undefined);
    lastInput('keyboard');
    parts(fixture).player.focus();
    startPlayback(fixture);

    vi.advanceTimersByTime(PAST_DELAY);
    expect(hidden(fixture)).toBe(false);

    parts(fixture).player.blur();
    expect(hidden(fixture)).toBe(true);
  });

  it('hides the controls at once when a mouse leaves the player during playback', async () => {
    const fixture = await setupLayout(undefined);
    const { player } = parts(fixture);
    startPlayback(fixture);
    player.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse' }));
    expect(hidden(fixture)).toBe(false);

    player.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));

    expect(hidden(fixture)).toBe(true);
  });

  it('keeps the controls for the delay after a touch lifts, which also leaves the player', async () => {
    const fixture = await setupLayout(undefined);
    const { player } = parts(fixture);
    startPlayback(fixture);
    player.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));

    player.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'touch' }));
    expect(hidden(fixture)).toBe(false);

    vi.advanceTimersByTime(PAST_DELAY);
    expect(hidden(fixture)).toBe(true);
  });

  it('keeps the controls shown while the pointer rests over them, and hides them after it moves off', async () => {
    const fixture = await setupLayout(undefined);
    const { chrome } = parts(fixture);
    startPlayback(fixture);

    chrome.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
    vi.advanceTimersByTime(PAST_DELAY);
    expect(hidden(fixture)).toBe(false);

    chrome.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
    vi.advanceTimersByTime(PAST_DELAY);
    expect(hidden(fixture)).toBe(true);
  });

  it('brings hidden controls back on a touch of the picture without pausing, and pauses on the next', async () => {
    const fixture = await setupLayout(undefined);
    const { video } = parts(fixture);
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');
    startPlayback(fixture);
    vi.advanceTimersByTime(PAST_DELAY);
    expect(hidden(fixture)).toBe(true);

    video.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    video.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(toggle).not.toHaveBeenCalled();
    expect(hidden(fixture)).toBe(false);

    video.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    video.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('puts shown controls away on a touch of the picture where play sits in the centre, without pausing', async () => {
    const fixture = await setupLayout({ controls: { center: ['play'] } });
    const { video } = parts(fixture);
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');
    startPlayback(fixture);
    expect(hidden(fixture)).toBe(false);

    video.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    video.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(toggle).not.toHaveBeenCalled();
    expect(hidden(fixture)).toBe(true);
  });

  it('plays on a touch of the picture while paused, centre controls or not', async () => {
    const fixture = await setupLayout({ controls: { center: ['play'] } });
    const { video } = parts(fixture);
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');

    video.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    video.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('hands focus to the player when the controls fade from under a control a press left focused', async () => {
    const fixture = await setupLayout(undefined);
    const { player } = parts(fixture);
    const button = player.querySelector('tls-media-play-toggle button') as HTMLButtonElement;
    lastInput('mouse');
    button.focus();
    expect(document.activeElement).toBe(button);
    startPlayback(fixture);

    vi.advanceTimersByTime(PAST_DELAY);

    expect(hidden(fixture)).toBe(true);
    expect(document.activeElement).toBe(player);
  });

  it('leaves focus where it is when the controls fade and it was not among them', async () => {
    const fixture = await setupLayout(undefined);
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    startPlayback(fixture);

    vi.advanceTimersByTime(PAST_DELAY);

    expect(hidden(fixture)).toBe(true);
    expect(document.activeElement).toBe(outside);
    outside.remove();
  });

  it('keeps a touch that brings the controls back from pressing the control that appears under it', async () => {
    const fixture = await setupLayout({ controls: { center: ['play'] } });
    const { player, video } = parts(fixture);
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');
    startPlayback(fixture);
    vi.advanceTimersByTime(PAST_DELAY);
    expect(hidden(fixture)).toBe(true);

    // The touch lands on the picture; by the time its click is delivered the
    // centre control is there to receive it.
    video.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    fixture.detectChanges();
    const button = player.querySelector('.center button') as HTMLButtonElement;
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(toggle).not.toHaveBeenCalled();
    expect(hidden(fixture)).toBe(false);

    // The touch after that one presses what it lands on.
    button.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true }));
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('leaves the browser’s own shortcuts alone', async () => {
    const fixture = await setupLayout(undefined);
    const { player } = parts(fixture);
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');
    const mute = vi.spyOn(controller, 'toggleMute');
    const seekBy = vi.spyOn(controller, 'seekBy');

    for (const init of [
      { key: 'k', metaKey: true },
      { key: 'm', ctrlKey: true },
      { key: 'ArrowLeft', altKey: true },
    ]) {
      const event = new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true });
      player.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }

    expect(toggle).not.toHaveBeenCalled();
    expect(mute).not.toHaveBeenCalled();
    expect(seekBy).not.toHaveBeenCalled();
  });

  it('answers a letter shortcut whatever its case, as with Caps Lock on', async () => {
    const fixture = await setupLayout(undefined);
    const { player } = parts(fixture);
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');

    player.dispatchEvent(new KeyboardEvent('keydown', { key: 'K', bubbles: true }));

    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('pauses on a mouse click of the picture even while the controls are hidden', async () => {
    const fixture = await setupLayout(undefined);
    const { video } = parts(fixture);
    const controller = fixture.debugElement
      .query(By.directive(VideoPlayer))
      .injector.get(MediaController);
    const toggle = vi.spyOn(controller, 'togglePlay');
    startPlayback(fixture);
    vi.advanceTimersByTime(PAST_DELAY);
    expect(hidden(fixture)).toBe(true);

    video.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', bubbles: true }));
    video.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('never hides the controls where the hide delay is turned off', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MEDIA_PLAYER_CONFIG,
          useValue: {
            ...DEFAULT_MEDIA_PLAYER_CONFIG,
            controlsHideDelay: null,
          } satisfies MediaPlayerConfig,
        },
      ],
    });
    const fixture = await setupLayout(undefined);
    startPlayback(fixture);

    vi.advanceTimersByTime(PAST_DELAY * 4);

    expect(hidden(fixture)).toBe(false);
  });
});

describe('VideoPlayer footage fit', () => {
  /** Reports a size for the picture's frame to every observer the player made, as a resize would. */
  let reportFrame: ((width: number, height: number) => void)[] = [];

  beforeEach(() => {
    reportFrame = [];
    // The test DOM has no ResizeObserver; each one made here is kept so a test
    // can report the frame's size through it.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        public readonly observe = vi.fn();
        public readonly disconnect = vi.fn();

        constructor(callback: (entries: { contentRect: { width: number; height: number } }[]) => void) {
          reportFrame.push((width, height) => callback([{ contentRect: { width, height } }]));
        }
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  /** Gives the frame a size, then the footage one, as the element would report it with its metadata. */
  const shape = (
    fixture: ComponentFixture<unknown>,
    frame: [number, number] | null,
    footage: [number, number] | null,
  ): HTMLVideoElement => {
    const video = (fixture.nativeElement as HTMLElement).querySelector('video') as HTMLVideoElement;
    if (frame) for (const report of reportFrame) report(frame[0], frame[1]);
    if (footage) {
      Object.defineProperty(video, 'videoWidth', { value: footage[0], configurable: true });
      Object.defineProperty(video, 'videoHeight', { value: footage[1], configurable: true });
      video.dispatchEvent(new Event('loadedmetadata'));
    }
    fixture.detectChanges();
    return video;
  };

  it('fills the frame with footage of nearly its shape', async () => {
    const fixture = await setupLayout(undefined);

    const video = shape(fixture, [1600, 900], [1936, 1072]);

    expect(video.classList).toContain('video--fill');
  });

  it('shows footage of another shape whole', async () => {
    const fixture = await setupLayout(undefined);

    const video = shape(fixture, [1600, 900], [640, 480]);

    expect(video.classList).not.toContain('video--fill');
  });

  it('shows the footage whole until both its shape and the frame’s are known', async () => {
    const fixture = await setupLayout(undefined);

    expect(shape(fixture, [1600, 900], null).classList).not.toContain('video--fill');

    TestBed.resetTestingModule();
    const other = await setupLayout(undefined);
    reportFrame = [];
    expect(shape(other, null, [1936, 1072]).classList).not.toContain('video--fill');
  });

  it('fits the footage whole again when the frame takes another shape', async () => {
    const fixture = await setupLayout(undefined);
    const video = shape(fixture, [1600, 900], [1936, 1072]);
    expect(video.classList).toContain('video--fill');

    // A screen the player fills is rarely the footage's shape.
    shape(fixture, [1600, 1000], null);

    expect(video.classList).not.toContain('video--fill');
  });

  /** Renders a player with a poster, gives its frame a size, then reports the poster as loaded at the given size. */
  const loadPoster = async (width: number, height: number): Promise<HTMLImageElement> => {
    const fixture = TestBed.createComponent(PosterHost);
    fixture.detectChanges();
    await fixture.whenStable();
    for (const report of reportFrame) report(1600, 900);
    const poster = (fixture.nativeElement as HTMLElement).querySelector(
      'img.poster',
    ) as HTMLImageElement;
    Object.defineProperty(poster, 'naturalWidth', { value: width, configurable: true });
    Object.defineProperty(poster, 'naturalHeight', { value: height, configurable: true });
    poster.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    return poster;
  };

  it('fills the frame with a poster of nearly its shape, as it does with the footage', async () => {
    const poster = await loadPoster(1936, 1072);

    expect(poster.classList).toContain('poster--fill');
  });

  it('leaves a poster of another shape to the fit it is given', async () => {
    const poster = await loadPoster(800, 800);

    expect(poster.classList).not.toContain('poster--fill');
  });

  it('shows nearly fitting footage whole where no difference is tolerated', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: MEDIA_PLAYER_CONFIG,
          useValue: {
            ...DEFAULT_MEDIA_PLAYER_CONFIG,
            video: { ...DEFAULT_VIDEO_PLAYER_CONFIG, fillTolerance: 0 },
          } satisfies MediaPlayerConfig,
        },
      ],
    });
    const fixture = await setupLayout(undefined);

    const video = shape(fixture, [1600, 900], [1936, 1072]);

    expect(video.classList).not.toContain('video--fill');
  });
});
