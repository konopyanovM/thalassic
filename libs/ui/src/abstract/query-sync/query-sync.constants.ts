/**
 * The `info` every query-sync directive navigates with. Its navigation writes
 * a control's state into the address of the page already on screen — a tab
 * chosen, a page of results turned — and never replaces that page, so
 * whatever manages the page's scroll across navigations can leave it where it
 * is: the control owns any scrolling its change implies.
 */
export const QUERY_SYNC_NAVIGATION: unique symbol = Symbol('query-sync-navigation');
