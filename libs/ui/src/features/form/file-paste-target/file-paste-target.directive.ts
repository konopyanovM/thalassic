import {
  booleanAttribute,
  Directive,
  input,
  InputSignalWithTransform,
  output,
  OutputEmitterRef,
} from '@angular/core';
import { acceptInput, acceptsFile, normalizeAccept } from '../file-drop-target';

/**
 * Lets files be pasted into any element, the clipboard's counterpart of
 * `tlsFileDropTarget`: a paste holding files — a screenshot copied to the
 * clipboard, files copied in a file manager — made while focus is on the host
 * or inside it emits the files the `accept` rule set admits, and is kept out of
 * the field it landed in. A paste holding none of them, text above all, goes on
 * to that field untouched. The host keeps its own look and every other way a
 * file reaches it.
 *
 * @example
 * ```html
 * <form [tlsFilePasteTarget]="'image/*'" (filesPasted)="onFiles($event)">
 *   <textarea></textarea> <!-- a pasted screenshot is emitted; pasted text is typed -->
 * </form>
 * ```
 */
@Directive({
  selector: '[tlsFilePasteTarget]',
  exportAs: 'tlsFilePasteTarget',
  host: {
    '(paste)': 'onPaste($event)',
  },
})
export class FilePasteTargetDirective {
  // Inputs
  public readonly accept: InputSignalWithTransform<string, acceptInput> = input<
    string,
    acceptInput
  >('', { alias: 'tlsFilePasteTarget', transform: normalizeAccept });
  public readonly disabled: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    false,
    { transform: booleanAttribute },
  );

  // Outputs
  /** The pasted files the rule set admits, in the clipboard's order. */
  public readonly filesPasted: OutputEmitterRef<File[]> = output<File[]>();

  // Protected methods
  protected onPaste(event: ClipboardEvent): void {
    if (this.disabled() || !event.clipboardData) return;

    const accept = this.accept();
    const accepted = Array.from(event.clipboardData.files).filter(file =>
      acceptsFile(file, accept),
    );
    if (!accepted.length) return;

    // The files are taken here, so the field the paste landed in does not also
    // receive the clipboard's text form of them (an image's name or markup).
    event.preventDefault();
    this.filesPasted.emit(accepted);
  }
}
