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
  /**
   * Holds the header strip at the top of the scroller while its panel scrolls
   * beneath it, wherever the strip's own `stickyHeader` input is left unset.
   */
  stickyHeader: boolean;
}

export const DEFAULT_TABS_CONFIG: TabsConfig = {
  variant: 'flat',
  orientation: 'horizontal',
  headerPosition: 'start',
  headerAlign: 'stretch',
  itemsAlign: 'start',
  rounded: false,
  stickyHeader: false,
};
