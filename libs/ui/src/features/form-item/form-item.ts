import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  contentChildren,
  effect,
  inject,
  input,
  Signal,
  TemplateRef,
} from '@angular/core';
import { FORM_FIELD, ValidationError, WithOptionalFieldTree } from '@angular/forms/signals';
import { FORM_CONTROL, FormControl, ValueFormControl } from '../../abstract/form';
import { FormItemLabelAction } from './form-item-label-action.directive';
import { FORM_ITEM_CONFIG } from './form-item.token';
import { injectFormSkeleton } from './inject-form-skeleton';
import { FormItemLabelContext, formItemGroup, labelPosition } from './form-item.types';
import { toFormItemGroup } from './to-form-item-group';

@Component({
  selector: 'tls-form-item',
  imports: [NgTemplateOutlet],
  templateUrl: './form-item.html',
  host: {
    class: 'tls-form-item',
    '[class]': 'hostClasses()',
    // A group is named by its label as a field is: the host carries the group's role, so the
    // controls within it are announced under the question they answer.
    '[attr.role]': 'group()',
    '[attr.aria-labelledby]': 'group() && hasLabel() ? labelId : null',
    // Only a radiogroup can state that an answer is required; a plain group has no such state.
    '[attr.aria-required]': "group() === 'radiogroup' && required() === true ? 'true' : null",
  },
})
export class FormItem {
  // Injections
  /** Whether a `tlsFormSkeleton` above the item says its form is still being read. */
  private readonly _isFormSkeleton = injectFormSkeleton();
  private static _counter = 0;
  private _config = inject(FORM_ITEM_CONFIG);

  /**
   * The first control among the projected content. An item labelling a group adopts none of
   * them: each control inside a group is labelled by its own item.
   */
  private readonly _projectedControl: Signal<FormControl | undefined> = contentChild(FORM_CONTROL);

  /** The one control the item labels, describes and validates; none for a group. */
  protected readonly control = computed(() =>
    this.group() ? undefined : this._projectedControl(),
  );

  /**
   * The signal-forms bindings among the projected content. A group can seat bound and unbound
   * controls side by side, so these are matched to the control by element rather than taken as
   * the control's own.
   */
  private readonly _formFields = contentChildren(FORM_FIELD, { descendants: true });

  /**
   * Content of the label, rendered inside the item's own label element so the `for` /
   * `aria-labelledby` wiring is kept. Replaces the label text and the required / optional markers.
   */
  protected readonly labelTemplate = contentChild<TemplateRef<FormItemLabelContext>>('labelTemplate');

  /** Content drawn at the far end of the label's row; see {@link FormItemLabelAction}. */
  protected readonly labelAction = contentChild(FormItemLabelAction);

  /** Stable id for the label element, linked to the control via `aria-labelledby`. */
  protected readonly labelId = `tls-form-item-label-${FormItem._counter}`;

  /** Stable id assigned to the native control element, linked from the label via `for`. */
  protected readonly controlId = `tls-form-item-control-${FormItem._counter}`;

  /** Stable id for the hint element, linked to the control via `aria-describedby`. */
  protected readonly hintId = `tls-form-item-hint-${FormItem._counter}`;

  /** Stable id for the error element, linked to the control via `aria-describedby`. */
  protected readonly errorId = `tls-form-item-error-${FormItem._counter++}`;

