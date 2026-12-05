import { Directionality } from '@angular/cdk/bidi';
import {
  booleanAttribute,
  computed,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  InputSignalWithTransform,
  Renderer2,
  RendererStyleFlags2,
  signal,
  Signal,
  viewChild,
} from '@angular/core';
import { MotionService } from '@thalassic/core';
import { holdMediaChromeWhile } from '../../hold-media-chrome-while';
import { MediaController } from '../../media-controller';
import { MEDIA_PLAYER_CONFIG } from '../../media-player.token';

/** Formats whole seconds as `m:ss` (or `h:mm:ss` past an hour). */
export const formatMediaTime = (totalSeconds: number): string => {
  const seconds = Math.floor(totalSeconds % 60);
  const minutes = Math.floor((totalSeconds / 60) % 60);
  const hours = Math.floor(totalSeconds / 3600);
  const padded = (value: number): string => String(value).padStart(2, '0');
  if (hours > 0) return `${hours}:${padded(minutes)}:${padded(seconds)}`;
  return `${minutes}:${padded(seconds)}`;
};

/**
 * Playhead slider for a media player. Drives the attached {@link MediaController}'s
 * scrub lock while dragging so timeupdate events from playback do not fight the
 * thumb, and commits the seek on release.
 *
 * During playback the played length is drawn from the element's own position
 * on every animation frame, so the playhead glides rather than stepping with
 * the few time updates a second the element reports. The frames write the
 * host's style directly and touch no signal, so they cost no change detection.
 */
