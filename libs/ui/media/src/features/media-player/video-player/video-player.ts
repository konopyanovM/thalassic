import { InputModalityDetector } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  computed,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  output,
  Signal,
  signal,
  Type,
  viewChild,
} from '@angular/core';
import { ViewportService } from '@thalassic/core';
import { Icon, Loader, systemIcon } from '@thalassic/ui';
import { MediaScrubber } from '../controls/scrubber/scrubber';
import { injectHasMediaSettings } from '../controls/settings-menu/inject-has-media-settings';
import { fillsFrame } from '../fills-frame';
import { FullscreenController } from '../fullscreen-controller';
import { MediaChromeController } from '../media-chrome-controller';
import { MediaController } from '../media-controller';
import { SEEK_FEEDBACK_DURATION, VOLUME_STEP } from '../media-player.constants';
import { MEDIA_PLAYER_CONFIG } from '../media-player.token';
import {
  AdaptiveVideoPlayerLayoutOverride,
  MediaCaptionSource,
  mediaState,
  VideoControl,
  videoControlId,
  videoControlZone,
  VideoPlayerLayout,
} from '../media-player.types';
import { selectVideoPlayerLayout } from '../select-video-player-layout';
import { VIDEO_CONTROL_COMPONENTS } from './video-player.constants';
import { VideoZoneControl } from './video-player.types';

/**
 * Video playback surface assembling the headless {@link MediaController} and
 * {@link FullscreenController} with the feature's control set behind a
 * `role="group"` host. The single place in the feature that owns a `<video>`
 * element, attaches both controllers to it, and maps player-level keyboard
 * shortcuts (space/k play, arrow seek/volume, m mute, f fullscreen, c
 * captions, Home/End) to controller calls.
 *
 * Controls fade out during playback once there has been no input for the
 * configured delay, and at once when a mouse leaves the player. They stay
 * while the pointer rests over them, while the keyboard has focus inside the
 * player, and while a control holds the chrome through the player's
 * {@link MediaChromeController}; a pause brings them back for as long as it
 * lasts. A touch on the picture while they are hidden brings them back
 * without pausing, since a touch has no way of hovering to reveal them first.
 */
