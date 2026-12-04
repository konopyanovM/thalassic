import { computed, Injectable, Signal, signal } from '@angular/core';

/**
 * Lets a control keep a player's chrome shown while it has something open that
 * the chrome must not fade out from under, such as a menu or a popover. Holds
 * are counted, so the chrome is free to hide again only once every control
 * that took one has let go.
 */
@Injectable()
export class MediaChromeController {
  // State
  /** Holds taken and not yet released. */
  private readonly _holds = signal(0);

  // Computed
  /** Whether at least one hold is outstanding. */
  public readonly held: Signal<boolean> = computed(() => this._holds() > 0);

  // Public methods
  /**
   * Keeps the chrome shown until the returned function is called. A hold never
   * expires by itself, so its taker releases it when what it had open closes
   * and when the taker itself is destroyed: one left behind keeps the chrome
   * shown for good. Calling the release again does nothing, so it may safely
   * run from more than one cleanup path.
   */
  public hold(): () => void {
    let released = false;
    this._holds.update(holds => holds + 1);

    return () => {
      if (released) return;
      released = true;
      this._holds.update(holds => holds - 1);
    };
  }
}
