import { effect, inject, Signal } from '@angular/core';
import { MediaChromeController } from './media-chrome-controller';

/**
 * Holds the player's chrome for as long as a signal is true, and lets go when
 * it turns false or the caller is destroyed, whichever comes first. For a
 * control with something that must not have the chrome fade out from under it:
 * an open menu, a drag in progress.
 *
 * Called in the injection context of a control inside a player. Where the
 * player has no chrome that hides, and so provides no
 * {@link MediaChromeController}, it does nothing.
 */
export const holdMediaChromeWhile = (active: Signal<boolean>): void => {
  const mediaChromeController = inject(MediaChromeController, { optional: true });
  if (!mediaChromeController) return;

  // The cleanup runs when the signal changes and on destroy alike, so a hold
  // is never left behind by a control that goes away mid-hold.
  effect(onCleanup => {
    if (!active()) return;
    onCleanup(mediaChromeController.hold());
  });
};
