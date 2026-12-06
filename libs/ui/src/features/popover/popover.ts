import { FocusTrap, FocusTrapFactory } from '@angular/cdk/a11y';
import { ConnectedPosition } from '@angular/cdk/overlay';
import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  inject,
  Injector,
  input,
  output,
  Renderer2,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import {
  DEFAULT_PAN_CONFIG,
  DRAG_DISMISS_POINTER_TYPES,
  PAN_CONFIG,
  PanDirective,
  Point,
  ViewportService,
} from '@thalassic/core';
import { createOverlayManager, overlayCloseCause } from '../../abstract/overlay';
import { SheetDragDismissal } from '../../abstract/sheet-motion';
import { overlayPosition } from '../../types';
import { buildOverlayPositions } from '../../utils';
import { POPOVER_CONFIG } from './popover.token';

@Component({
  selector: 'tls-popover',
  imports: [PanDirective],
  providers: [
    // The sheet's dismissal drag runs down the vertical axis only, from the
    // pointers that drag panels shut anywhere else; whether the gesture is
    // live at all is driven per open through the panel's `tlsPan` binding, so
    // the config's own flag stays off.
    {
      provide: PAN_CONFIG,
      useValue: {
        ...DEFAULT_PAN_CONFIG,
        axis: 'y',
        enabled: false,
        pointerTypes: DRAG_DISMISS_POINTER_TYPES,
      },
    },
  ],
  host: {
    // Nothing renders in place — the panel lives in an overlay — so the host
    // leaves the flow rather than claiming a slot (and a flex/grid gap) as an
    // invisible empty box.
    style: 'display: none',
  },
  template: `
    <ng-template #content>
      <div
        #sheetPane
        class="tls-popover"
        [class.tls-popover--sheet]="isSheet()"
        [class.tls-popover--dragging]="sheetDismissal.motion.state() === 'dragging'"
        [class.tls-popover--settling]="sheetDismissal.motion.state() === 'settling'"
        animate.enter="tls-popover--enter"
        animate.leave="tls-popover--leave"
        [id]="id"
        role="dialog"
        [attr.aria-modal]="isSheet()"
        tabindex="-1"
        [attr.aria-label]="ariaLabel() ?? null"
        [tlsPan]="isSheet()"
        (panStart)="sheetDismissal.onPanStart(sheetPane, $event)"
        (panMove)="sheetDismissal.onPanMove($event)"
        (panEnd)="sheetDismissal.onPanEnd($event)"
        (panCancel)="sheetDismissal.onPanCancel()"
      >
        @if (isSheet()) {
          <div class="tls-popover__grabber" aria-hidden="true"></div>
        }
        <ng-content></ng-content>
      </div>
    </ng-template>
  `,
})
export class Popover {
  private static _counter = 0;

  private readonly _config = inject(POPOVER_CONFIG);
  private readonly _overlay = createOverlayManager();
  private readonly _focusTrapFactory = inject(FocusTrapFactory);
  private readonly _document = inject(DOCUMENT);
  private readonly _injector = inject(Injector);
  private readonly _renderer = inject(Renderer2);
  /**
   * Optional: only apps that call `provideViewport()` register it, and without
   * it the `sheet` behaviour simply stays off.
   */
  private readonly _viewportService = inject(ViewportService, { optional: true });

  /** What held focus when the panel opened, handed focus back as it closes. */
  private _returnFocusTo: HTMLElement | null = null;

  /** Keeps Tab within the panel while it holds focus. */
  private _focusTrap: FocusTrap | null = null;

  private readonly _templateRef = viewChild.required<TemplateRef<unknown>>('content');

  public readonly id = `tls-popover-${++Popover._counter}`;
  public readonly isOpen = this._overlay.isOpen;

  public readonly position = input<overlayPosition>(this._config.position);
  public readonly offset = input<Point>(this._config.offset);
  /** Minimum gap in px kept between the panel and the viewport's edges. */
  public readonly viewportMargin = input<number>(this._config.viewportMargin);
  /**
   * Keep the panel within the viewport, inside the viewport margin, however tall
   * its content: it is capped at the viewport's height and shrinks to the room
   * beside its trigger, sliding along its side where that room runs short.
   * Without it a panel too tall to fit is pushed on screen at full height and
   * runs off the viewport. The content that may outgrow the panel has to scroll
   * within it.
   */
  public readonly shrinkToFit = input(false, { transform: booleanAttribute });
  public readonly ariaLabel = input<string | undefined>(undefined);
  /**
   * Extra class(es) placed on the overlay pane, so one popover can carry its own
   * treatment where the shared one does not fit.
   *
   * The pane sits outside every component's template and carries no style
   * encapsulation attribute, so a consumer's scoped rules cannot otherwise reach
   * it. A class named here is the handle they get. The panel declares its own
   * `--tls-popover-*` properties, which beat anything inherited from the pane, so
   * a rule that retunes one has to name the panel too: `.<class> .tls-popover`.
   */
  public readonly panelClass = input<string | string[] | undefined>(undefined);
  /**
   * Whether a backdrop covers the page while the panel is open, so the press that dismisses
   * the panel goes no further. Without one, a press elsewhere closes the panel and lands where
   * it was aimed, focusing another field on the first press, while presses on the element the
   * panel opened from are left to that element.
   */
  public readonly backdrop = input(true, { transform: booleanAttribute });
  /**
   * Leave focus where it is when the panel is pressed, for a panel that is only pointed at
   * while its owner keeps focus: picking from it then never blurs the field it belongs to.
   * Leave it off for a panel holding a text field, which a press has to be able to focus.
   *
   * Such a panel also leaves focus with its owner as it opens. Any other panel takes focus
   * itself, on its first control, and holds Tab while it is open: it is drawn at the end of
   * the page, so focus left behind could never reach it, and focus tabbing on past it would
   * fall off the page.
   */
  public readonly keepFocusOnPress = input(false, { transform: booleanAttribute });
  /**
   * Opens the panel as a bottom sheet on a small screen — at or below the configured
   * `sheetBelow` breakpoint, and never where the config names none. For a panel of controls
   * a person works through on a phone, such as filters; a small panel tied to the spot it
   * opened from, such as a swatch picker beside a tile, stays beside it.
   *
   * A sheet is modal: it always takes a backdrop and blocks the page's scroll, whatever
   * `backdrop` says, takes focus whatever `keepFocusOnPress` says, and it is dismissed by
   * the backdrop, Escape, or a drag toward the bottom edge.
   */
  public readonly sheet = input(false, { transform: booleanAttribute });

