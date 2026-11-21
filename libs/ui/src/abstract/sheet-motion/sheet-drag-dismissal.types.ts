import { Injector, Renderer2 } from '@angular/core';

/** What a `SheetDragDismissal` is fixed to for its lifetime. */
export interface SheetDragDismissalOptions {
  /** The custom property the stylesheet turns into the pane's translate. */
  property: string;
  /** The open overlay's scrim, which thins as the pane is dragged out; `null` without one. */
  backdrop: () => HTMLElement | null;
  /** Closes the overlay once a released drag has carried the pane out. */
  close: () => void;
  renderer: Renderer2;
  injector: Injector;
}
