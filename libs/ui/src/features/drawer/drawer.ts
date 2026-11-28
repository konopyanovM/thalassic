import { Directionality } from '@angular/cdk/bidi';
import { CdkDialogContainer, DialogRef } from '@angular/cdk/dialog';
import { CdkPortalOutlet } from '@angular/cdk/portal';
import {
  afterNextRender,
  Component,
  DestroyRef,
  computed,
  inject,
  Injector,
  Renderer2,
  signal,
} from '@angular/core';
import { MOTION_ATTRIBUTE, PanDirective, PanEvent } from '@thalassic/core';
import { afterLeaveAnimation, fadeOutBackdrop, whenAnimationsFinish } from '../../abstract/overlay';
import { DragMotion, drawnTranslation } from '../../abstract/drag-motion';
import { decideCommit } from '../../abstract/sheet-motion';
import { Icon } from '../icon';
import { DrawerPanelConfig } from './drawer.config';
import { DRAWER_NAMED_SIZES } from './drawer.constants';
import { DrawerOpenGesture } from './drawer-open-gesture';
import {
  measureOriginOffset,
  measureSharedPairs,
  offscreenOffset,
  readSlideTiming,
  slideFromOrigin,
  slideToOrigin,
} from './drawer-origin-slide';
import { DRAWER_OPENING, DRAWER_PANEL_CONFIG } from './drawer.token';
import { DrawerOffset, drawerOpenPhase, drawerSize, DrawerSlideTiming } from './drawer.types';

@Component({
  selector: 'tls-drawer',
  templateUrl: './drawer.html',
  imports: [CdkPortalOutlet, Icon],
  // The whole panel is the drag surface, so the gesture belongs on the host. Its
  // inputs cannot be bound — the container is instantiated by the CDK, not from a
  // template — so `DrawerService` configures it through the `PAN_CONFIG` token.
  hostDirectives: [PanDirective],
  host: {
    class: 'tls-drawer',
    '[class]': 'hostClasses()',
    '[style.--tls-drawer-size]': 'customSize',
  },
})
export class Drawer extends CdkDialogContainer {
  // Injections
  private readonly _tlsConfig = inject(DRAWER_PANEL_CONFIG);
  private readonly _dialogRef = inject(DialogRef);
  private readonly _directionality = inject(Directionality);
  /**
   * Named apart from the base container's own renderer and injector, which are
   * private to it. Both exist solely to serve the drag gesture.
   */
  private readonly _dragRenderer = inject(Renderer2);
  private readonly _dragInjector = inject(Injector);
  private readonly _opening = inject(DRAWER_OPENING);
  private readonly _origin = this._opening.origin;

  // State
  /**
   * `open` marks an entrance that is over and must not replay: one the component
   * finished itself (opened by a drag), or one a dismissal drag cut short. The
   * stylesheet's slide-in keys off `enter` only.
   */
  private readonly _state = signal<'enter' | 'open' | 'leave'>('enter');
  /**
   * Whether the panel slides out of its origin rather than from off-screen.
   * Taken for granted while an origin is given, and dropped the moment it
   * cannot be measured, which hands the entrance or exit back to the plain slide.
   */
  private readonly _slidesFromOrigin = signal(this._origin !== null);
  /**
   * Whether the panel is still opening under a drag fed from outside; drives
   * the scripted class. `_openPhase` is where that opening stands.
   */
  private readonly _opensByDrag = signal(this._opening.byDrag);
  private _openPhase: drawerOpenPhase = this._opening.byDrag ? 'pending' : 'done';
  private _openGesture: DrawerOpenGesture | null = null;
  /**
   * A drag can move, or even end, before the panel is laid out to measure;
   * what arrived by then is applied once the gesture exists.
   */
  private _pendingOpenTravel: number | null = null;
  private _pendingOpenRelease: { event: PanEvent | null } | null = null;
  /**
   * A close asked for while a drag's settle open is still running, carried
   * out once the panel has arrived.
   */
  private _queuedClose: { result: unknown } | null = null;
  /**
   * The running slide out of the origin, reversed if the drawer closes before
   * it ends: measured mid-flight, the panel would read short of where it rests.
   */
  private _entrance: Animation[] = [];
  private _closing = false;
  /**
   * The dismissal drag: the finger's hold on the panel, its travel toward the
   * pinned edge and the settle after release. The scrim thins as the panel leaves.
   */
  private readonly _motion = new DragMotion({
    property: '--tls-drawer-drag',
    backdropOpacity: progress => 1 - progress,
    renderer: this._dragRenderer,
    injector: this._dragInjector,
  });
  /**
   * How far toward the pinned edge the panel was drawn when the drag began: 0
   * from rest, the settle's position when caught mid-flight.
   */
  private _dragLead = 0;

