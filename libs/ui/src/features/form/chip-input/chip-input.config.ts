import { controlSize } from '../../../types';

/** Accessible names for the chip input's controls, overridable for localization. */
export interface ChipInputLabels {
  /** Accessible name for a chip's remove button, from the value the chip holds. */
  remove: (value: string) => string;
}

export interface ChipInputConfig {
  size: controlSize;
  placeholder: string;
  fluid: boolean;
  separator: string[];
  /** Accessible names for the controls, overridable for localization. */
  labels: ChipInputLabels;
}

export const DEFAULT_CHIP_INPUT_CONFIG: ChipInputConfig = {
  size: 'md',
  placeholder: '',
  fluid: false,
  separator: ['Enter'],
  labels: {
    remove: value => `Remove ${value}`,
  },
};