  // Inputs
  public label = input<string>();
  /**
   * Names a group of controls instead of a single one — a set of options, or several fields
   * answering one question. The label is drawn exactly as a field's, above the controls, and the
   * item takes the group's role (`group`, or `radiogroup` for the options of one choice) with
   * the label as its name. The controls inside keep their own items, which label each one; the
   * group adopts none of them, so its markers come from `required` rather than from a control.
   */
  public group = input<formItemGroup | null, formItemGroup | '' | boolean | null | undefined>(
    null,
    { transform: toFormItemGroup },
  );
  /**
   * Whether a group must be answered: `true` draws the required marker where markers are shown,
   * and states it to assistive technology on a `radiogroup`; `false` draws the optional text; unset
   * draws neither. An item around a single control reads this from the control instead, and
   * ignores it.
   */
  public required = input<boolean | undefined>(undefined);
  /**
   * Placement of the label relative to the control. `top` stacks the label above the control;
   * `start` / `end` place it inline before / after the control (typical for a checkbox or switch).
   */
  public labelPosition = input<labelPosition>('top');
  /**
   * Pushes the label and control to opposite ends of an inline row (`space-between`), spanning the
   * item to full width. Only applies to inline (`start` / `end`) label positions.
   */
  public spread = input<boolean, unknown>(false, { transform: booleanAttribute });
  /**
   * Draws the control as a skeleton, for a value that is still being read. The control's slot
   * becomes a placeholder exactly the size of the control, which stays in place unseen, so the
   * item stands as it will once the value arrives; the label and the hint are shown as they are.
   * An item beneath a `tlsFormSkeleton` is drawn so whenever that says to, with nothing set here.
   */
  public skeleton = input<boolean, unknown>(false, { transform: booleanAttribute });
  /**
   * Keeps the footer's line open beneath a control that can display a validation error, so an
   * error appearing — often as focus leaves the field for a press on something below it — moves
   * nothing beneath the item, and the press lands where it began. An item whose control can
   * never display one (a setting bound to a plain value, a toggle that is not required) reserves
   * nothing, since it holds no line any error would need.
   */
  public reserveErrorSpace = input<boolean>(this._config.reserveErrorSpace);
  public reserveLabelSpace = input<boolean>(this._config.reserveLabelSpace);
  public displayErrors = input<boolean>(this._config.displayErrors);
  public showRequiredMarker = input<boolean>(this._config.showRequiredMarker);
  /** Text beside the label of a question that may be skipped; see `FormItemConfig.optionalText`. */
  public optionalText = input<string | undefined>(this._config.optionalText);
  /**
   * Budget of the control's value: characters for a text value, items for a list — the files of a
   * file input. When set, a `current/max` counter is rendered on the footer's trailing edge,
   * tracking the projected control's value as it changes.
   */
  public maxLength = input<number | undefined>(undefined);
  /**
   * Guidance rendered in the footer beneath the control — the format or rules a value must meet.
   * A displayed validation error takes its place, so the footer holds one message at a time.
   */
  public hint = input<string | undefined>(undefined);

  protected isInvalid = computed(() => {
    const control = this.control();
    if (!control) return false;

    return control.showError();
  });

  /** Whether the footer renders the control's validation error. */
  protected showError = computed(() => this.displayErrors() && this.isInvalid());

  /** Whether the footer renders the hint, which yields to a displayed error. */
  protected showHint = computed(() => Boolean(this.hint()) && !this.showError());

  protected showRequired = computed(() => {
    if (this.group()) return this.showRequiredMarker() && this.required() === true;

    const control = this.control();
    if (!control) return false;

    return this.showRequiredMarker() && control.required();
  });

  /**
   * Whether the label carries the optional marker: only for a control that edits a form's field,
   * can be left unanswered, and is not required — a setting or a toggle has nothing to skip. A
   * group carries it when `required` says it may be left unanswered.
   */
  protected showOptional = computed(() => {
    if (this.group()) return Boolean(this.optionalText()) && this.required() === false;

    const control = this.control();
    if (!control || !this.optionalText() || control.alwaysAnswered) return false;

    return this._isFormField(control) && !control.required();
  });

  /** Whether the footer holds its line open for an error that has not appeared. */
  protected reservesErrorLine = computed(() => {
    const control = this.control();
    if (!control || !this.reserveErrorSpace() || !this.displayErrors()) return false;
    // A toggle always holds an answer, so it can only be wrong when one particular answer is
    // required — an unchecked consent box.
    if (control.alwaysAnswered && !control.required()) return false;

    return this._isFormField(control);
  });

  /** Whether a label is rendered, from either the `label` input or a custom label template. */
  protected hasLabel = computed(() => Boolean(this.label()) || Boolean(this.labelTemplate()));