  // Computed
  protected readonly hostClasses = computed(() => {
    const classes = [
      'tls-drawer',
      `tls-drawer--${this._tlsConfig.side}`,
      `tls-drawer--${this._sizeClass()}`,
      `tls-drawer--${this._state()}`,
    ];
    if (this._tlsConfig.rounded) classes.push('tls-drawer--rounded');
    if (this._tlsConfig.closeable) classes.push('tls-drawer--closeable');
    if (this._tlsConfig.grabber) classes.push('tls-drawer--grabber');
    // The component, not the stylesheet, moves a panel that slides from its
    // origin or opens under a drag.
    if (this._slidesFromOrigin() || this._opensByDrag()) classes.push('tls-drawer--scripted');

    const dragState = this._motion.state();
    if (dragState !== 'idle') classes.push(`tls-drawer--${dragState}`);

    return classes;
  });

  constructor() {
    super();

    // Subscribed rather than bound through host listeners: `$event` on a host
    // listener for a host directive's output is typed as a bare `Event`, so the
    // payload would have to be cast back. `panMove` stays outside the Angular
    // zone through a direct subscription, which is the point of it.
    const pan = inject(PanDirective);
    const subscriptions = [
      pan.panStart.subscribe(event => this._onPanStart(event)),
      pan.panMove.subscribe(event => this._onPanMove(event)),
      pan.panEnd.subscribe(event => this._onPanEnd(event)),
      pan.panCancel.subscribe(() => this._onPanCancel()),
    ];

    inject(DestroyRef).onDestroy(() => {
      for (const subscription of subscriptions) subscription.unsubscribe();
    });

    // Rendered but not yet painted: the panel is laid out where it rests, and
    // the plain slide is still held off by the scripted class, so its first
    // painted frame is already where the entrance starts.
    afterNextRender(() => {
      if (this._openPhase === 'pending') {
        this._beginOpenGesture();
        return;
      }
      this._slideFromOrigin();
    });
  }

  // Accessors
  protected get config(): DrawerPanelConfig {
    return this._tlsConfig;
  }

  /**
   * The custom CSS length applied inline when `size` is not a named token, else
   * `null` so the attribute is omitted and the size modifier class takes over.
   */
  protected get customSize(): string | null {
    return this._isNamedSize(this._tlsConfig.size) ? null : this._tlsConfig.size;
  }

  // Public methods
  /**
   * Plays the slide-out animation, then disposes the overlay once it finishes.
   * Routed through here for every dismissal path (close button, backdrop, Escape)
   * because `DialogRef.close()` disposes synchronously, which would skip the exit.
   */
  public animatedClose(result?: unknown): void {
    if (this._closing) return;

    switch (this._openPhase) {
      // Not laid out yet, so nothing is on screen to take away.
      case 'pending':
        this._closing = true;
        this._dialogRef.close(result);
        return;
      // Under the finger: settle back where the drag began, then close.
      case 'following':
        this._settleOpenGesture(false, result);
        return;
      // Settling open: finish arriving first, so the exit starts from rest.
      case 'settling':
        this._queuedClose = { result };
        return;
      case 'done':
        break;
    }

    this._closing = true;
    const host = this._elementRef.nativeElement;
    // Every exit from here on — reversing an entrance, sliding off-screen or
    // back into the origin — takes the dimming with it.
    fadeOutBackdrop(this._dialogRef.overlayRef.backdropElement, this._dragRenderer);

    const running = this._entrance.filter(animation => animation.playState === 'running');
    if (running.length) {
      this._reverseEntrance(running, result);
      return;
    }

    const offset = this._slidesFromOrigin() ? this._measureOriginOffset() : null;
    this._state.set('leave');

    if (offset === null || this._origin === null) {
      this._slidesFromOrigin.set(false);
      afterLeaveAnimation(host, () => this._dialogRef.close(result));
      return;
    }

    const pairs = measureSharedPairs(host, this._origin, offset);
    slideToOrigin(host, offset, pairs, readSlideTiming(host, 'leave'));
    void whenAnimationsFinish(host).then(() => this._dialogRef.close(result));
  }

  /** See `DrawerRef.followOpenDrag`. */
  public followOpenDrag(event: PanEvent): void {
    // Travel toward open is travel away from the pinned edge.
    const travel = -this._towardEdge(event.deltaX, event.deltaY);

    if (this._openPhase === 'pending') {
      this._pendingOpenTravel = travel;
    } else if (this._openPhase === 'following' && this._openGesture !== null) {
      this._openGesture.follow(travel);
    }
  }

