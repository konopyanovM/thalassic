import {
  Tab as AriaTab,
  TabContent,
  TabList,
  TabPanel,
  Tabs as AriaTabs,
} from '@angular/aria/tabs';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  afterEveryRender,
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  InputSignal,
  InputSignalWithTransform,
  model,
  ModelSignal,
  Signal,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { Tab } from './tab';
import { TabsConfig } from './tabs.config';
import { TABS_CONFIG } from './tabs.token';
import {
  tabsHeaderAlign,
  tabsHeaderPosition,
  tabsItemsAlign,
  tabsOrientation,
  tabsVariant,
  tabValue,
} from './tabs.types';
import { slidingIndicator } from '../sliding-indicator';
import { SLIDING_TABS_VARIANTS } from './tabs.constants';

@Component({
  selector: 'tls-tabs',
  imports: [TabList, AriaTab, TabPanel, TabContent, NgTemplateOutlet],
  templateUrl: './tabs.html',
  hostDirectives: [AriaTabs],
  host: {
    class: 'tls-tabs',
    '[class]': 'hostClasses()',
  },
})
export class Tabs {
  // Injections
  private readonly _config: TabsConfig = inject(TABS_CONFIG);
  /** The tabs element, brought back into view when a tab is chosen under a stuck header. */
  private readonly _elementRef: ElementRef<HTMLElement> = inject(ElementRef);
  /** Schedules the scroll that follows a choice for after the new panel is drawn. */
  private readonly _injector = inject(Injector);
  /** Where the scrolling of any scroller holding the tabs is heard. */
  private readonly _document = inject(DOCUMENT);

