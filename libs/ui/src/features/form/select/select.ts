import {
  booleanAttribute,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  model,
  ModelSignal,
  numberAttribute,
  Signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { breakpoint, PanDirective } from '@thalassic/core';
import { AbstractSelect, FORM_CONTROL, Option } from '../../../abstract/form';
import { controlSize } from '../../../types';
import { Icon } from '../../icon';
import { inputVariant } from '../input/input.types';
import { Loader } from '../../loader';
import { VirtualScroll } from '../../virtual-scroll';
import { SELECT_CONFIG } from './select.token';

@Component({
  selector: 'tls-select',
  templateUrl: './select.html',
  imports: [Loader, Icon, NgTemplateOutlet, PanDirective, VirtualScroll],
  host: {
    class: 'tls-select tls-form-control',
    '[class]': 'hostClasses()',
  },
  providers: [{ provide: FORM_CONTROL, useExisting: forwardRef(() => Select) }],
})
export class Select<T, V = unknown> extends AbstractSelect<T, V, V | null> {
  private static _nextUniqueId = 0;

  private readonly _config = inject(SELECT_CONFIG);

  override readonly supportsLabelFor = true;

  protected readonly uniqueId = `tls-select-${Select._nextUniqueId++}`;
  protected readonly hostClassBase = 'tls-select';
  protected readonly panelClass = 'tls-select-panel';
  protected readonly panelCssVariablePrefix = '--tls-select-panel';

  public readonly value: ModelSignal<V | null> = model<V | null>(null);
  public readonly placeholder = input<string>(this._config.placeholder);
  public readonly size: InputSignal<controlSize> = input<controlSize>(this._config.size);
  /**
   * How the field presents itself at rest, as a text field's does: `plain` draws no fill until
   * it is hovered or focused and takes its type from the text around it, so a choice can sit
   * among plain fields and read as part of the line.
   */
  public readonly variant: InputSignal<inputVariant> = input<inputVariant>(this._config.variant);
  public readonly fluid: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this._config.fluid,
    { transform: booleanAttribute },
  );
  public readonly clearable: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this._config.clearable,
    { transform: booleanAttribute },
  );
  public readonly clearLabel = input<string>(this._config.clearLabel);
  public readonly virtualScroll: InputSignalWithTransform<boolean, unknown> = input<
    boolean,
    unknown
  >(this._config.virtualScroll, { transform: booleanAttribute });
  public readonly virtualScrollItemSize: InputSignalWithTransform<number, unknown> = input<
    number,
    unknown
  >(this._config.virtualScrollItemSize, { transform: numberAttribute });

  /**
   * Opens the list as a bottom sheet on a small screen — at or below the configured
   * `sheetBelow` breakpoint, and never where the config names none. For a list too long to
   * read comfortably in a panel beside the field on a phone; a short list stays beside it.
   */
  public readonly sheet: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this._config.sheet,
    { transform: booleanAttribute },
  );

  protected readonly hasValue: Signal<boolean> = computed(() => {
    const value = this.value();
    return value !== null && value !== undefined && value !== '';
  });

  protected readonly selectedLabel: Signal<string> = computed(() => {
    if (!this.hasValue()) return '';
    const selected = this.normalizedOptions().find(option => option.value === this.value());
    if (!selected) return '';
    return selected.label;
  });

  protected select(option: Option<V>): void {
    if (option.disabled) return;
    this.value.set(option.value);
    this.close();
  }

  protected isOptionSelected(option: Option<V>): boolean {
    return option.value === this.value();
  }

  protected override hostModifierClasses(): string[] {
    return [`${this.CLASS_NAME}--${this.variant()}`];
  }

  protected override sheetBreakpoint(): breakpoint | null {
    if (!this.sheet()) return null;
    return this._config.sheetBelow;
  }

  protected override clear(): void {
    this.value.set(null);
  }

  protected override getInitialActiveIndex(): number {
    const options = this.visibleOptions();

    const selectedIndex = options.findIndex(
      option => !option.disabled && option.value === this.value(),
    );
    if (selectedIndex !== -1) return selectedIndex;

    // No selection: start on the first enabled option, matching the other
    // listbox controls, so the panel opens with a visible active option.
    return options.findIndex(option => !option.disabled);
  }

  protected override commitActiveOption(option: Option<V>): void {
    this.select(option);
  }
}
