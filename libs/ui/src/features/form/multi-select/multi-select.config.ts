import { breakpoint } from '@thalassic/core';
import { controlSize } from '../../../types';

export interface MultiSelectConfig {
  size: controlSize;
  placeholder: string;
  fluid: boolean;
  clearable: boolean;
  maxLabels: number;
  /** Accessible name for the clear button, overridable for localization. */
  clearLabel: string;
  /** Trigger label when more than `maxLabels` options are selected, overridable for localization. */
  selectedCountLabel: (count: number) => string;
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
  /** Label of the button that closes the list when it is shown as a sheet, overridable for localization. */
  doneLabel: string;
}

export const DEFAULT_MULTI_SELECT_CONFIG: MultiSelectConfig = {
  size: 'md',
  placeholder: '',
  fluid: false,
  clearable: false,
  maxLabels: 2,
  clearLabel: 'Clear',
  selectedCountLabel: count => `${count} selected`,
  virtualScroll: false,
  /**
   * The default option row: body-medium line-height (23px) plus block padding (2 × 8px).
   */
  virtualScrollItemSize: 39,
  sheet: false,
  sheetBelow: null,
  doneLabel: 'Done',
};
