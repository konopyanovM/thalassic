import { CdkDialogContainer, DialogRef } from '@angular/cdk/dialog';
import { Directive, inject, input, OnDestroy, OnInit } from '@angular/core';

/**
 * Marks the heading that titles a dialog, or a drawer laid out with the
 * dialog's parts: it takes the dialog type scale, and it names the surface it
 * sits in, which points `aria-labelledby` at it, so the surface is announced by
 * its title without the opener naming it again. A name the opener passed
 * outranks it.
 */
@Directive({
  selector: '[tlsDialogTitle]',
  host: {
    class: 'tls-dialog__title',
    '[id]': 'id()',
  },
})
export class DialogTitleDirective implements OnInit, OnDestroy {
  /** Sets each title's default id apart from every other's. */
  private static _counter = 0;

  /** The dialog or drawer the title sits in; none when it is rendered outside one. */
  private readonly _container = resolveContainer(inject(DialogRef, { optional: true }));

  /** The heading's id, which names the surface; one is generated when none is given. */
  public readonly id = input(`tls-dialog-title-${DialogTitleDirective._counter++}`);

  public ngOnInit(): void {
    const container = this._container;
    // Deferred past the check in progress: the container has already bound its
    // name for this pass, and naming it now would change a value just checked.
    if (container) queueMicrotask(() => container._addAriaLabelledBy(this.id()));
  }

  public ngOnDestroy(): void {
    const container = this._container;
    if (container) container._removeAriaLabelledBy(this.id());
  }
}

/** The CDK container a dialog ref's content is attached to, when it is one. */
function resolveContainer(dialogRef: DialogRef | null): CdkDialogContainer | null {
  if (!dialogRef) return null;

  const container = dialogRef.containerInstance;
  return container instanceof CdkDialogContainer ? container : null;
}
