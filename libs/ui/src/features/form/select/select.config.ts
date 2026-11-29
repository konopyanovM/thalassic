import { breakpoint } from '@thalassic/core';
import { controlSize } from '../../../types';
import { inputVariant } from '../input/input.types';

export interface SelectConfig {
  size: controlSize;
  variant: inputVariant;
  placeholder: string;
  fluid: boolean;
  clearable: boolean;
  /** Accessible name for the clear button, overridable for localization. */
  clearLabel: string;
  /** Renders the panel through a virtual-scroll viewport, windowing the option list. */
  virtualScroll: boolean;
  /** Fixed height of an option row, in pixels, when the panel is virtualized. */
  virtualScrollItemSize: number;
  /**
   * Opens the list as a bottom sheet on a small screen — at or below `sheetBelow` — for a list
   * too long to read comfortably in a panel beside the field on a phone. Off by default: a short
   * list reads well beside its field at any width.
   */
  sheet: boolean;
  /**
   * Breakpoint at or below which a control with `sheet` set opens its list as a bottom sheet;
   * `null` keeps every list beside its field.
   */
  sheetBelow: breakpoint | null;
}

export const DEFAULT_SELECT_CONFIG: SelectConfig = {
  size: 'md',
  variant: 'outlined',
  placeholder: '',
  fluid: false,
  clearable: false,
  clearLabel: 'Clear',
  virtualScroll: false,
  /**
   * The default option row: body-medium line-height (23px) plus block padding (2 × 8px).
   */
  virtualScrollItemSize: 39,
  sheet: false,
  sheetBelow: null,
};