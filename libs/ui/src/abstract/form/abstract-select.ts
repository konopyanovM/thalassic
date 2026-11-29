import { InputModalityDetector } from '@angular/cdk/a11y';
import {
  afterRenderEffect,
  computed,
  contentChild,
  Directive,
  DOCUMENT,
  ElementRef,
  inject,
  Injector,
  input,
  InputSignal,
  InputSignalWithTransform,
  linkedSignal,
  Renderer2,
  Signal,
  signal,
  TemplateRef,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { breakpoint, DRAG_DISMISS_POINTER_TYPES, ViewportService } from '@thalassic/core';
import { VirtualScroll } from '../../features/virtual-scroll';
import { ConnectedOverlayConfig, createOverlayManager } from '../overlay';
import { SheetDragDismissal } from '../sheet-motion';
import { OPTION_SHEET_DRAG_PROPERTY } from './abstract-select.constants';
import { selectTemplateContext } from './abstract-select.types';
import { labelsOf } from './labels-of';
import {
  collectOptionGroups,
  groupOptions,
  normalizeOptions,
  Option,
  OptionGroup,
  optionInput,
} from './options';
import { ValueFormControl } from './value-form-control';
import { controlSize } from '../../types';

/**
 * Shared base for the single {@link Select} and {@link MultiSelect} controls.
 * Owns everything the two listbox-combobox controls have in common: the option
 * inputs, the connected overlay lifecycle, roving `aria-activedescendant`
 * navigation, and the keyboard handler. The per-control differences (the value
 * shape, the selected-state check, how the trigger label is built and what a
 * commit does) are expressed through the abstract members below.
 */
@Directive()
export abstract class AbstractSelect<T, V, ValueType> extends ValueFormControl<ValueType> {
  protected readonly overlay = createOverlayManager();

  private readonly _document: Document = inject(DOCUMENT);
  private readonly _injector = inject(Injector);
  private readonly _renderer = inject(Renderer2);
  private readonly _inputModalityDetector = inject(InputModalityDetector);
  /**
   * Optional: only apps that call `provideViewport()` register it, and without it every list
   * opens beside its field.
   */
  private readonly _viewportService = inject(ViewportService, { optional: true });

  private readonly triggerElement = viewChild<ElementRef<HTMLElement>>('trigger');
  private readonly panelTemplate = viewChild<TemplateRef<void>>('panel');
  private readonly virtualScrollRef = viewChild(VirtualScroll);

  /**
   * Whether the panel has already been rendered open, distinguishing the render that
   * opens it from the ones that follow while it stays open.
   */
  private _panelWasOpen = false;

  /**
   * Whether the virtualized viewport last rendered with nothing in it. Its height is sized to
   * the options, so an empty list collapses it to zero — and a measurement taken then would
   * describe a viewport that no longer exists once options arrive.
   */
  private _viewportWasCollapsed = true;

  /**
   * The option the list opened on — the current choice, or the first that can be chosen —
   * which the first render of an open panel brings into view even while no option is active.
   */
  private _openingIndex = -1;

  /**
   * Keeps the active option visible inside the scrolling panel. Focus stays on the
   * trigger and only `aria-activedescendant` moves, so the browser never scrolls the
   * option list on its own — every write of `activeIndex` (keyboard navigation, the
   * initial index on open, a filter narrowing the list) has to be followed by an
   * explicit scroll. Running after render guarantees the option's element exists even
   * when the same change re-rendered the list. `nearest` leaves an already-visible
   * option where it is, so pointer-driven activation never causes a scroll.
   */
  private readonly _scrollActiveOptionIntoView = afterRenderEffect(() => {
    const isOpen = this.isOpen();
    const wasOpen = this._panelWasOpen;
    this._panelWasOpen = isOpen;
    if (!isOpen) return;

    const virtualScroll = this.virtualScrollRef();
    // The option elements are re-created when the visible list changes, so the scroll
    // has to re-run then too, not only when the index moves.
    const optionCount = this.visibleOptions().length;
    const viewportWasCollapsed = this._viewportWasCollapsed;
    this._viewportWasCollapsed = optionCount === 0;

    // The overlay pane is attached (and re-attached — it is reused across opens) after the
    // panel's view is created, so the viewport's cached measurement is stale until it is
    // re-measured in the first render of an open panel. A panel opened on an empty list —
    // everything filtered out, or a list still being fetched — measures a viewport of no
    // height, so the first options to arrive call for a fresh measurement too.
    if (virtualScroll && (!wasOpen || (viewportWasCollapsed && optionCount > 0))) {
      virtualScroll.checkViewportSize();
    }

    // A list opened with no active option still opens on the current choice.
    const index = this.activeIndex() < 0 && !wasOpen ? this._openingIndex : this.activeIndex();
    if (index < 0) return;

    if (virtualScroll) {
      // `aria-activedescendant` may only reference a rendered element; scrolling the
      // index into view keeps it inside the rendered window, and the viewport's render
      // buffers cover the moment between the index moving and the window following.
      virtualScroll.scrollIndexIntoView(index);
      return;
    }

    const option = this._document.getElementById(this.optionId(index));
    if (option) option.scrollIntoView({ block: 'nearest' });
  });

  /**
   * Consumer template rendered inside each option button in place of the plain
   * label (`<ng-template #option let-context>`). The button itself — and with it
   * the option's ARIA, activation, and hover behavior — stays owned by the
   * control; the template only customizes the visual content.
   */
  protected readonly optionTemplate =
    contentChild<TemplateRef<selectTemplateContext<T, V>>>('option');

  // Shared inputs (config-independent)
  public readonly options: InputSignal<optionInput<T>[]> = input<optionInput<T>[]>([]);
  public readonly optionLabel = input<keyof T | undefined>(undefined);
  public readonly optionValue = input<keyof T | undefined>(undefined);
  public readonly optionDisabled = input<keyof T | undefined>(undefined);
  /**
   * Key of the option property naming the group it is listed under. The panel lists each group
   * under its own heading, as a `role="group"` named by that heading, in the order the groups
   * first appear; options naming no group are listed bare. A virtualized panel keeps the grouped
   * order but draws no headings, as its rows all share one fixed height.
   */
  public readonly optionGroup = input<keyof T | undefined>(undefined);
  public readonly tabindex = input<string | number>(0);

  // Config-defaulted inputs are declared by each concrete control.
  public abstract readonly placeholder: InputSignal<string>;
  public abstract readonly size: InputSignal<controlSize>;
  public abstract readonly fluid: InputSignalWithTransform<boolean, unknown>;
  public abstract readonly clearable: InputSignalWithTransform<boolean, unknown>;
  /** Renders the panel through a virtual-scroll viewport, windowing the option list. */
  public abstract readonly virtualScroll: InputSignalWithTransform<boolean, unknown>;
  /** Fixed height of an option row, in pixels, when the panel is virtualized. */
  public abstract readonly virtualScrollItemSize: InputSignalWithTransform<number, unknown>;

  protected readonly isOpen: Signal<boolean> = this.overlay.isOpen;

  /**
   * Whether the list on screen is shown as a bottom sheet. Captured per open — not derived
   * live — so a viewport resize mid-open cannot restyle a pane the overlay has already placed
   * the other way.
   */
  protected readonly presentsAsSheet: WritableSignal<boolean> = signal(false);

  /** The drag that carries the list shut while it is shown as a sheet. */
  protected readonly sheetDismissal = new SheetDragDismissal({
    property: OPTION_SHEET_DRAG_PROPERTY,
    backdrop: () => this.overlay.backdropElement,
    close: () => this.close(),
    renderer: this._renderer,
    injector: this._injector,
  });

  /** Pointers that may drag a sheet shut: a finger or a pen, never a mouse. */
  protected readonly sheetDragPointerTypes: readonly string[] = DRAG_DISMISS_POINTER_TYPES;

  protected readonly normalizedOptions: Signal<Option<V>[]> = computed(() =>
    normalizeOptions<T, V>(this.options(), {
      label: this.optionLabel(),
      value: this.optionValue(),
      disabled: this.optionDisabled(),
      group: this.optionGroup(),
    }),
  );

  /**
   * Options actually shown in the panel and traversed by keyboard navigation, in the order they
   * are listed — each group's options gathered together. Defaults to the full normalized list; a
   * filtering control (an editable combobox) narrows it via {@link filterVisibleOptions}.
   * `activeIndex` always indexes into this list, never the raw one.
   */
  protected readonly visibleOptions: Signal<Option<V>[]> = computed(() =>
    this.filterVisibleOptions(groupOptions(this.normalizedOptions())),
  );

  /**
   * The visible options split into the groups the panel lists them under. A group the filter has
   * emptied is not listed at all, so no heading ever stands over nothing.
   */
  protected readonly optionGroups: Signal<OptionGroup<V>[]> = computed(() =>
    collectOptionGroups(this.visibleOptions()),
  );

  /**
   * Index of the option keyboard navigation rests on, within `visibleOptions`; −1
   * means none. When the visible list changes under it (the options swapped while the
   * panel is open), an index that fell out of range snaps to the last enabled option,
   * so `aria-activedescendant` never references an element that no longer exists.
   */
  protected readonly activeIndex: WritableSignal<number> = linkedSignal<Option<V>[], number>({
    source: this.visibleOptions,
    computation: (options, previous) => {
      if (previous === undefined) return -1;
      if (previous.value < options.length) return previous.value;

      for (let index = options.length - 1; index >= 0; index--) {
        if (!options[index].disabled) return index;
      }
      return -1;
    },
  });

  protected readonly activeDescendantId: Signal<string | null> = computed(() => {
    const index = this.activeIndex();
    if (index < 0) return null;
    return this.optionId(index);
  });

  /**
   * Height of the virtualized option viewport: sized to the options, capped so the
   * panel — viewport plus its block padding — never exceeds the panel's max-height.
   * A short list therefore produces a short panel instead of an empty scroll area.
   * Bound to the viewport's `--tls-virtual-scroll-height` custom property.
   */
  protected readonly virtualPanelHeight: Signal<string> = computed(() => {
    const prefix = this.panelCssVariablePrefix;
    const contentHeight = this.visibleOptions().length * this.virtualScrollItemSize();
    return `min(${contentHeight}px, calc(var(${prefix}-max-height) - 2 * var(${prefix}-padding-block)))`;
  });

  protected readonly hostClasses: Signal<string[]> = computed(() => {
    const array: string[] = [this.hostClassBase];

    if (this.isOpen()) array.push(`${this.hostClassBase}--open`);
    array.push(`${this.CLASS_NAME}--${this.size()}`);
    if (this.fluid()) array.push(`${this.CLASS_NAME}--fluid`);

    return array.concat(this.hostModifierClasses(), this.controlClasses());
  });

  protected get listboxId(): string {
    return `${this.uniqueId}-listbox`;
  }

  // Per-control hooks
  protected abstract readonly uniqueId: string;
  protected abstract readonly hostClassBase: string;
  protected abstract readonly panelClass: string;
  /**
   * Whether the panel takes exactly the field's width instead of starting at it. A list of
   * fixed choices may grow past the field so a long option reads whole, as a native select's
   * does; a list of suggestions for typed text stays as wide as the text it completes.
   */
  protected readonly panelMatchesFieldWidth: boolean = false;
  /**
   * Prefix of the control's panel custom properties; `<prefix>-max-height` and
   * `<prefix>-padding-block` must exist under it, as they size the virtualized viewport.
   */
  protected abstract readonly panelCssVariablePrefix: string;
  protected abstract readonly hasValue: Signal<boolean>;
  /** Whether `option` is part of the current selection (scalar or array, per control). */
  protected abstract isOptionSelected(option: Option<V>): boolean;
  /** Index the active option starts on when the panel opens. */
  protected abstract getInitialActiveIndex(): number;
  /** Apply the active option's selection when committed via mouse or keyboard. */
  protected abstract commitActiveOption(option: Option<V>): void;
  /** Reset the control to its empty value. */
  protected abstract clear(): void;

  /**
   * Host modifiers only one control has — a state or a variant — listed alongside the shared ones.
   * Read from within the host-class computation, so signals a control reads here stay reactive.
   */
  protected hostModifierClasses(): string[] {
    return [];
  }

  /**
   * Narrows the option list shown in the panel. The listbox controls show every option; an editable
   * combobox overrides this to filter by the typed query.
   */
  protected filterVisibleOptions(options: Option<V>[]): Option<V>[] {
    return options;
  }

  /**
   * Breakpoint at or below which the list opens as a bottom sheet; `null` keeps it beside the
   * field at every width. A control offering the sheet overrides this.
   */
  protected sheetBreakpoint(): breakpoint | null {
    return null;
  }

  /** Hook invoked after the panel has closed, once the trigger has regained focus. */
  protected onClosed(): void {
    // No-op by default; an editable combobox overrides this to reconcile its text.
  }

  // Public methods
  /**
   * Focus lands on the trigger and the panel opens with it: the value of an option-list
   * control lives in the list, so handing the control over without showing the list
   * would stop one step short of what was asked for.
   */
  public override activate(): void {
    this.focus();
    this.open();
  }

  // Protected methods
  /** The trigger is the control's single focusable element; the panel is elsewhere. */
  protected override focusTarget(): HTMLElement | null {
    const triggerElement = this.triggerElement();
    if (!triggerElement) return null;

    return triggerElement.nativeElement;
  }

  protected open(): void {
    const triggerElement = this.triggerElement();
    const panelTemplate = this.panelTemplate();
    if (this.notInteractive() || this.isOpen() || !triggerElement || !panelTemplate) return;

    const sheet = this._prefersSheet();
    this.presentsAsSheet.set(sheet);
    this.sheetDismissal.reset();

    // Anchored to the frame rather than the trigger inside it, so the panel lines up with
    // the field's outer edges.
    const frameElement = this.frameElement();

    this.overlay.open({
      content: panelTemplate,
      origin: frameElement,
      positions: [
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
        { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
      ],
      panelClass: this.panelClass,
      keepFocusOnPanePress: true,
      // The control handles Escape itself via the trigger's keydown handler.
      closeOnEscape: false,
      reuse: true,
      // A sheet keeps the modal dismissal a sheet implies: the scrim and the blocked scroll the
      // overlay gives it, closing on a press of the scrim.
      ...(sheet
        ? { presentation: 'sheet' as const }
        : this._besideFieldPlacement(frameElement, triggerElement.nativeElement)),
      onClose: cause => {
        this.activeIndex.set(-1);
        this.restoreFocusAfterPanel(cause);
        this.onClosed();
      },
    });

    this._openingIndex = this.getInitialActiveIndex();
    // A sheet a finger opened marks no option active: the mark is the keyboard's place in the
    // list, and under a finger it reads as a stray selection. The arrow keys pick it up from the
    // opening option on their first press.
    const openedByTouch = sheet && this._inputModalityDetector.mostRecentModality === 'touch';
    this.activeIndex.set(openedByTouch ? -1 : this._openingIndex);
  }

  protected close(): void {
    this.overlay.close();
  }

  protected toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  protected onOptionHover(event: PointerEvent, index: number, disabled?: boolean): void {
    // A touch "enter" is a tap in progress, not a hover; the click that follows
    // commits the option, so the active index has nothing to track.
    if (event.pointerType === 'touch') return;
    if (!disabled) this.activeIndex.set(index);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
      } else if (this.activeIndex() < 0) {
        this.activeIndex.set(this.getInitialActiveIndex());
      } else {
        this.moveActive(event.key === 'ArrowDown' ? 1 : -1);
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.open();
        return;
      }
      const active = this.visibleOptions()[this.activeIndex()];
      if (active && !active.disabled) this.commitActiveOption(active);
    } else if (event.key === 'Home') {
      if (!this.isOpen()) return;
      event.preventDefault();
      this.moveActiveToEdge(1);
    } else if (event.key === 'End') {
      if (!this.isOpen()) return;
      event.preventDefault();
      this.moveActiveToEdge(-1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (this.isOpen()) this.close();
    } else if (event.key === 'Tab') {
      if (this.isOpen()) this.close();
    } else if (
      // A read-only trigger keeps focus but offers no clear button, so the keys refuse too.
      (event.key === 'Delete' || event.key === 'Backspace') &&
      this.clearable() &&
      this.hasValue() &&
      !this.notInteractive()
    ) {
      event.preventDefault();
      this.clear();
    }
  }

  protected optionId(index: number): string {
    return `${this.uniqueId}-option-${index}`;
  }

  /** Id of the heading that names the group at `groupIndex`. */
  protected groupLabelId(groupIndex: number): string {
    return `${this.uniqueId}-group-${groupIndex}`;
  }

  /** Context handed to the consumer's option template for the option at `index`. */
  protected optionContext(option: Option<V>, index: number): selectTemplateContext<T, V> {
    return {
      $implicit: {
        option: option.source as T,
        value: option.value,
        label: option.label,
        index,
        selected: this.isOptionSelected(option),
        active: index === this.activeIndex(),
        disabled: option.disabled,
      },
    };
  }

  protected moveActive(direction: 1 | -1): void {
    const options = this.visibleOptions();
    let next = this.activeIndex() + direction;

    while (next >= 0 && next < options.length) {
      if (!options[next].disabled) {
        this.activeIndex.set(next);
        return;
      }
      next += direction;
    }
  }

  // Private methods
  /**
   * Whether this open shows the list as a sheet: the control offers one and the viewport is at
   * or below its breakpoint.
   */
  private _prefersSheet(): boolean {
    const sheetBelow = this.sheetBreakpoint();
    if (!sheetBelow || !this._viewportService) return false;

    return this._viewportService.isBelow(sheetBelow)();
  }

  /** How the list is placed when it opens beside the field rather than as a sheet. */
  private _besideFieldPlacement(
    frameElement: HTMLElement,
    triggerElement: HTMLElement,
  ): Partial<ConnectedOverlayConfig> {
    // Measured unrounded: a fluid field's width is fractional.
    const fieldWidth = frameElement.getBoundingClientRect().width;

    return {
      flexibleDimensions: false,
      push: false,
      // No backdrop: a press elsewhere closes the list and lands where it was aimed, focusing
      // another field on the first press rather than only dismissing the list, as the WAI-ARIA
      // combobox pattern and a native autocomplete do. Presses on the field itself stay with
      // the field, and presses in the list leave focus on the trigger, which drives the list
      // from the keyboard while its options are only pointed at.
      hasBackdrop: false,
      // The field's labels count as the field: a press on one hands its click to the
      // trigger, and must not first close the list the trigger then reopens.
      insideElements: [frameElement, ...labelsOf(triggerElement)],
      ...(this.panelMatchesFieldWidth ? { width: fieldWidth } : { minWidth: fieldWidth }),
    };
  }

  private moveActiveToEdge(direction: 1 | -1): void {
    const options = this.visibleOptions();
    let next = direction === 1 ? 0 : options.length - 1;

    while (next >= 0 && next < options.length) {
      if (!options[next].disabled) {
        this.activeIndex.set(next);
        return;
      }
      next += direction;
    }
  }
}

