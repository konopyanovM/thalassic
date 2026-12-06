import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Tabs } from '../tabs';
import { Tab } from './tab';
import { TabContentDirective } from './tab-content.directive';

/**
 * The `tls-tab` host is a declarative holder that is never rendered into the DOM,
 * so the instance is reached through a view query rather than `By.directive`.
 */
@Component({
  imports: [Tabs, Tab],
  template: `
    <tls-tabs>
      <tls-tab value="tab-1" label="Tab 1">Content 1</tls-tab>
    </tls-tabs>
  `,
})
class TestHostComponent {
  readonly tab = viewChild.required(Tab);
}

@Component({
  imports: [Tabs, Tab],
  template: `
    <tls-tabs>
      <tls-tab value="tab-1" label="Tab 1">
        <ng-template #tabHeader>Custom header</ng-template>
        Content 1
      </tls-tab>
    </tls-tabs>
  `,
})
class TestHostWithHeaderTemplateComponent {
  readonly tab = viewChild.required(Tab);
}

describe('Tab', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: Tab;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();
    component = fixture.componentInstance.tab();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the tab content inside the selected panel', () => {
    const panel = fixture.nativeElement.querySelector('.tls-tab') as HTMLElement;

    expect(panel).toBeTruthy();
    expect(panel.textContent).toContain('Content 1');
  });

  it('should not have a header template ref by default', () => {
    expect(component.headerTemplateRef()).toBeUndefined();
  });

  it('should expose the projected header template ref when provided', async () => {
    const templateFixture = TestBed.createComponent(TestHostWithHeaderTemplateComponent);
    await templateFixture.whenStable();

    expect(templateFixture.componentInstance.tab().headerTemplateRef()).toBeTruthy();
  });
});

/** Counts its instances, to tell a panel's content created from one never made. */
@Component({ selector: 'tls-test-panel-probe', template: 'Probe' })
class PanelProbeComponent {
  static created = 0;

  constructor() {
    PanelProbeComponent.created += 1;
  }
}

@Component({
  imports: [Tabs, Tab, TabContentDirective, PanelProbeComponent],
  template: `
    <tls-tabs [(selected)]="selected">
      <tls-tab value="tab-1" label="Tab 1">First</tls-tab>
      <tls-tab value="tab-2" label="Tab 2">
        <ng-template tlsTabContent><tls-test-panel-probe /></ng-template>
      </tls-tab>
      <tls-tab value="tab-3" label="Tab 3"><tls-test-panel-probe /></tls-tab>
    </tls-tabs>
  `,
})
class LazyContentHostComponent {
  readonly selected = signal('tab-1');
}

// Content projected into a tab is created with the page that holds it, whether
// or not its panel is ever shown; content given as a template is created only
// once its panel is.
describe('Tab lazy content', () => {
  let fixture: ComponentFixture<LazyContentHostComponent>;

  beforeEach(async () => {
    PanelProbeComponent.created = 0;
    await TestBed.configureTestingModule({
      imports: [LazyContentHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LazyContentHostComponent);
    await fixture.whenStable();
  });

  it('should create a template panel only once its tab is selected', async () => {
    // The projected panel's probe, created with the page.
    expect(PanelProbeComponent.created).toBe(1);

    fixture.componentInstance.selected.set('tab-2');
    await fixture.whenStable();

    expect(PanelProbeComponent.created).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Probe');
  });
});

@Component({
  imports: [Tabs, Tab, TabContentDirective],
  template: `
    <tls-tabs>
      <tls-tab value="outer" label="Outer">
        Outer content
        <tls-tabs>
          <tls-tab value="inner" label="Inner">
            <ng-template tlsTabContent>Inner content</ng-template>
          </tls-tab>
        </tls-tabs>
      </tls-tab>
    </tls-tabs>
  `,
})
class NestedTabsHostComponent {}

// A tab takes a lazy template only from its own content, never from a tab
// nested inside it.
describe('Tab nested lazy content', () => {
  it('should keep its own content when a nested tab gives a lazy template', async () => {
    await TestBed.configureTestingModule({
      imports: [NestedTabsHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(NestedTabsHostComponent);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Outer content');
  });
});
