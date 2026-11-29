import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  InputSignal,
  viewChild,
} from '@angular/core';
import { injectPopupAnnouncement, POPUP_TRIGGER_FORWARDED } from '../../../abstract/popup-trigger';
import { Icon } from '../../icon';
import { controlSize } from '../../../types';

/**
 * The field-shaped shell shared by controls that keep their value behind a
 * panel: an input-like frame with the current value on the inline-start and a
 * chevron on the inline-end that turns while the panel is open. Purely
 * presentational — it renders the shell and a focusable trigger, and the
 * consumer attaches the panel itself (a `tlsMenuTrigger`, a popover) and
 * reports its state back through `open`, so any chooser reads as the field it
 * is rather than as a button.
 *
 * A control whose panel *is* a flat option list should be a `tls-select`; this
 * shell serves the choosers a select cannot express.
 */
@Component({
  selector: 'tls-picker-field',
  imports: [Icon],
  templateUrl: './picker-field.html',
  // The focusable control is the inner trigger, which carries a popup trigger's announcement.
  providers: [{ provide: POPUP_TRIGGER_FORWARDED, useValue: true }],
  host: {
    class: 'tls-picker-field tls-form-control',
    '[class]': 'hostClasses()',
  },
})
export class PickerField {
  /** The popup a trigger directive on the field opens, announced on its inner trigger. */
  protected readonly popup = injectPopupAnnouncement();

  /** Whether the consumer's panel is open; turns the chevron and keeps the frame active. */
  readonly open = input(false, { transform: booleanAttribute });
  readonly size: InputSignal<controlSize> = input<controlSize>('md');
  readonly fluid = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Accessible name for the trigger, for a value face that is not self-describing. */
  readonly ariaLabel = input<string | undefined>();
  /**
   * The id put on the trigger, so a `<label for>` names it as it names a native control. A
   * form control built on the field forwards its own resolved id here.
   */
  readonly inputId = input<string | null>(null);
  /** Ids of the elements naming the trigger, forwarded as a form control forwards its label. */
  readonly ariaLabelledby = input<string | null>(null);
  /** Ids of the elements describing the trigger: a hint, an error. */
  readonly ariaDescribedby = input<string | null>(null);
  /** Whether the value is refused: the field takes its error ring and the trigger reports it. */
  readonly invalid = input(false, { transform: booleanAttribute });

  /** The button that takes focus and opens the consumer's panel. */
  private readonly _trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly hostClasses = computed(() => {
    const array = [
      'tls-picker-field',
      'tls-form-control',
      `tls-form-control--${this.size()}`,
    ];

    if (this.open()) array.push('tls-picker-field--open');
    if (this.fluid()) array.push('tls-form-control--fluid');
    if (this.disabled()) array.push('tls-form-control--disabled');
    if (this.invalid() && !this.disabled()) array.push('tls-form-control--show-error');

    return array;
  });

  /**
   * Moves focus to the trigger, as a form control's `focus` does: the host is
   * only a frame. For a consumer handing focus back once its panel has gone.
   */
  public focus(): void {
    this._trigger().nativeElement.focus();
  }
}
