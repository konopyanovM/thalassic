import {
  booleanAttribute,
  computed,
  contentChildren,
  Directive,
  ElementRef,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  Signal,
} from '@angular/core';
import { slidingIndicator } from '../sliding-indicator';
import { SLIDING_TABS_VARIANTS, tabsItemsAlign, tabsOrientation, tabsVariant } from '../tabs';
import { TabLinkDirective } from './tab-link.directive';
import { TabNavConfig } from './tab-nav.config';
import { TAB_NAV_CONFIG } from './tab-nav.token';

/**
 * Tab-styled navigation strip: a `<nav>` of router links that shares the
 * tab-header visuals of `tls-tabs` while keeping link semantics.
 *
 * Unlike `tls-tabs`, this is deliberately not a `tablist` — links that
 * navigate to routes have no tabpanels, so per the WAI-ARIA guidance they
 * stay a navigation landmark with `aria-current="page"` on the active link
 * (set by `tlsTabLink`). Sitting on the consumer's own `<nav>`, the landmark
 * role and `aria-label` apply natively and need no forwarding.
 *
 * ```html
 * <nav tlsTabNav aria-label="Settings">
 *   <a tlsTabLink routerLink="profile" routerLinkActive>Profile</a>
 *   <a tlsTabLink routerLink="security" routerLinkActive>Security</a>
 * </nav>
 * ```
 *
 * Set `divider` to draw a separator between every pair of links. The
 * separators are presentational only — they carry no semantics and are not
 * announced to assistive technology.
 */
@Directive({
  selector: 'nav[tlsTabNav]',
  host: {
    class: 'tls-tab-nav tls-tab-header',
    '[class]': 'hostClasses()',
  },
})
export class TabNavDirective {
  // Injections
  private readonly _config: TabNavConfig = inject(TAB_NAV_CONFIG);
  private readonly _elementRef: ElementRef<HTMLElement> = inject(ElementRef);

  // Inputs
  public readonly variant: InputSignal<tabsVariant> = input<tabsVariant>(this._config.variant);
  public readonly orientation: InputSignal<tabsOrientation> = input<tabsOrientation>(
    this._config.orientation,
  );
  public readonly itemsAlign: InputSignal<tabsItemsAlign> = input<tabsItemsAlign>(
    this._config.itemsAlign,
  );
  public readonly divider: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this._config.divider,
    { transform: booleanAttribute },
  );
  /**
   * Rounds a segmented strip's ends fully, into a pill, with the selected pill
   * concentric inside it. A strip of another treatment, or a column, keeps its
   * own corners.
   */
  public readonly rounded: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this._config.rounded,
    { transform: booleanAttribute },
  );

  // Queries
  /** The strip's links, wherever in it they sit. */
  private readonly _links: Signal<readonly TabLinkDirective[]> = contentChildren(TabLinkDirective, {
    descendants: true,
  });

  // Computed
  /**
   * The link a travelling mark sits on: the active one, in a treatment that
   * marks it with a fill of its own shape.
   */
  private readonly _markedLink: Signal<HTMLElement | null> = computed(() => {
    if (!SLIDING_TABS_VARIANTS.has(this.variant())) return null;

    const active = this._links().find(link => link.isActive());
    return active ? active.elementRef.nativeElement : null;
  });

  protected hostClasses: Signal<string[]> = computed(() => {
    const className = 'tls-tab-header';

    const array: string[] = ['tls-tab-nav', className];

    array.push(`${className}--${this.variant()}`);
    array.push(`${className}--${this.orientation()}`);
    array.push(`${className}--items-${this.itemsAlign()}`);

    if (this.divider()) array.push(`${className}--divided`);
    if (this.rounded()) array.push(`${className}--rounded`);

    return array;
  });

  // Constructor
  constructor() {
    slidingIndicator({
      container: () => this._elementRef.nativeElement,
      target: this._markedLink,
      orientation: this.orientation,
    });
  }
}