  /** See `DrawerRef.releaseOpenDrag`. */
  public releaseOpenDrag(event: PanEvent | null): void {
    if (this._openPhase === 'pending') {
      this._pendingOpenRelease = { event };
      return;
    }
    if (this._openPhase !== 'following' || this._openGesture === null) return;

    const opens = event !== null && this._opensOnRelease(event, this._openGesture.progress);
    this._settleOpenGesture(opens, undefined);
  }

  // Protected methods
  protected close(): void {
    this.animatedClose();
  }

  // Private methods
  private _slideFromOrigin(): void {
    if (!this._slidesFromOrigin()) return;

    const host = this._elementRef.nativeElement;
    const offset = this._measureOriginOffset();
    if (offset === null || this._origin === null) {
      this._slidesFromOrigin.set(false);
      return;
    }

    const pairs = measureSharedPairs(host, this._origin, offset);
    this._entrance = slideFromOrigin(host, offset, pairs, readSlideTiming(host, 'enter'));
  }

  /**
   * Plays a slide out of the origin that is still running back to where it
   * began, from wherever it has got to, then closes. Held at the end, so the
   * panel does not flash back to rest before the overlay is disposed.
   */
  private _reverseEntrance(running: Animation[], result: unknown): void {
    for (const animation of running) {
      const effect = animation.effect;
      if (effect !== null) effect.updateTiming({ fill: 'both' });
      animation.reverse();
    }
    void whenAnimationsFinish(this._elementRef.nativeElement).then(() =>
      this._dialogRef.close(result),
    );
  }

  /**
   * Ends a drag's opening, one way or the other. Settling closed is a close:
   * nothing else may start one meanwhile. Settling open hands the panel back
   * to the ordinary open state, then runs a close that arrived on the way.
   */
  private _settleOpenGesture(open: boolean, result: unknown): void {
    const gesture = this._openGesture;
    if (gesture === null) return;

    this._openGesture = null;
    this._openPhase = 'settling';

    if (!open) {
      this._closing = true;
      gesture.settle(false, () => this._dialogRef.close(result));
      return;
    }

    gesture.settle(true, () => {
      this._openPhase = 'done';
      this._state.set('open');
      this._opensByDrag.set(false);

      const queued = this._queuedClose;
      this._queuedClose = null;
      if (queued !== null) this.animatedClose(queued.result);
    });
  }

  /**
   * Starts the scrubbed entrance a drag drives: from over the origin where the
   * panel covers it, else from off-screen. Direct manipulation, so it runs at
   * every motion level; only the settle after release is motion.
   */
  private _beginOpenGesture(): void {
    const host = this._elementRef.nativeElement;
    const side = this._tlsConfig.side;
    const isRtl = this._directionality.value === 'rtl';
    const originOffset =
      this._origin === null ? null : measureOriginOffset(host, this._origin, side, isRtl);
    const offset = originOffset ?? offscreenOffset(host, side, isRtl);
    const pairs =
      originOffset === null || this._origin === null
        ? []
        : measureSharedPairs(host, this._origin, originOffset);
    this._slidesFromOrigin.set(originOffset !== null);

    this._openPhase = 'following';
    this._openGesture = new DrawerOpenGesture(
      host,
      offset,
      pairs,
      this._dialogRef.overlayRef.backdropElement,
      this._dragRenderer,
      this._settleTiming(),
    );

    const travel = this._pendingOpenTravel;
    const release = this._pendingOpenRelease;
    this._pendingOpenTravel = null;
    this._pendingOpenRelease = null;
    if (travel !== null) this._openGesture.follow(travel);
    if (release !== null) this.releaseOpenDrag(release.event);
  }

  /**
   * Either a flick decides, whichever way it points; failing one, how far the
   * drag got does — the same rule the drag to dismiss commits by.
   */
  private _opensOnRelease(event: PanEvent, progress: number): boolean {
    return decideCommit(-this._towardEdge(event.velocityX, event.velocityY), progress);
  }

  /**
   * The settle after a drag is released eases like the slide in, and jumps
   * where the motion level allows no motion.
   */
  private _settleTiming(): DrawerSlideTiming {
    return this._isMotionAllowed()
      ? readSlideTiming(this._elementRef.nativeElement, 'enter')
      : { duration: 0, easing: 'linear' };
  }

  private _isMotionAllowed(): boolean {
    const motion = this._document.documentElement.getAttribute(MOTION_ATTRIBUTE);
    return motion === 'essential' || motion === 'full';
  }

  /**
   * Where the slide from the origin starts and ends, or null where it cannot
   * play: no origin, one the panel does not cover, or a motion level with no
   * entrance at all — where the plain slide stands down too, so falling back
   * to it animates nothing either.
   */
  private _measureOriginOffset(): DrawerOffset | null {
    if (this._origin === null || !this._isMotionAllowed()) return null;

    return measureOriginOffset(
      this._elementRef.nativeElement,
      this._origin,
      this._tlsConfig.side,
      this._directionality.value === 'rtl',
    );
  }

