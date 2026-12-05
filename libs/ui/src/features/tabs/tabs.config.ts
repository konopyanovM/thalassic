import {
  tabsHeaderAlign,
  tabsHeaderPosition,
  tabsItemsAlign,
  tabsOrientation,
  tabsVariant,
} from './tabs.types';

export interface TabsConfig {
  variant: tabsVariant;
  orientation: tabsOrientation;
  headerPosition: tabsHeaderPosition;
  headerAlign: tabsHeaderAlign;
  itemsAlign: tabsItemsAlign;
  /**
   * Rounds a segmented strip's ends fully, into a pill, wherever the strip's
   * own `rounded` input is left unset.
   */
  rounded: boolean;
}

export const DEFAULT_TABS_CONFIG: TabsConfig = {
  variant: 'flat',
  orientation: 'horizontal',
  headerPosition: 'start',
  headerAlign: 'stretch',
  itemsAlign: 'start',
  rounded: false,
};
