import { Directive, inject, TemplateRef } from '@angular/core';

/**
 * Marks a tab's content as a template, created only once its panel is first
 * shown. Content projected straight into `tls-tab` is created with the page
 * that holds it, shown or not — its components run, and read their data, for
 * a panel the reader may never open; content given this way is not.
 *
 * @example
 * <tls-tab value="history" label="History">
 *   <ng-template tlsTabContent>
 *     <app-history />  <!-- created when History is first chosen -->
 *   </ng-template>
 * </tls-tab>
 */
@Directive({
  selector: 'ng-template[tlsTabContent]',
})
export class TabContentDirective {
  // Injections
  /** The content the tab's panel renders. */
  public readonly templateRef: TemplateRef<unknown> = inject(TemplateRef);
}