  // Inputs
  public readonly variant: InputSignal<tabsVariant> = input<tabsVariant>(this._config.variant);
  public readonly orientation: InputSignal<tabsOrientation> = input<tabsOrientation>(
    this._config.orientation,
  );
  public readonly headerPosition: InputSignal<tabsHeaderPosition> = input<tabsHeaderPosition>(
    this._config.headerPosition,
  );
  public readonly headerAlign: InputSignal<tabsHeaderAlign> = input<tabsHeaderAlign>(
    this._config.headerAlign,
  );
  public readonly itemsAlign: InputSignal<tabsItemsAlign> = input<tabsItemsAlign>(
    this._config.itemsAlign,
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
  /**
   * Holds the header strip at the top of the scroller, offset by
   * `--tls-tabs-sticky-top`, while the panel beneath it scrolls by, lifted off
   * it by `--tls-tabs-stuck-shadow` for as long as it is held. A tab chosen
   * while the strip is held there brings the tabs back up to it, so the panel
   * newly shown opens at its start rather than part way down. A horizontal
   * strip that runs after its content (`headerPosition: 'end'`) has no top
   * edge to be held at, and is left in place.
   */
  public readonly stickyHeader: InputSignalWithTransform<boolean, unknown> = input<
    boolean,
    unknown
  >(this._config.stickyHeader, { transform: booleanAttribute });
  public readonly selected: ModelSignal<tabValue | undefined> = model<tabValue | undefined>(
    undefined,
  );

  /** Accessible name for the tablist. */
  public readonly ariaLabel = input<string | undefined>(undefined);
  public readonly ariaLabelledby = input<string | undefined>(undefined);

  // State
  protected tabs: Signal<readonly Tab[]> = contentChildren(Tab);
  /**
   * Whether the sticky header is held at the top of the scroller, with the
   * panel scrolling beneath it — the state in which it is lifted off the
   * panel. Read again on every scroll.
   */
  protected readonly isHeaderStuck = signal(false);

  // Queries
  /** Each tab's header control, in the order of the projected tabs. */
  private readonly _tabControls = viewChildren<ElementRef<HTMLButtonElement>>('tabControl');

  /** The strip the header items are laid out in. */
  private readonly _tabList = viewChild<ElementRef<HTMLElement>>('tabList');

  /** Each tab's header item, in the order of the projected tabs. */
  private readonly _tabItems = viewChildren<ElementRef<HTMLElement>>('tabItem');

  // Computed
  protected hostClasses = computed(() => {
    const className = 'tls-tabs';

    const array: string[] = [className];

    array.push(`${className}--${this.variant()}`);
    array.push(`${className}--${this.orientation()}`);
    array.push(`${className}--header-${this.headerPosition()}`);

    if (this._holdsHeader()) array.push(`${className}--sticky-header`);
    if (this._holdsHeader() && this.isHeaderStuck()) array.push(`${className}--header-stuck`);

    return array;
  });

  /**
   * The header strip uses the shared tab-header block (also rendered by
   * `tls-tab-nav`), so its variant/orientation/alignment modifiers live on the
   * strip element itself rather than on the tabs container.
   */
  protected headerClasses = computed(() => {
    const className = 'tls-tab-header';

    const array: string[] = [className];

    array.push(`${className}--${this.variant()}`);
    array.push(`${className}--${this.orientation()}`);
    array.push(`${className}--align-${this.headerAlign()}`);
    array.push(`${className}--items-${this.itemsAlign()}`);

    if (this.rounded()) array.push(`${className}--rounded`);

    return array;
  });

  /**
   * The header item a travelling mark sits on: the selected tab's, in a
   * treatment that marks the selection with a fill of its own shape.
   */
  private readonly _markedItem: Signal<HTMLElement | null> = computed(() => {
    if (!SLIDING_TABS_VARIANTS.has(this.variant())) return null;

    const selected = this.selected();
    const index = this.tabs().findIndex(tab => tab.value() === selected);
    const item = this._tabItems()[index];
    return item ? item.nativeElement : null;
  });

  /**
   * Whether the header is held at the top of the scroller: asked for, and on
   * a strip that leads its content or runs beside it.
   */
  private readonly _holdsHeader = computed(
    () =>
      this.stickyHeader() &&
      !(this.orientation() === 'horizontal' && this.headerPosition() === 'end'),
  );

  // Constructor
  constructor() {
    slidingIndicator({
      container: () => {
        const tabList = this._tabList();
        return tabList ? tabList.nativeElement : null;
      },
      target: this._markedItem,
      orientation: this.orientation,
    });

    afterRenderEffect(onCleanup => {
      if (!this._holdsHeader()) return;

      const view = this._document.defaultView;
      if (!view) return;

      // Read once a frame at most, however many scroll events a frame brings.
      let frame = 0;
      const measure = (): void => {
        frame = 0;
        this.isHeaderStuck.set(this._isHeaderStuck());
      };
      const onScroll = (): void => {
        if (frame === 0) frame = view.requestAnimationFrame(measure);
      };

      // A scroll event does not bubble, but is captured at the document: the
      // scroller the tabs sit in, whichever it is, reports there. A resized
      // window moves the header as surely as a scroll, without one.
      this._document.addEventListener('scroll', onScroll, { capture: true, passive: true });
      view.addEventListener('resize', onScroll, { passive: true });
      measure();
      onCleanup(() => {
        this._document.removeEventListener('scroll', onScroll, { capture: true });
        view.removeEventListener('resize', onScroll);
        if (frame !== 0) view.cancelAnimationFrame(frame);
      });
    });

    effect(() => {
      if (this.selected() !== undefined) return;

      const firstEnabledTab = this.tabs().find(tab => !tab.disabled());
      if (firstEnabledTab) this.selected.set(firstEnabledTab.value());
    });
  }

  // Public methods
  /**
   * Resolves arbitrary text (e.g. a URL query param) to the value of the tab it
   * names, so a caller can tell an actual tab from a stale or hand-edited
   * value. Returns `undefined` when no tab matches — including while the
   * projected tabs have not resolved yet, so a reactive caller can retry once
   * they have.
   */
  public findTabValue(text: string): tabValue | undefined {
    const match = this.tabs().find(tab => tab.value() === text);
    if (!match) return undefined;
    return match.value();
  }

  /**
   * Moves keyboard focus to the header control of the tab holding `value`.
   * Meant for a control inside a panel that switches to another tab: the
   * switch hides the panel and, with it, the element that had focus, which
   * would otherwise fall back to the document. Takes the value rather than
   * reading the selection, so a caller can focus the tab it has just selected
   * before the selection reaches this component.
   */
  public focusTab(value: tabValue): void {
    const index = this.tabs().findIndex(tab => tab.value() === value);
    const control = this._tabControls()[index];
    if (!control) return;
    control.nativeElement.focus();
  }

  // Protected methods
  /**
   * Selects the tab the person chose in the strip. With a sticky header held
   * away from the tabs' top edge, the panel shown in its place would open
   * wherever the previous one had been scrolled to; the tabs are scrolled back
   * up to the header instead. Whether the header is held is taken from the
   * last scroll rather than measured here: by the time a choice arrives the
   * panels may already have been swapped, and the new one not yet filled,
   * which for a moment cuts the tabs short and releases the header.
   */
  protected choose(value: tabValue | undefined): void {
    const shouldReturnToTop = this._holdsHeader() && this.isHeaderStuck();
    this.selected.set(value);
    if (!shouldReturnToTop) return;

    const view = this._document.defaultView;
    if (!view) return;

    // The new panel is created and then filled over more than one pass of the
    // render that follows, and a layout read between them clamps the scroller
    // to the shortened tabs. Holding the tabs at the header after every pass
    // until the frame is drawn lands them there however many passes it takes.
    // Instant, as the panel itself changes: a glide would scroll the reader
    // through content they did not ask to see.
    const hold = afterEveryRender(
      () => {
        this._elementRef.nativeElement.scrollIntoView({ block: 'start', behavior: 'instant' });
      },
      { injector: this._injector },
    );
    view.requestAnimationFrame(() => hold.destroy());
  }

  // Private methods
  /**
   * Whether the sticky header is held at the top of the scroller: it then sits
   * further down the tabs than its place at their top edge. The half pixel
   * absorbs rounding of fractional layout.
   */
  private _isHeaderStuck(): boolean {
    const tabList = this._tabList();
    if (!tabList) return false;

    const headerTop = tabList.nativeElement.getBoundingClientRect().top;
    const hostTop = this._elementRef.nativeElement.getBoundingClientRect().top;
    return headerTop > hostTop + 0.5;
  }
}
