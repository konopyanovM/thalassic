import { tabsItemsAlign, tabsOrientation, tabsVariant } from '../tabs';

export interface TabNavConfig {
  variant: tabsVariant;
  orientation: tabsOrientation;
  itemsAlign: tabsItemsAlign;
  divider: boolean;
  /**
   * Rounds a segmented strip's ends fully, into a pill, wherever the strip's
   * own `rounded` input is left unset.
   */
  rounded: boolean;
}

export const DEFAULT_TAB_NAV_CONFIG: TabNavConfig = {
  variant: 'flat',
  orientation: 'horizontal',
  itemsAlign: 'start',
  divider: false,
  rounded: false,
};