@Component({
  selector: 'tls-media-scrubber',
  templateUrl: './scrubber.html',
  styleUrl: './scrubber.scss',
  host: {
    role: 'slider',
    tabindex: '0',
    class: 'tls-media-scrubber',
    '[class.tls-media-scrubber--edge]': 'edge()',
    '[class.tls-media-scrubber--dragging]': 'dragging()',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'duration()',
    '[attr.aria-valuenow]': 'currentTime()',
    '[attr.aria-valuetext]': 'valueText()',
    '[attr.aria-label]': 'labels.seek',
    '[style.--tls-media-buffered]': 'bufferedFraction()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerCancel()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class MediaScrubber {
  // Injections
  private readonly _controller = inject(MediaController);
  private readonly _config = inject(MEDIA_PLAYER_CONFIG);
  private readonly _directionality = inject(Directionality);
  private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _renderer2 = inject(Renderer2);
  /**
   * Optional: only apps that provide motion register it, and without it the
   * playhead glides as it would at the full motion level.
   */
  private readonly _motionService = inject(MotionService, { optional: true });

  // Inputs
  /**
   * Draws the scrubber for running flush along the bottom edge of its
   * container: a square-ended track that spans it, with a thumb that straddles
   * the edge and keeps within the track's ends.
   */
  public readonly edge: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    false,
    { transform: booleanAttribute },
  );

  // State
  /** Whether a pointer is scrubbing; reflected on the host, which a captured pointer keeps marked after leaving it. */
  protected readonly dragging = signal(false);
  private _pointerId: number | null = null;
  /** The thumb, whose width is how far short of the track's ends its centre stops on an edge. */
  private readonly _thumb = viewChild.required<ElementRef<HTMLElement>>('thumb');

  protected readonly labels = this._config.labels;

  // Computed
  protected readonly duration: Signal<number> = computed(() =>
    Math.round(this._controller.duration()),
  );
  protected readonly currentTime: Signal<number> = computed(() =>
    Math.round(this._controller.currentTime()),
  );
  protected readonly valueText: Signal<string> = computed(
    () =>
      `${formatMediaTime(this.currentTime())} ${this.labels.timeSeparator} ${formatMediaTime(this.duration())}`,
  );
  /** The share of the media played, as the playhead signal last reported it. */
  protected readonly playedFraction: Signal<number> = computed(() =>
    this._fractionOf(this._controller.currentTime()),
  );
  protected readonly bufferedFraction: Signal<number> = computed(() => {
    const duration = this._controller.duration();
    const ranges = this._controller.buffered();
    if (duration <= 0 || ranges.length === 0) return 0;
    return ranges[ranges.length - 1].end / duration;
  });

  /**
   * Whether the playhead is drawn frame by frame: during playback, unless
   * motion is turned off, in which case it steps with the time updates.
   */
  private readonly _gliding: Signal<boolean> = computed(() => {
    if (!this._controller.playing()) return false;
    if (!this._motionService) return true;
    return this._motionService.currentMotionLevel() !== 'none';
  });

  // constructor
  /**
   * Keeps the played length drawn by one writer at a time: the playhead signal
   * while it steps, the animation frames while it glides.
   */
  constructor() {
    // A drag keeps the chrome it happens in: a pointer held still mid-scrub is
    // still scrubbing.
    holdMediaChromeWhile(this.dragging);
    effect(() => {
      const fraction = this.playedFraction();
      // The frames draw a later position than the signal holds; painting the
      // signal's over theirs would flick the playhead back.
      if (this._gliding()) return;
      this._paintPlayed(fraction);
    });
    // Playback only ever starts in a browser, so a frame is never asked for
    // where there is none to ask for.
    effect(onCleanup => {
      if (!this._gliding()) return;
      let frame = 0;
      const paint = (): void => {
        this._paintPlayed(this._fractionOf(this._controller.position()));
        frame = requestAnimationFrame(paint);
      };
      frame = requestAnimationFrame(paint);
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }

  // Protected methods
  protected onPointerDown(event: PointerEvent): void {
    // Only the primary button starts a drag: a secondary press (context menu)
    // never delivers a matching pointerup, which would strand the scrub lock
    // and freeze the displayed playhead.
    if (event.button !== 0) return;
    this.dragging.set(true);
    this._pointerId = event.pointerId;
    const host = event.currentTarget as HTMLElement;
    host.setPointerCapture(event.pointerId);
    this._controller.beginScrub();
    this._controller.scrubTo(this._timeFromPointer(event, host));
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.dragging() || event.pointerId !== this._pointerId) return;
    this._controller.scrubTo(this._timeFromPointer(event, event.currentTarget as HTMLElement));
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.dragging() || event.pointerId !== this._pointerId) return;
    this.dragging.set(false);
    this._pointerId = null;
    (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
    this._controller.endScrub();
  }

  /**
   * Aborted pointers (touch cancellation, capture loss) must still release the
   * scrub lock or the displayed playhead freezes; the last scrubbed position is
   * committed as if the pointer had lifted there.
   */
  protected onPointerCancel(): void {
    if (!this.dragging()) return;
    this.dragging.set(false);
    this._pointerId = null;
    this._controller.endScrub();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const step = this._config.seekStep;
    const forwardKey = this._directionality.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const backwardKey = this._directionality.value === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forwardKey) this._controller.seekBy(step);
    else if (event.key === backwardKey) this._controller.seekBy(-step);
    else if (event.key === 'Home') this._controller.seek(0);
    else if (event.key === 'End') this._controller.seek(this._controller.duration());
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  // Private methods
  /** The share of the media's length a position in seconds stands for; zero while the length is unknown. */
  private _fractionOf(seconds: number): number {
    const duration = this._controller.duration();
    if (duration <= 0) return 0;
    return seconds / duration;
  }

  /** Writes the played share to the host, where the stylesheet sizes the fill and places the thumb from it. */
  private _paintPlayed(fraction: number): void {
    this._renderer2.setStyle(
      this._elementRef.nativeElement,
      '--tls-media-played',
      String(fraction),
      RendererStyleFlags2.DashCase,
    );
  }

  /**
   * The time a pointer position stands for. Along an edge the thumb's centre
   * travels only between half a thumb in from either end, so the pointer is
   * read against that span: the thumb then sits under the finger, where read
   * against the whole track it would trail it by up to half its width.
   */
  private _timeFromPointer(event: PointerEvent, host: HTMLElement): number {
    const rect = host.getBoundingClientRect();
    const inset = this.edge() ? this._thumb().nativeElement.offsetWidth / 2 : 0;
    const travel = rect.width - inset * 2;
    if (travel <= 0) return 0;
    let fraction = (event.clientX - rect.left - inset) / travel;
    if (this._directionality.value === 'rtl') fraction = 1 - fraction;
    return Math.min(Math.max(fraction, 0), 1) * this._controller.duration();
  }
}
