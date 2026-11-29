import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  inject,
  input,
  InputSignal,
  output,
  OutputEmitterRef,
  signal,
  TemplateRef,
} from '@angular/core';
import { Icon } from '../icon';
import { CHIP_CONFIG } from './chip.token';
import { ChipContext, chipColor, chipSize, chipTemplateContext, chipVariant } from './chip.types';

@Component({
  selector: 'tls-chip',
  imports: [Icon, NgTemplateOutlet],
  templateUrl: './chip.html',
  host: {
    class: 'tls-chip',
    '[class]': 'classes()',
  },
})
export class Chip {
  private _config = inject(CHIP_CONFIG);

  public readonly label = input<string>();
  public readonly color: InputSignal<chipColor> = input<chipColor>(this._config.color);
  public readonly variant: InputSignal<chipVariant> = input<chipVariant>(this._config.variant);
  public readonly size: InputSignal<chipSize> = input<chipSize>(this._config.size);
  public readonly rounded = input(false, { transform: booleanAttribute });
  public readonly icon = input(false, { transform: booleanAttribute });
  public readonly fluid = input(false, { transform: booleanAttribute });
  /**
   * Ends the chip with a button that removes it, for a chip standing for
   * something the reader can take away: an applied filter, an entered value.
   * The chip only asks — `remove` reports the press, and the consumer drops it.
   */
  public readonly removable = input(false, { transform: booleanAttribute });
  /**
   * The remove button's accessible name, naming what goes ("Remove chest"), as
   * the button shows only an icon. Required with `removable`.
   */
  public readonly removeLabel = input<string>();

  /** Reports a press of the remove button. */
  public readonly remove: OutputEmitterRef<void> = output<void>();

  public readonly context = signal<ChipContext>({
    checked: false,
    disabled: false,
    readonly: false,
    touched: false,
    dirty: false,
    invalid: false,
    pending: false,
  });

  protected readonly startIconTemplate = contentChild<TemplateRef<chipTemplateContext>>('startIcon');
  protected readonly endIconTemplate = contentChild<TemplateRef<chipTemplateContext>>('endIcon');

  protected classes = computed(() => {
    const className = 'tls-chip';
    const array: string[] = [className];

    array.push(`${className}--${this.color()}`);
    array.push(`${className}--${this.variant()}`);
    array.push(`${className}--${this.size()}`);

    if (this.rounded()) array.push(`${className}--rounded`);
    if (this.icon()) array.push(`${className}--icon`);
    if (this.fluid()) array.push(`${className}--fluid`);
    if (this.removable()) array.push(`${className}--removable`);

    return array;
  });
}