  private _onPanStart(event: PanEvent): void {
    if (this._closing || this._openPhase !== 'done') return;

    // Taking hold of the panel ends its entrance. The slide-in stands down only
    // while a drag holds the panel, so a panel left on `enter` would find the
    // keyframe applied afresh once the settle lets go of it, and slide in again.
    this._state.set('open');

    const panel = this._elementRef.nativeElement;
    // Caught mid-settle, the panel is picked up where it is drawn: the drag
    // stops the settle's transition, which would otherwise leave it at the
    // settle's end.
    if (this._motion.state() === 'settling') {
      const drawn = drawnTranslation(panel);
      this._dragLead = this._towardEdge(drawn.x, drawn.y);
    } else {
      this._dragLead = 0;
    }
    // The panel may be sized by content or by a custom length, so only the rendered box is authoritative.
    const rect = panel.getBoundingClientRect();
    this._motion.begin({
      panel,
      backdrop: this._dialogRef.overlayRef.backdropElement,
      extent: this._isInlineSide() ? rect.width : rect.height,
    });
    this._motion.follow(Math.max(0, this._dismissTravel(event)));
  }

  /**
   * Fired outside the Angular zone (see `PanDirective.panMove`), so it writes to
   * the DOM directly and never touches a signal.
   * Move, end and cancel only follow a drag this panel started: one declined at
   * its start (closing, or still opening under the trigger's drag) is not its own.
   */
  private _onPanMove(event: PanEvent): void {
    if (this._closing || this._motion.state() !== 'dragging') return;
    this._motion.follow(Math.max(0, this._dismissTravel(event)));
  }

  private _onPanEnd(event: PanEvent): void {
    if (this._closing || this._motion.state() !== 'dragging') return;

    const extent = this._motion.extent;
    const travel = Math.max(0, this._dismissTravel(event));
    const progress = extent > 0 ? travel / extent : 0;
    const velocity = this._towardEdge(event.velocityX, event.velocityY);

    if (decideCommit(velocity, progress)) {
      // A finger that carried the panel past the edge has already hidden it:
      // it leaves from there rather than travelling back to the edge unseen.
      this._dragClose(Math.max(extent, travel), velocity);
      return;
    }

    this._settleBack(velocity);
  }

  private _onPanCancel(): void {
    if (this._closing || this._motion.state() !== 'dragging') return;
    this._settleBack(0);
  }

  /**
   * Travel toward the panel's pinned edge in px: where the drag picked the
   * panel up, plus the finger's travel since. Negative while the finger moves
   * the other way, which the caller clamps away — the panel does not overshoot open.
   */
  private _dismissTravel(event: PanEvent): number {
    return this._dragLead + this._towardEdge(event.deltaX, event.deltaY);
  }

  /**
   * The component toward the pinned edge of a physical vector — a travel, a
   * velocity, a translation. A velocity is read apart from the travel, so a
   * drag that reverses into a flick reads as the flick.
   */
  private _towardEdge(physicalX: number, physicalY: number): number {
    switch (this._tlsConfig.side) {
      case 'top':
        return -physicalY;
      case 'bottom':
        return physicalY;
      case 'start':
        return -this._toLogical(physicalX);
      case 'end':
        return this._toLogical(physicalX);
    }
  }

  /**
   * Horizontal quantities arrive physical; the inline sides are logical, so the
   * sign flips in RTL.
   */
  private _toLogical(physicalX: number): number {
    return this._directionality.value === 'rtl' ? -physicalX : physicalX;
  }

  private _isInlineSide(): boolean {
    const side = this._tlsConfig.side;
    return side === 'start' || side === 'end';
  }

  /**
   * Returns the panel to rest after a drag that did not commit, launched at
   * the finger's `velocity` toward the pinned edge.
   */
  private _settleBack(velocity: number): void {
    this._motion.settle(0, () => this._motion.rest(), velocity);
  }

  /**
   * Continues the drag out to `target` px — the pinned edge, or past it where
   * the finger already went — at the finger's `velocity`, and disposes on
   * arrival. A dismissal that began as a drag cannot route through
   * `animatedClose`: the slide-out keyframe starts from `transform: none`, so
   * the panel would snap back to fully open for a frame before leaving.
   */
  private _dragClose(target: number, velocity: number): void {
    this._closing = true;
    this._motion.settle(target, () => this._dialogRef.close(), velocity);
  }

  private _sizeClass(): drawerSize | 'custom' {
    const size = this._tlsConfig.size;
    return this._isNamedSize(size) ? size : 'custom';
  }

  private _isNamedSize(size: drawerSize | string): size is drawerSize {
    return DRAWER_NAMED_SIZES.includes(size as drawerSize);
  }
}
