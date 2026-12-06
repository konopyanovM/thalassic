import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  input,
  InputSignal,
  InputSignalWithTransform,
  Signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { tabValue } from '../tabs.types';
import { TabContentDirective } from './tab-content.directive';

/**
 * A declarative content holder: the host element itself is never rendered. `tls-tabs`
 * reads the captured content/header templates and renders them inside its own
 * `ngTabPanel`/`ngTabContent` structure, attaching a panel only once it is first
 * shown. Projected content is still created with the page that holds it; content
 * given as an `ng-template[tlsTabContent]` is created only when its panel is.
 */
@Component({
  selector: 'tls-tab',
  templateUrl: './tab.html',
})
export class Tab {
  // Inputs
  public readonly value: InputSignal<tabValue> = input.required<tabValue>();
  public readonly label: InputSignal<string> = input.required<string>();
  public readonly disabled: InputSignalWithTransform<boolean, unknown> = input<boolean, unknown>(
    false,
    { transform: booleanAttribute },
  );

  // State
  public readonly headerTemplateRef: Signal<TemplateRef<unknown> | undefined> =
    contentChild<TemplateRef<unknown>>('tabHeader');
  /** The panel's content: the lazy template where one is given, else what is projected. */
  public readonly contentTemplateRef: Signal<TemplateRef<unknown>> = computed(() => {
    const lazyContent = this._lazyContent();
    return lazyContent ? lazyContent.templateRef : this._projectedContent();
  });

  /** Content given as a template, created only once its panel is shown. */
  private readonly _lazyContent: Signal<TabContentDirective | undefined> = contentChild(
    TabContentDirective,
    // Its own content only: a tab nested inside keeps the template it is given.
    { descendants: false },
  );
  /** Content projected into the tab, wrapped in a template of its own. */
  private readonly _projectedContent: Signal<TemplateRef<unknown>> =
    viewChild.required<TemplateRef<unknown>>('tabContent');
}
