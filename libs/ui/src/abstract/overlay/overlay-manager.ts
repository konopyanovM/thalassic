import {
  ConnectedPosition,
  FlexibleConnectedPositionStrategyOrigin,
  Overlay,
  OverlayRef,
  OverlaySizeConfig,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { ScrollDispatcher, ViewportRuler } from '@angular/cdk/scrolling';
import {
  DestroyRef,
  ElementRef,
  inject,
  signal,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, map, pairwise, startWith, Subscription } from 'rxjs';
import { disposeAfterLeaveAnimation } from './dispose-after-leave-animation';
import { measureOriginVisibility, originLeftView, ViewBounds } from './origin-visibility';
import { MODAL_BACKDROP_CLASS } from './overlay.constants';

const TRANSPARENT_BACKDROP_CLASS = 'cdk-overlay-transparent-backdrop';

/**
 * What closed an overlay: a press outside it, its backdrop, Escape, the owner asking, or a
 * scroll carrying its origin out of view. A consumer that hands focus back on close tells them
 * apart: after an outside press focus already belongs to whatever was pressed, and after a
 * scroll it goes back without scrolling, since the scroll put the origin where it is.
 */
export type overlayCloseCause = 'outside-pointer' | 'backdrop' | 'escape' | 'requested' | 'scroll';

/** How an overlay's pane is placed; see {@link ConnectedOverlayConfig.presentation}. */
export type overlayPresentation = 'connected' | 'sheet';

export interface ConnectedOverlayConfig {
  /** Template projected into the overlay. */
  content: TemplateRef<unknown>;
  /** Element or point the overlay is anchored to. */
  origin: FlexibleConnectedPositionStrategyOrigin;
  /** Connected positions to try, in order of preference. */
  positions: ConnectedPosition[];
  /**
   * How the pane is placed. `'connected'` (the default) anchors it beside the
   * origin through `positions`. `'sheet'` pins it to the viewport's bottom
   * edge at full width — the origin and positions are ignored, the page's
   * scroll is blocked, and the backdrop defaults to the shared modal scrim so
   * the sheet reads as the modal surface it is.
   */
  presentation?: overlayPresentation;
  /** Forwarded to the position strategy. Defaults to the CDK default (true). */
  flexibleDimensions?: boolean;
  /** Forwarded to the position strategy. Defaults to the CDK default (true). */
  push?: boolean;
  /**
   * Minimum gap in px kept between the pane and the viewport's edges, both where
   * the pane is pushed back on screen and where it is shrunk to fit. Defaults to
   * the CDK default (0), which lets a constrained pane touch the edge.
   */
  viewportMargin?: number;
  /**
   * Cap the pane's height at the viewport's, less `viewportMargin` at either
   * edge, so a pane too tall to fit beside the origin is pushed on screen whole
   * instead of at full height running off it. Only for content that scrolls
   * within the pane. Defaults to `false`.
   */
  shrinkToFit?: boolean;
  /**
   * Scroll handling while open. Defaults to `'reposition'`, under which a pane anchored to an
   * element follows it and closes once a scroll carries the element out of view.
   */
  scrollStrategy?: 'reposition' | 'close';
  /** Whether to render a backdrop. Defaults to `true`. */
  hasBackdrop?: boolean;
  /** Backdrop class when a backdrop is rendered. Defaults to the transparent backdrop. */
  backdropClass?: string;
  /** Extra class(es) applied to the overlay pane; `undefined` adds none. */
  panelClass?: string | string[] | undefined;
  /** Close when the backdrop is clicked. Defaults to `true` when a backdrop is rendered. */
  closeOnBackdropClick?: boolean;
  /** Close on an outside pointer event. Defaults to `true` when no backdrop is rendered. */
  closeOnOutsidePointer?: boolean;
  /**
   * Elements outside the pane whose presses count as inside it, so they never dismiss the
   * overlay: the field that opened it handles its own presses, and a trigger that toggles the
   * overlay — or a label that hands its click to that trigger — is not first closed by the
   * press and then reopened by the trigger's own handler.
   */
  insideElements?: readonly Element[];
  /**
   * Ignore the first outside `auxclick` after opening. Set when the overlay is
   * opened by a right-click gesture (a context menu): that same gesture ends
   * with an `auxclick`, which CDK would otherwise treat as an outside pointer
   * event and use to dismiss the menu the instant the button is released.
   * Defaults to `false`.
   */
  ignoreTrailingAuxClick?: boolean;
  /** Close when Escape is pressed. Defaults to `true`. */
  closeOnEscape?: boolean;
  /**
   * Leave focus where it is when the pane is pressed. For a control that keeps focus on its
   * own trigger while the overlay is open and points at the pane's items rather than focusing
   * them, as a combobox does with its options: a press would otherwise pull focus into the
   * pane, away from the trigger whose keyboard handling drives the list. Defaults to `false`.
   */
  keepFocusOnPanePress?: boolean;
  /** Minimum width applied to the pane on every open (e.g. to match a trigger). */
  minWidth?: number | string;
  /** Exact width applied to the pane on every open, for a pane that never outgrows its origin. */
  width?: number | string;
  /**
   * Keep the overlay alive across open/close (detach instead of dispose), so the
   * same instance is reused on the next open. Defaults to `false`.
   */
  reuse?: boolean;
  /** Invoked after the overlay closes, from any cause, which it is told. */
  onClose?: (cause: overlayCloseCause) => void;
}

/**
 * Owns the CDK-Overlay lifecycle shared by the library's connected overlay
 * components (popover, menu, select): create/attach, dismissal wiring
 * (backdrop / outside-pointer / Escape), `isOpen` state, and disposal. The
 * positional and dismissal differences between components are expressed through
 * {@link ConnectedOverlayConfig} rather than duplicated per component.
 *
 * Create one via {@link createOverlayManager} from a component field initializer
 * so it is bound to the host's injection context.
 */
export class OverlayManager {
  private readonly _overlay = inject(Overlay);
  private readonly _viewContainerRef = inject(ViewContainerRef);
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _scrollDispatcher = inject(ScrollDispatcher);
  private readonly _viewportRuler = inject(ViewportRuler);

  private _overlayRef: OverlayRef | null = null;
  private _config: ConnectedOverlayConfig | null = null;
  /**
   * How the kept overlay was created to present. Its scroll strategy, backdrop
   * and dismissal are fixed at creation, so a reused overlay serves only opens
   * that present the same way.
   */
  private _presentation: overlayPresentation = 'connected';
  private readonly _isOpen = signal(false);
  /** Watch on the open pane's origin element, closing the pane once a scroll hides it. */
  private _originWatch: Subscription | null = null;

  /**
   * Armed by `ignoreTrailingAuxClick` on open: swallow the first outside
   * `auxclick` so the right-click gesture that opened a context menu doesn't
   * immediately dismiss it. Consumed one-shot (not on a timer) because the user
   * may hold the button arbitrarily long before releasing — the `auxclick`
   * fires on release — so the guard must survive until that first `auxclick`
   * actually arrives. Later outside pointers still dismiss.
   */
  private _ignoreTrailingAuxClick = false;

  public readonly isOpen = this._isOpen.asReadonly();

  /** Backdrop element of the open overlay; `null` while closed or without one. */
  public get backdropElement(): HTMLElement | null {
    return this._overlayRef ? this._overlayRef.backdropElement : null;
  }

  /**
   * Dispose the overlay with the host. Registered in a field initializer so no
   * constructor is needed.
   */
  private readonly _teardown = this._destroyRef.onDestroy(() => this._dispose());

  public open(config: ConnectedOverlayConfig): void {
    if (this._isOpen()) return;

    this._config = config;

    const presentation = config.presentation ?? 'connected';
    const sheet = presentation === 'sheet';

    // A reused overlay kept from an open that presented the other way — the
    // viewport crossed a sheet breakpoint in between — cannot be re-placed into
    // this one, so it is replaced.
    if (this._overlayRef && this._presentation !== presentation) this._dispose();

    if (!this._overlayRef) {
      this._presentation = presentation;
      this._overlayRef = this._overlay.create({
        positionStrategy: this._buildPositionStrategy(config),
        // A sheet blocks the page's scroll for its lifetime — it is a modal
        // surface, and content drifting beneath it would carry its anchor away.
        scrollStrategy: sheet
          ? this._overlay.scrollStrategies.block()
          : config.scrollStrategy === 'close'
            ? this._overlay.scrollStrategies.close()
            : this._overlay.scrollStrategies.reposition(),
        hasBackdrop: config.hasBackdrop ?? true,
        backdropClass:
          config.backdropClass ?? (sheet ? MODAL_BACKDROP_CLASS : TRANSPARENT_BACKDROP_CLASS),
        ...(config.panelClass != null && { panelClass: config.panelClass }),
        // A cap rather than a CDK minimum height: CDK shrinks a pane to the room
        // beside its origin only when a minimum is named, and applies that minimum
        // to the pane as well, stretching short content. The cap holds wherever
        // the pane is pushed; where a position fits, the bounding box CDK sizes to
        // that room bounds it instead. Dynamic units track a mobile browser's
        // toolbar, so the cap is always the height actually visible.
        ...(config.shrinkToFit && {
          maxHeight: `calc(100dvh - ${2 * (config.viewportMargin ?? 0)}px)`,
        }),
      });

      this._wireDismissal(this._overlayRef, config);

      // The pane outlives every attach, so its listener is added once, with the pane.
      if (config.keepFocusOnPanePress) {
        this._overlayRef.overlayElement.addEventListener('mousedown', event =>
          event.preventDefault(),
        );
      }
    } else {
      // Reused ref (`reuse: true`): re-apply the position strategy so a new
      // origin/point takes effect instead of reopening at the previous spot.
      this._overlayRef.updatePositionStrategy(this._buildPositionStrategy(config));
    }

    if (sheet) {
      this._overlayRef.updateSize({ width: '100%' } satisfies OverlaySizeConfig);
    } else if (config.width != null || config.minWidth != null) {
      this._overlayRef.updateSize({
        ...(config.width != null && { width: config.width }),
        ...(config.minWidth != null && { minWidth: config.minWidth }),
      } satisfies OverlaySizeConfig);
    }

    this._overlayRef.attach(new TemplatePortal(config.content, this._viewContainerRef));
    this._isOpen.set(true);

    const originElement = elementOf(config.origin);
    if (!sheet && originElement) this._watchOrigin(originElement);

    this._ignoreTrailingAuxClick = Boolean(config.ignoreTrailingAuxClick);
  }

  public close(): void {
    this._close('requested');
  }

  // Private
  /** Closes the overlay and tells the owner what closed it. */
  private _close(cause: overlayCloseCause): void {
    if (!this._isOpen()) return;
    this._isOpen.set(false);
    this._ignoreTrailingAuxClick = false;
    this._unwatchOrigin();

    const overlayRef = this._overlayRef;
    const config = this._config;

    if (overlayRef) {
      // Detach (not dispose) so the pane survives while Angular's `animate.leave`
      // plays the panel's exit animation. A reused overlay keeps its ref for the
      // next open; a one-off overlay is disposed once the animation has finished,
      // so the pane is never torn down mid-animation.
      overlayRef.detach();

      const reuse = Boolean(config && config.reuse);
      if (!reuse) {
        this._overlayRef = null;
        disposeAfterLeaveAnimation(overlayRef);
      }
    }

    if (config && config.onClose) config.onClose(cause);
  }

  /**
   * Closes the pane once a scroll carries its origin out of view. A pane that only followed
   * its origin would be left on screen beside nothing — below a field that has scrolled away
   * under the top edge, or drawn over chrome the field has passed beneath — as no native
   * popup ever is: each either closes on scroll or keeps the page from scrolling. Every
   * ancestor scroll container registered with CDK's scroll dispatcher counts as an edge, the
   * viewport always does, and only a scroll of one of those or of the document can move the
   * origin, so nothing else is listened to.
   */
  private _watchOrigin(origin: Element): void {
    const originRef = new ElementRef(origin);
    const measure = () =>
      measureOriginVisibility(origin.getBoundingClientRect(), this._visibleBounds(originRef));

    this._originWatch = this._scrollDispatcher
      // No audit time: the check runs on the frame that moved the origin, as repositioning does.
      .ancestorScrolled(originRef, 0)
      .pipe(
        map(measure),
        startWith(measure()),
        pairwise(),
        filter(([previous, current]) => originLeftView(previous, current)),
      )
      .subscribe(() => this._close('scroll'));
  }

  /** Stops watching the origin of a pane that has closed or is being torn down. */
  private _unwatchOrigin(): void {
    if (!this._originWatch) return;
    this._originWatch.unsubscribe();
    this._originWatch = null;
  }

  /** The edges that can hide the origin: the viewport's, then each scroll container's. */
  private _visibleBounds(originRef: ElementRef<Element>): ViewBounds[] {
    const { width, height } = this._viewportRuler.getViewportSize();
    const containers = this._scrollDispatcher
      .getAncestorScrollContainers(originRef)
      .map(scrollable => scrollable.getElementRef().nativeElement.getBoundingClientRect());

    return [{ top: 0, right: width, bottom: height, left: 0 }, ...containers];
  }

  private _buildPositionStrategy(config: ConnectedOverlayConfig) {
    if (config.presentation === 'sheet') {
      return this._overlay.position().global().centerHorizontally().bottom('0');
    }

    let strategy = this._overlay
      .position()
      .flexibleConnectedTo(config.origin)
      .withPositions(config.positions);

    if (config.flexibleDimensions === false) strategy = strategy.withFlexibleDimensions(false);
    if (config.push === false) strategy = strategy.withPush(false);
    if (config.viewportMargin != null) {
      strategy = strategy.withViewportMargin(config.viewportMargin);
    }

    return strategy;
  }

  private _wireDismissal(overlayRef: OverlayRef, config: ConnectedOverlayConfig): void {
    const hasBackdrop = config.hasBackdrop ?? true;

    if (config.closeOnBackdropClick ?? hasBackdrop) {
      overlayRef
        .backdropClick()
        .pipe(takeUntilDestroyed(this._destroyRef))
        .subscribe(() => this._close('backdrop'));
    }

    if (config.closeOnOutsidePointer ?? !hasBackdrop) {
      overlayRef
        .outsidePointerEvents()
        .pipe(
          takeUntilDestroyed(this._destroyRef),
          filter(event => event.type === 'click' || event.type === 'auxclick'),
          filter(event => {
            const target = event.target;
            if (!config.insideElements || !(target instanceof Node)) return true;
            return !config.insideElements.some(element => element.contains(target));
          }),
          filter(event => {
            // Swallow exactly the first outside `auxclick` after an armed open —
            // the release of the right-click that opened a context menu — then
            // let every later outside pointer dismiss as usual.
            if (this._ignoreTrailingAuxClick && event.type === 'auxclick') {
              this._ignoreTrailingAuxClick = false;
              return false;
            }
            return true;
          }),
        )
        .subscribe(() => this._close('outside-pointer'));
    }

    if (config.closeOnEscape ?? true) {
      overlayRef
        .keydownEvents()
        .pipe(
          takeUntilDestroyed(this._destroyRef),
          filter(event => event.key === 'Escape'),
        )
        .subscribe(() => this._close('escape'));
    }
  }

  private _dispose(): void {
    this._unwatchOrigin();
    this._overlayRef?.dispose();
    this._overlayRef = null;
  }
}

/**
 * Creates an {@link OverlayManager} bound to the current injection context.
 * Call from a component/directive field initializer or constructor.
 */
export function createOverlayManager(): OverlayManager {
  return new OverlayManager();
}

/** The element an overlay is anchored to, or `null` for an overlay anchored to a point. */
function elementOf(origin: FlexibleConnectedPositionStrategyOrigin): Element | null {
  if (origin instanceof ElementRef) return origin.nativeElement;
  if (origin instanceof Element) return origin;
  return null;
}
