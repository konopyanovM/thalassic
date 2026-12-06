import { breakpoint, Point } from '@thalassic/core';
import { overlayPosition } from '../../types';

export interface PopoverConfig {
  position: overlayPosition;
  offset: Point;
  /**
   * Minimum gap in px kept between the panel and the viewport's edges when the
   * panel has to be pushed or shrunk to stay on screen.
   */
  viewportMargin: number;
  /**
   * Breakpoint at or below which a popover that opts in with `sheet` opens as a
   * bottom sheet instead of an anchored panel: a small viewport rarely fits a
   * floating panel beside its trigger, and a thumb-reachable sheet is the
   * platform-native surface there. `null` keeps every popover anchored. Takes
   * effect only when the app provides the viewport (`provideViewport()`).
   */
  sheetBelow: breakpoint | null;
}

export const DEFAULT_POPOVER_CONFIG: PopoverConfig = {
  position: 'bottom',
  offset: { x: 0, y: 4 },
  viewportMargin: 8,
  sheetBelow: null,
};
