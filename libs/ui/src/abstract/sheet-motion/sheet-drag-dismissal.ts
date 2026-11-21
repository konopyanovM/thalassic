import { PanEvent } from '@thalassic/core';
import { decideCommit } from './decide-commit';
import { drawnTranslation } from './drawn-translation';
import { SheetMotion } from './sheet-motion';
import { SheetDragDismissalOptions } from './sheet-drag-dismissal.types';

/**
 * Drags an overlay shown as a bottom sheet shut: the finger carries the pane
 * toward the bottom edge, and a release either sends it out and closes the
 * overlay or settles it back open. The sheet does not overshoot open, so travel
 * upward is clamped away.
 *
 * The owning component forwards its pane's pan events to the `on*` methods and
 * calls `reset` on every open; the pane binds `motion.state()` to its
 * `--dragging` / `--settling` classes, under which the stylesheet turns the
 * property named in the options into a translate.
 */
export class SheetDragDismissal {
  // State
  /** The pane's motion, whose state the stylesheet's drag and settle classes follow. */
  public readonly motion: SheetMotion;

  /** Set once a release commits to closing, so a late pan event cannot catch the leaving pane. */
  private _closing = false;

  /**
   * How far below its rest the pane was drawn when the drag began: 0 from
   * rest, the settle's position when caught mid-flight.
   */
  private _lead = 0;

  constructor(private readonly _options: SheetDragDismissalOptions) {
    this.motion = new SheetMotion({
      property: _options.property,
      // The scrim thins as the sheet leaves.
      backdropOpacity: progress => 1 - progress,
      renderer: _options.renderer,
      injector: _options.injector,
    });
  }

  // Public methods
  /** Readies a fresh open: the pane is stamped anew each time, so only this state carries over. */
  public reset(): void {
    this.motion.rest();
    this._closing = false;
  }

  public onPanStart(pane: HTMLElement, event: PanEvent): void {
    if (this._closing) return;

    // Caught mid-settle, the pane is picked up where it is drawn: the drag
    // stops the settle's transition, which would otherwise leave it at the
    // settle's end.
    this._lead = this.motion.state() === 'settling' ? drawnTranslation(pane).y : 0;
    // The pane is sized by its content, so only the rendered box is authoritative.
    this.motion.begin({
      panel: pane,
      backdrop: this._options.backdrop(),
      extent: pane.getBoundingClientRect().height,
    });
    this.motion.follow(Math.max(0, this._travel(event)));
  }

  /**
   * Fired outside the Angular zone (see `PanDirective.panMove`), so it writes
   * to the DOM directly and never touches a signal.
   */
  public onPanMove(event: PanEvent): void {
    if (this._closing) return;
    this.motion.follow(Math.max(0, this._travel(event)));
  }

  public onPanEnd(event: PanEvent): void {
    if (this._closing) return;

    const extent = this.motion.extent;
    const travel = Math.max(0, this._travel(event));
    const progress = extent > 0 ? travel / extent : 0;

    if (decideCommit(event.velocityY, progress)) {
      // A finger that carried the pane past the edge has already hidden it: it
      // leaves from there rather than travelling back to the edge unseen.
      this._close(Math.max(extent, travel), event.velocityY);
      return;
    }

    // The drag runs down the offset's own axis, so the finger's velocity is
    // already signed along it.
    this.motion.settle(0, () => this.motion.rest(), event.velocityY);
  }

  public onPanCancel(): void {
    if (this._closing) return;
    this.motion.settle(0, () => this.motion.rest());
  }

  // Private methods
  /** Travel toward the bottom edge in px: where the drag picked the pane up, plus the finger's travel since. */
  private _travel(event: PanEvent): number {
    return this._lead + event.deltaY;
  }

  /**
   * Continues the drag out to `target` px — past the bottom edge, or further
   * where the finger already went — at the finger's `velocity`, and closes on
   * arrival. A dismissal that began as a drag must not route through the
   * leave keyframe: that starts from the fully open position, so the pane
   * would snap back for a frame before leaving — the stylesheet stands the
   * keyframe down while the drag state classes are on.
   */
  private _close(target: number, velocity: number): void {
    this._closing = true;
    this.motion.settle(target, () => this._options.close(), velocity);
  }
}
