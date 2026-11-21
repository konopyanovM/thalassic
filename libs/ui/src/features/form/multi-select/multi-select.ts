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
import { ButtonDirective } from '../../button';
import { Icon } from '../../icon';
import { Loader } from '../../loader';
import { VirtualScroll } from '../../virtual-scroll';
import { MULTI_SELECT_CONFIG } from './multi-select.token';

@Component({
  selector: 'tls-multi-select',
  templateUrl: './multi-select.html',
  imports: [ButtonDirective, Loader, Icon, NgTemplateOutlet, PanDirective, VirtualScroll],
  host: {
    class: 'tls-multi-select tls-form-control',
    '[class]': 'hostClasses()',
  },
  providers: [{ provide: FORM_CONTROL, useExisting: forwardRef(() => MultiSelect) }],
})
export class MultiSelect<T, V = unknown> extends AbstractSelect<T, V, V[]> {
  private static _nextUniqueId = 0;

  private readonly _config = inject(MULTI_SELECT_CONFIG);

  override readonly supportsLabelFor = true;

  protected readonly uniqueId = `tls-multi-select-${MultiSelect._nextUniqueId++}`;
  protected readonly hostClassBase = 'tls-multi-select';
  protected readonly panelClass = 'tls-multi-select-panel';
  protected readonly panelCssVariablePrefix = '--tls-multi-select-panel';

  public readonly value: ModelSignal<V[]> = model<V[]>([]);
  public readonly placeholder = input<string>(this._config.placeholder);
  public readonly size: InputSignal<controlSize> = input<controlSize>(this._config.size);
  public readonly fluid: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this._config.fluid,
    { transform: booleanAttribute },
  );
  public readonly clearable: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    this._config.clearable,
    { transform: booleanAttribute },
  );
  public readonly maxLabels = input<number>(this._config.maxLabels);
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
  /** Label of the button that closes the list when it is shown as a sheet. */
  public readonly doneLabel = input<string>(this._config.doneLabel);

  protected readonly hasValue: Signal<boolean> = computed(() => this.value().length > 0);

  protected readonly selectedValues: Signal<Set<V>> = computed(() => new Set(this.value()));

  protected readonly triggerLabel: Signal<string> = computed(() => {
    const selected = this.value();
    if (selected.length === 0) return '';

    const max = this.maxLabels();
    if (selected.length > max) return this._config.selectedCountLabel(selected.length);

    const optionMap = new Map(this.normalizedOptions().map(option => [option.value, option.label]));
    return selected.map(value => optionMap.get(value) ?? String(value)).join(', ');
  });

  protected isSelected(option: Option<V>): boolean {
    return this.selectedValues().has(option.value);
  }

  protected isOptionSelected(option: Option<V>): boolean {
    return this.isSelected(option);
  }

  protected toggleOption(option: Option<V>): void {
    if (option.disabled) return;
    if (this.isSelected(option)) {
      this.value.update(current => current.filter(item => item !== option.value));
    } else {
      this.value.update(current => [...current, option.value]);
    }
  }

  protected override sheetBreakpoint(): breakpoint | null {
    if (!this.sheet()) return null;
    return this._config.sheetBelow;
  }

  protected override clear(): void {
    this.value.set([]);
  }

  protected override getInitialActiveIndex(): number {
    const options = this.visibleOptions();
    const selected = this.selectedValues();

    const firstSelected = options.findIndex(
      option => !option.disabled && selected.has(option.value),
    );
    if (firstSelected !== -1) return firstSelected;

    return options.findIndex(option => !option.disabled);
  }

  protected override commitActiveOption(option: Option<V>): void {
    this.toggleOption(option);
  }
}
