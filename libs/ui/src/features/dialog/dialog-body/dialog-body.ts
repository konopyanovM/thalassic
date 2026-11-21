import { CdkScrollable } from '@angular/cdk/scrolling';
import { Component } from '@angular/core';

/**
 * Scrolling content region of a dialog. Takes the space left between the header
 * and footer and scrolls internally, so a tall dialog keeps its title and
 * actions visible instead of growing past the viewport.
 *
 * Registers as a CDK scroll container: a scroll event does not bubble, so a
 * panel anchored to a field inside the body would otherwise never hear the body
 * scroll and would stay where it opened while its field moves away.
 */
@Component({
  selector: 'tls-dialog-body',
  imports: [],
  hostDirectives: [CdkScrollable],
  template: '<ng-content></ng-content>',
  host: {
    class: 'tls-dialog__body',
  },
})
export class DialogBody {}