@Component({
  selector: 'tls-video-player',
  imports: [Icon, Loader, MediaScrubber, NgComponentOutlet, NgTemplateOutlet],
  templateUrl: './video-player.html',
  styleUrl: './video-player.scss',
  providers: [MediaController, FullscreenController, MediaChromeController],
  host: {
    role: 'group',
    class: 'tls-video-player',
    tabindex: '0',
    '[attr.aria-label]': 'ariaLabel() ?? null',
    '[attr.aria-labelledby]': 'ariaLabelledby() ?? null',
    '[class.tls-video-player--controls-hidden]': 'controlsHidden()',
    '[class.tls-video-player--compact]': 'compact()',
    '(keydown)': 'onKeydown($event)',
    '(pointermove)': 'onPointerActivity()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointerleave)': 'onPointerLeave($event)',
    '(pointercancel)': 'onPointerCancel()',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class VideoPlayer {
  // Injections
  private readonly _controller = inject(MediaController);
  private readonly _fullscreenController = inject(FullscreenController);
  /** Holds taken by controls that must stay reachable keep the chrome from hiding. */
  private readonly _mediaChromeController = inject(MediaChromeController);
  private readonly _config = inject(MEDIA_PLAYER_CONFIG);
  private readonly _directionality = inject(Directionality);
  /** Tells focus the keyboard moved from focus a press left behind. */
  private readonly _inputModalityDetector = inject(InputModalityDetector);
  /**
   * Optional: only apps that call `provideViewport()` register it, and without
   * it the compact layout simply stays off.
   */
  private readonly _viewportService = inject(ViewportService, { optional: true });
  private readonly _host = inject(ElementRef<HTMLElement>);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _document = inject(DOCUMENT);

  // Inputs
  public readonly source: InputSignal<string> = input.required<string>();
  public readonly title: InputSignal<string | undefined> = input<string | undefined>(undefined);
  /**
   * Picture shown over the video until the source first shows a frame. Framed
   * as the video is unless `--tls-video-player-poster-fit` says otherwise
   * (`cover` for a poster of another shape than the footage).
   */
  public readonly poster: InputSignal<string | undefined> = input<string | undefined>(undefined);
  public readonly captions: InputSignal<MediaCaptionSource[]> = input<MediaCaptionSource[]>([]);
  /**
   * Requests playback as soon as the source can play. Browsers only honor
   * autoplay when the element is also muted — an unmuted request is silently
   * rejected, and the rejection is not surfaced as an error; the player falls
   * back to its poster with the ordinary play affordance so the user can start
   * playback (with sound) explicitly.
   */
  public readonly autoplay: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    false,
    { transform: booleanAttribute },
  );
  public readonly loop: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    false,
    { transform: booleanAttribute },
  );
  public readonly muted: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    false,
    { transform: booleanAttribute },
  );
  public readonly preload: InputSignal<'none' | 'metadata' | 'auto'> = input<
    'none' | 'metadata' | 'auto'
  >(this._config.preload);
  /**
   * Arrangement of this player's controls, applied over the configured one: a
   * part left out keeps the configured value, and `controls`, given at all,
   * replaces the configured controls whole. It outranks the configured compact
   * layout, and its own `compact` part says what differs for this player on a
   * compact screen.
   */
  public readonly layout: InputSignal<AdaptiveVideoPlayerLayoutOverride | undefined> = input<
    AdaptiveVideoPlayerLayoutOverride | undefined
  >(undefined);
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly ariaLabelledby = input<string | undefined>(undefined);

  // Outputs
  // eslint-disable-next-line @angular-eslint/no-output-native -- mirrors the native <video> 'ended' event this output relays, which is the clearest name for that meaning.
  public readonly ended = output<void>();
  public readonly playingChange = output<boolean>();

  // State
  private readonly _videoElement = viewChild.required<ElementRef<HTMLVideoElement>>('videoElement');
  /** The layer the footage is framed in, whose shape is what the footage's is compared with. */
  private readonly _picture = viewChild.required<ElementRef<HTMLElement>>('picture');
  /** The frame's shape, its width over its height, as last laid out; null until it has been, or where it has no size. */
  private readonly _frameAspectRatio = signal<number | null>(null);
  /** The poster's own shape, read as it loads; null until then. */
  private readonly _posterAspectRatio = signal<number | null>(null);
  private readonly _pointerIdle = signal(false);
  /**
   * Whether focus is inside the player and the keyboard put it there. Focus a
   * press leaves behind does not count: it would keep the controls over the
   * picture for the whole of a playback started by a click.
   */
  private readonly _keyboardFocusWithin = signal(false);
  /** Whether the pointer is over the controls themselves, where they must not fade out from under it. */
  private readonly _pointerOverControls = signal(false);
  private readonly _attached = signal(false);
  /** Accumulated signed seconds of the in-flight keyboard-seek feedback badge, `null` when hidden. */
  protected readonly seekFeedback = signal<number | null>(null);
  private _hideTimer: ReturnType<typeof setTimeout> | null = null;
  private _seekFeedbackTimer: ReturnType<typeof setTimeout> | null = null;
  private _skipInitialPlayingChange = true;
  /**
   * What the click a touch ends in does in place of playing or pausing: bring
   * hidden controls back, put shown ones away, or nothing of the kind.
   */
  private _touchIntent: 'reveal' | 'dismiss' | null = null;

  protected readonly labels = this._config.labels;

  // Computed
  protected readonly state: Signal<mediaState> = this._controller.state;
  /**
   * The poster drawn over the video until the source shows a frame of its own
   * (`MediaController.hasShownFrame`). An image of its own rather than the
   * media element's `poster` attribute, which a browser fetches late and paints
   * over a black frame meanwhile: an image already in the cache is in view the
   * moment the player is.
   *
   * The media element is given no poster beside it. An engine frames that one
   * by its own rules, which `--tls-video-player-poster-fit` does not reach, and
   * draws it wherever this image is not — for the frames before the image is
   * painted, and in a snapshot taken of the player for a view transition — so
   * a picture of another shape than the footage would be seen to change its
   * framing there.
   */
  protected readonly shownPoster: Signal<string | null> = computed(() => {
    const poster = this.poster();
    if (!poster || this._controller.hasShownFrame()) return null;
    return poster;
  });
  /**
   * Whether the viewport is at or below the configured compact breakpoint,
   * where the compact layout applies. Reflected on the host, so a theme can
   * size what it draws for the smaller arrangement.
   */
  protected readonly compact: Signal<boolean> = computed(() => {
    const compactBelow = this._config.video.compactBelow;
    if (compactBelow === null || !this._viewportService) return false;
    return this._viewportService.isBelow(compactBelow)();
  });
  /**
   * Whether the footage fills its frame, cropped by a sliver, rather than
   * being shown whole: so when its shape is within the configured tolerance of
   * the frame's, which changes with the frame, as when the player fills a
   * screen.
   */
  protected readonly footageFillsFrame: Signal<boolean> = computed(() =>
    fillsFrame(
      this._controller.aspectRatio(),
      this._frameAspectRatio(),
      this._config.video.fillTolerance,
    ),
  );
  /** Whether the poster fills its frame by the rule the footage does, whatever fit it is given otherwise. */
  protected readonly posterFillsFrame: Signal<boolean> = computed(() =>
    fillsFrame(
      this._posterAspectRatio(),
      this._frameAspectRatio(),
      this._config.video.fillTolerance,
    ),
  );
  /** The component drawn in place of the bars and the scrubber, `null` while the layout draws them. */
  protected readonly chrome: Signal<Type<unknown> | null> = computed(() => this._layout().chrome);
  /**
   * The controls each zone draws, in order. A control the player ships is
   * left out while it has nothing to offer, so a bar holding only such controls
   * is known to be empty; a component of the consumer's own is always drawn,
   * what it renders being its own business.
   */
  protected readonly zones: Signal<Record<videoControlZone, VideoZoneControl[]>> = computed(() => {
    const controls = this._layout().controls;
    return {
      topStart: this._zoneControls(controls.topStart),
      topEnd: this._zoneControls(controls.topEnd),
      center: this._zoneControls(controls.center),
      bottomStart: this._zoneControls(controls.bottomStart),
      bottomEnd: this._zoneControls(controls.bottomEnd),
    };
  });
  /** Whether the scrubber runs flush along the picture's bottom edge, beneath the controls. */
  protected readonly scrubberAtEdge: Signal<boolean> = computed(
    () => this._layout().scrubber === 'edge',
  );
  /** Whether either top zone draws a control; without one there is no top bar. */
  protected readonly hasTopControls: Signal<boolean> = computed(() => {
    const zones = this.zones();
    return zones.topStart.length > 0 || zones.topEnd.length > 0;
  });
  /** Whether the centre of the picture draws a control; without one there is no centre group. */
  protected readonly hasCenterControls: Signal<boolean> = computed(
    () => this.zones().center.length > 0,
  );
  /**
   * Whether the centre group is drawn. It gives the middle of the picture up
   * to the spinner while the media loads and to the error panel when it fails:
   * both are drawn there, and under a centre control the panel's retry button
   * could not be pressed.
   */
  protected readonly centerShown: Signal<boolean> = computed(() => {
    if (!this.hasCenterControls()) return false;
    const state = this.state();
    return state !== 'loading' && state !== 'error';
  });
  /** Whether either bottom zone draws a control; without one the bottom bar holds the scrubber alone. */
  protected readonly hasBottomControls: Signal<boolean> = computed(() => {
    const zones = this.zones();
    return zones.bottomStart.length > 0 || zones.bottomEnd.length > 0;
  });
  protected readonly controlsHidden: Signal<boolean> = computed(() => {
    if (this._config.controlsHideDelay === null) return false;
    if (!this._controller.playing()) return false;
    if (this._keyboardFocusWithin()) return false;
    if (this._pointerOverControls()) return false;
    if (this._mediaChromeController.held()) return false;
    return this._pointerIdle();
  });
  protected readonly seekFeedbackText: Signal<string> = computed(() => {
    const deltaSeconds = this.seekFeedback();
    if (deltaSeconds === null) return '';
    return `${deltaSeconds > 0 ? '+' : '−'}${Math.abs(deltaSeconds)}s`;
  });
  /** Chevrons pointing in the physical direction the playhead moved; forward points left under RTL. */
  protected readonly seekFeedbackIcon: Signal<systemIcon> = computed(() => {
    const deltaSeconds = this.seekFeedback();
    const forward = deltaSeconds !== null && deltaSeconds > 0;
    const rtl = this._directionality.value === 'rtl';
    return forward !== rtl ? 'chevrons-right' : 'chevrons-left';
  });

  /** Whether the settings control has anything to offer. */
  private readonly _hasSettings: Signal<boolean> = injectHasMediaSettings();
  /** The layout drawn: the configured one with this player's override applied, in its compact form on a compact screen. */
  private readonly _layout: Signal<VideoPlayerLayout> = computed(() =>
    selectVideoPlayerLayout(this._config.video, this.layout(), this.compact()),
  );

  // constructor
  constructor() {
    afterNextRender(() => {
      const videoElement = this._videoElement().nativeElement;
      this._controller.attach(videoElement);
      this._fullscreenController.attach(this._host.nativeElement, videoElement);
      this._attached.set(true);
      this._observeFrame();
      this._swallowRevealingClick();
    });
    // A control a press left focused goes with the controls when they fade,
    // and the browser then hands focus to the document, where the player's
    // shortcuts no longer reach it. Focus goes to the player itself instead.
    effect(() => {
      if (!this.controlsHidden()) return;
      const host = this._host.nativeElement;
      const active = this._document.activeElement;
      if (active === null || active === host || !host.contains(active)) return;
      host.focus({ preventScroll: true });
    });
    // Re-runs whenever `source` (or `title`) changes after attach — not just once
    // at startup — so swapping either input mid-lifetime reaches the media element.
    effect(() => {
      if (!this._attached()) return;
      this._controller.setSource(this.source());
    });
    effect(() => {
      if (!this._attached()) return;
      const title = this.title();
      if (title) this._controller.setMetadata({ title });
    });
    effect(() => {
      const playing = this._controller.playing();
      if (this._skipInitialPlayingChange) {
        this._skipInitialPlayingChange = false;
        return;
      }
      this.playingChange.emit(playing);
    });
    effect(() => {
      if (this._controller.state() === 'ended') this.ended.emit();
    });
    // Controls fade out during playback even without pointer movement — armed
    // as soon as playback starts, and cancelled the moment it stops so the
    // chrome is visible again for a paused or ended surface.
    effect(() => {
      if (this._controller.playing()) {
        this._armHideTimer();
      } else {
        this._cancelHideTimer();
        this._pointerIdle.set(false);
      }
    });
    this._destroyRef.onDestroy(() => {
      this._cancelHideTimer();
      if (this._seekFeedbackTimer !== null) clearTimeout(this._seekFeedbackTimer);
    });
  }

  // Protected methods
  protected onKeydown(event: KeyboardEvent): void {
    if (event.target !== this._host.nativeElement) return;
    // A key held with Ctrl, Cmd or Alt is the browser's or the system's
    // shortcut, not the player's.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = this._config.seekStep;
    const rtl = this._directionality.value === 'rtl';
    // Letters are matched in lower case, so Caps Lock and Shift change nothing.
    switch (event.key.length === 1 ? event.key.toLowerCase() : event.key) {
      case ' ':
      case 'k':
        this._controller.togglePlay();
        break;
      case 'ArrowRight':
        this._seekWithFeedback(rtl ? -step : step);
        break;
      case 'ArrowLeft':
        this._seekWithFeedback(rtl ? step : -step);
        break;
      case 'ArrowUp':
        this._controller.setVolume(this._controller.volume() + VOLUME_STEP);
        break;
      case 'ArrowDown':
        this._controller.setVolume(this._controller.volume() - VOLUME_STEP);
        break;
      case 'm':
        this._controller.toggleMute();
        break;
      case 'f':
        this._fullscreenController.toggleFullscreen();
        break;
      case 'c':
        this._toggleCaptions();
        break;
      case 'Home':
        this._controller.seek(0);
        break;
      case 'End':
        this._controller.seek(this._controller.duration());
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onPointerActivity(): void {
    this._pointerIdle.set(false);
    this._armHideTimer();
  }

  /**
   * A press counts as activity, which is all a touch gives: it moves nothing
   * before it lands. What a touch of the picture is for depends on what it
   * finds. Hidden controls it brings back, since a touch cannot hover to
   * reveal them first. Shown ones it puts away when the layout keeps a control
   * in the centre of the picture: there the picture is no longer the way to
   * pause, and a touch beside the controls means the viewer is done with them.
   */
  protected onPointerDown(event: PointerEvent): void {
    this._touchIntent = this._intentOf(event);
    this.onPointerActivity();
  }

  /**
   * A press the browser takes over, as a touch that turns into a scroll, ends
   * in no click, so what its click was to do is forgotten rather than left for
   * whichever click comes next.
   */
  protected onPointerCancel(): void {
    this._touchIntent = null;
  }

  /**
   * A mouse that leaves the player is done with it, so the controls go at once
   * rather than after the delay. A touch leaves with every lift of the finger,
   * and keeps the delay.
   */
  protected onPointerLeave(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    if (!this._controller.playing()) return;
    this._cancelHideTimer();
    this._pointerIdle.set(true);
  }

  /** Reads the poster's shape once it has loaded; a poster that failed to load has none. */
  protected onPosterLoad(poster: HTMLImageElement): void {
    const { naturalWidth, naturalHeight } = poster;
    this._posterAspectRatio.set(
      naturalWidth > 0 && naturalHeight > 0 ? naturalWidth / naturalHeight : null,
    );
  }

  /** The pointer coming to rest over the controls keeps them; moving off them starts the delay again. */
  protected onControlsPointer(over: boolean): void {
    this._pointerOverControls.set(over);
    if (!over) this._armHideTimer();
  }

  protected onFocusIn(): void {
    const modality = this._inputModalityDetector.mostRecentModality;
    this._keyboardFocusWithin.set(modality !== 'mouse' && modality !== 'touch');
  }

  protected onFocusOut(event: FocusEvent): void {
    const relatedTarget = event.relatedTarget as Node | null;
    if (relatedTarget !== null && this._host.nativeElement.contains(relatedTarget)) return;
    this._keyboardFocusWithin.set(false);
  }

  protected onSurfaceClick(): void {
    const intent = this._touchIntent;
    this._touchIntent = null;
    if (intent === 'dismiss') {
      this._cancelHideTimer();
      this._pointerIdle.set(true);
      return;
    }
    this._controller.togglePlay();
  }

  protected retry(): void {
    this._controller.setSource(this.source());
    // A rejected play (autoplay policy or a still-broken source) leaves the
    // error panel's retry affordance in place; there is nothing further to do here.
    this._controller.play().catch(() => undefined);
  }

  // Private methods
  /**
   * Keeps a touch that only brings the controls back from also pressing one of
   * them. The controls are shown the moment the touch lands, so by the time
   * its click is delivered a control may be lying under the finger; an engine
   * that aims the click at whatever is there then would press it. The click is
   * taken in the capture phase, before anything inside the player hears it.
   */
  private _swallowRevealingClick(): void {
    const host: HTMLElement = this._host.nativeElement;
    const swallow = (event: MouseEvent): void => {
      if (this._touchIntent !== 'reveal') return;
      this._touchIntent = null;
      event.preventDefault();
      event.stopPropagation();
    };
    host.addEventListener('click', swallow, { capture: true });
    this._destroyRef.onDestroy(() =>
      host.removeEventListener('click', swallow, { capture: true }),
    );
  }

  /**
   * Follows the shape of the picture's frame for as long as the player lives.
   * Where the environment has no ResizeObserver the shape stays unknown, and
   * the footage is shown whole.
   */
  private _observeFrame(): void {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      this._frameAspectRatio.set(width > 0 && height > 0 ? width / height : null);
    });
    observer.observe(this._picture().nativeElement);
    this._destroyRef.onDestroy(() => observer.disconnect());
  }

  /** What the click a press ends in does in place of playing or pausing, read before the press itself counts as activity. */
  private _intentOf(event: PointerEvent): 'reveal' | 'dismiss' | null {
    if (event.pointerType !== 'touch') return null;
    if (this.controlsHidden()) return 'reveal';
    if (this._controller.playing() && this.hasCenterControls()) return 'dismiss';
    return null;
  }

  /**
   * The controls to draw for one zone's entries, in the order given, each keyed
   * by its place among those entries rather than among the ones drawn.
   */
  private _zoneControls(controls: VideoControl[]): VideoZoneControl[] {
    const zoneControls: VideoZoneControl[] = [];
    controls.forEach((control, key) => {
      if (typeof control !== 'string') {
        zoneControls.push({ key, component: control });
        return;
      }
      if (!this._hasSomethingToOffer(control)) return;
      zoneControls.push({ key, component: VIDEO_CONTROL_COMPONENTS[control] });
    });
    return zoneControls;
  }

  /** Whether a control the player ships would draw anything at the moment. */
  private _hasSomethingToOffer(control: videoControlId): boolean {
    switch (control) {
      case 'settings':
        return this._hasSettings();
      case 'pictureInPicture':
        return this._fullscreenController.pictureInPictureSupported();
      case 'fullscreen':
        return this._fullscreenController.fullscreenSupported();
      default:
        return true;
    }
  }

  private _toggleCaptions(): void {
    const tracks = this._controller.textTracks();
    const activeTrack = tracks.find(track => track.active);
    if (activeTrack) {
      this._controller.selectTextTrack(null);
      return;
    }
    if (tracks.length > 0) this._controller.selectTextTrack(tracks[0].id);
  }

  private _armHideTimer(): void {
    this._cancelHideTimer();
    const delay = this._config.controlsHideDelay;
    if (delay === null) return;
    this._hideTimer = setTimeout(() => this._pointerIdle.set(true), delay);
  }

  private _cancelHideTimer(): void {
    if (this._hideTimer !== null) clearTimeout(this._hideTimer);
    this._hideTimer = null;
  }

  /**
   * Seeks and surfaces the transient feedback badge. Presses within the badge's
   * lifetime accumulate into one running total; a press in the opposite
   * direction restarts the count from its own step.
   */
  private _seekWithFeedback(deltaSeconds: number): void {
    this._controller.seekBy(deltaSeconds);
    const current = this.seekFeedback();
    const sameDirection = current !== null && Math.sign(current) === Math.sign(deltaSeconds);
    this.seekFeedback.set(sameDirection ? current + deltaSeconds : deltaSeconds);
    if (this._seekFeedbackTimer !== null) clearTimeout(this._seekFeedbackTimer);
    this._seekFeedbackTimer = setTimeout(() => this.seekFeedback.set(null), SEEK_FEEDBACK_DURATION);
  }
}