  /** Emits after the panel closes, with what closed it. */
  public readonly closed = output<overlayCloseCause>();

  /**
   * Whether the current open presents as a bottom sheet. Captured per open —
   * not derived live — so a viewport resize mid-open cannot restyle a pane the
   * overlay has already placed the other way.
   */
  protected readonly isSheet = signal(false);

  /**
   * The sheet's dismissal drag: the finger's hold on the panel, its travel out
   * past the bottom edge and the settle after release.
   */
  protected readonly sheetDismissal = new SheetDragDismissal({
    property: '--tls-popover-drag',
    backdrop: () => this._overlay.backdropElement,
    close: () => this._overlay.close(),
    renderer: this._renderer,
    injector: this._injector,
  });

  private readonly _positions = computed<ConnectedPosition[]>(() =>
    buildOverlayPositions(this.position(), this.offset()),
  );

  // Public methods
  public open(trigger: MouseEvent | HTMLElement): void {
    const originElement: HTMLElement =
      trigger instanceof MouseEvent ? (trigger.currentTarget as HTMLElement) : trigger;
    const isSheet = this.sheet() && this._prefersSheet();
    this.isSheet.set(isSheet);
    this.sheetDismissal.reset();

    this._overlay.open({
      content: this._templateRef(),
      origin: originElement,
      positions: this._positions(),
      viewportMargin: this.viewportMargin(),
      shrinkToFit: this.shrinkToFit(),
      panelClass: this.panelClass(),
      ...(isSheet ? { presentation: 'sheet' as const } : { hasBackdrop: this.backdrop() }),
      insideElements: [originElement],
      // A sheet is modal, covering the page its owner sits on: focus left
      // behind with the owner would sit under the backdrop, out of reach, so a
      // sheet takes focus whatever `keepFocusOnPress` says.
      keepFocusOnPanePress: !isSheet && this.keepFocusOnPress(),
      onClose: cause => {
        this._returnFocus(cause);
        this.closed.emit(cause);
      },
    });

    if (isSheet || !this.keepFocusOnPress()) this._takeFocusOnceShown();
  }

  public close(): void {
    this._overlay.close();
  }

  public toggle(trigger: MouseEvent | HTMLElement): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open(trigger);
    }
  }

  // Private methods
  /** Whether the viewport sits at or below the configured sheet breakpoint. */
  private _prefersSheet(): boolean {
    const sheetBelow = this._config.sheetBelow;
    if (!sheetBelow || !this._viewportService) return false;

    return this._viewportService.isBelow(sheetBelow)();
  }

  /**
   * Moves focus into the panel once it is drawn — to the control marked `cdkFocusInitial`,
   * or else the first one — and holds Tab within it. A panel with nothing to focus takes
   * focus itself, so focus never stays behind on a page the panel covers.
   */
  private _takeFocusOnceShown(): void {
    const focused = this._document.activeElement;
    this._returnFocusTo = focused instanceof HTMLElement ? focused : null;

    afterNextRender(
      () => {
        const panel = this._document.getElementById(this.id);
        if (!panel) return;

        this._focusTrap = this._focusTrapFactory.create(panel);
        if (!this._focusTrap.focusInitialElement()) panel.focus();
      },
      { injector: this._injector },
    );
  }

  /**
   * Hands focus back to where it was when the panel opened: after Escape, or the owner
   * closing it. Not after a press outside, where focus already belongs to whatever was
   * pressed; nor once focus has left the panel for somewhere else, which keeps it. After a
   * scroll carried the trigger out of view, focus returns without scrolling it back.
   */
  private _returnFocus(cause: overlayCloseCause): void {
    if (this._focusTrap) {
      this._focusTrap.destroy();
      this._focusTrap = null;
    }

    const target = this._returnFocusTo;
    this._returnFocusTo = null;
    if (cause === 'outside-pointer' || !target) return;

    const focused = this._document.activeElement;
    const panel = this._document.getElementById(this.id);
    const focusInPanel = panel !== null && panel.contains(focused);
    if (!focusInPanel && focused !== this._document.body) return;

    target.focus({ preventScroll: cause === 'scroll' });
  }
}