  /** Whether a label above the control shares its row with an action. */
  protected hasLabelActionRow = computed(
    () => Boolean(this.labelAction()) && this.labelPosition() === 'top',
  );

  protected labelContext = computed<FormItemLabelContext>(() => ({
    $implicit: this.label(),
    required: this.showRequired(),
    optionalText: this.showOptional() ? this.optionalText() : undefined,
    invalid: this.isInvalid(),
  }));

  protected labelFor = computed(() => {
    const control = this.control();
    if (!control || !control.supportsLabelFor) return null;
    return control.effectiveInputId();
  });

  protected hostClasses = computed(() => {
    const className = 'tls-form-item';

    const array = [className];

    if (this.isInvalid()) array.push(`${className}--invalid`);
    if (this.group()) array.push(`${className}--group`);
    if (this.labelPosition() !== 'top') {
      array.push(`${className}--label-${this.labelPosition()}`);
      if (this.spread()) array.push(`${className}--spread`);
    }
    // Set by whether a hint is configured, never by what the footer shows now: an
    // error taking the hint's place must not change the row's layout.
    if (this.hint()) array.push(`${className}--has-hint`);
    if (this.skeleton() || this._isFormSkeleton()) array.push(`${className}--skeleton`);
    if (this.reservesErrorLine()) array.push(`${className}--error-space-reserved`);
    if (this.reserveLabelSpace()) array.push(`${className}--label-space-reserved`);

    return array;
  });

  protected hasCounter = computed(() => this.maxLength() !== undefined);

  /**
   * Length of the control's current value: the characters of a string, the items of a list. Any
   * other value under a counter reads as empty rather than failing.
   */
  protected valueLength = computed(() => {
    const control = this.control();
    if (!(control instanceof ValueFormControl)) return 0;

    const value: unknown = control.value();
    if (typeof value === 'string' || Array.isArray(value)) return value.length;
    return 0;
  });

  protected overLimit = computed(() => {
    const maxLength = this.maxLength();
    if (maxLength === undefined) return false;
    return this.valueLength() > maxLength;
  });

  protected errorMessages = computed(() => {
    const control = this.control();
    if (!control) return [];

    return this._getErrorMessages(control.errors());
  });
  protected firstErrorMessage = computed(() => {
    if (this.errorMessages().length > 0) return this.errorMessages()[0];
    else return null;
  });

  // constructor
  constructor() {
    effect(() => {
      const control = this.control();
      if (!control) return;

      // Point the control's aria-labelledby at the rendered label element so screen readers
      // announce the visible label text when the control receives focus.
      control.labelId.set(this.hasLabel() ? this.labelId : null);

      // Assign the stable control id so the label's `for` attribute can target the native element.
      control.formItemInputId.set(control.supportsLabelFor ? this.controlId : null);

      // Point the control's aria-describedby at the rendered hint and error elements (and clear
      // each when it is not shown) so screen readers announce them on focus.
      control.hintMessageId.set(this.showHint() ? this.hintId : null);
      control.errorMessageId.set(this.showError() ? this.errorId : null);
    });
  }

  // Private methods
  /**
   * Whether the control edits a form's field. One bound to a plain value is a setting rather than
   * a question to answer: it is never left unanswered and carries no validation of its own.
   */
  private _isFormField(control: FormControl): boolean {
    const element = control.elementRef.nativeElement;
    return this._formFields().some((formField) => formField.element === element);
  }

  private _getErrorMessages(errors: readonly WithOptionalFieldTree<ValidationError>[]): string[] {
    const array: string[] = [];

    for (const error of errors) {
      if (error.message) {
        array.push(error.message);
        continue;
      }

      // A custom validator's kind may have no configured message; fall back to
      // the generic one rather than failing on the missing entry.
      const messageFunction =
        this._config.errorMessages[error.kind] ?? this._config.unknownErrorMessage;
      array.push(messageFunction(error.fieldTree));
    }

    return array;
  }
}
