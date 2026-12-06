import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Tab } from './tab/tab';
import { Tabs } from './tabs';
import { DEFAULT_TABS_CONFIG } from './tabs.config';
import { TABS_CONFIG } from './tabs.token';
import {
  tabsHeaderAlign,
  tabsHeaderPosition,
  tabsItemsAlign,
  tabsOrientation,
  tabsVariant,
} from './tabs.types';

@Component({
  imports: [Tabs, Tab],
  template: `
    <tls-tabs [headerAlign]="headerAlign()" [itemsAlign]="itemsAlign()" [rounded]="rounded()">
      <tls-tab value="tab-1" label="Tab 1">Content 1</tls-tab>
      <tls-tab value="tab-2" label="Tab 2">Content 2</tls-tab>
    </tls-tabs>
  `,
})
class AlignmentTestHostComponent {
  readonly headerAlign = signal<tabsHeaderAlign>('stretch');
  readonly itemsAlign = signal<tabsItemsAlign>('start');
  readonly rounded = signal(false);
}

@Component({
  imports: [Tabs, Tab],
  template: `
    <tls-tabs variant="segmented">
      <tls-tab value="tab-1" label="Tab 1">Content 1</tls-tab>
      <tls-tab value="tab-2" label="Tab 2">Content 2</tls-tab>
    </tls-tabs>
  `,
})
class ConfiguredTestHostComponent {}

describe('Tabs', () => {
  let component: Tabs;
  let fixture: ComponentFixture<Tabs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tabs]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Tabs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

// Both alignments belong on the header strip rather than the tabs host, because
// the strip is the element that carries the two properties.
describe('Tabs alignment', () => {
  let fixture: ComponentFixture<AlignmentTestHostComponent>;
  let header: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlignmentTestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AlignmentTestHostComponent);
    await fixture.whenStable();
    header = fixture.nativeElement.querySelector('.tls-tab-header') as HTMLElement;
  });

  it('should default the header to stretch and its items to start', () => {
    expect(header.classList).toContain('tls-tab-header--align-stretch');
    expect(header.classList).toContain('tls-tab-header--items-start');
  });

  it('should reflect the header alignment onto the strip', async () => {
    fixture.componentInstance.headerAlign.set('center');
    await fixture.whenStable();

    expect(header.classList).toContain('tls-tab-header--align-center');
    expect(header.classList).not.toContain('tls-tab-header--align-stretch');
  });

  it('should reflect the items alignment onto the strip', async () => {
    fixture.componentInstance.itemsAlign.set('stretch');
    await fixture.whenStable();

    expect(header.classList).toContain('tls-tab-header--items-stretch');
    expect(header.classList).not.toContain('tls-tab-header--items-start');
  });

  it('should round the strip only when asked', async () => {
    expect(header.classList).not.toContain('tls-tab-header--rounded');

    fixture.componentInstance.rounded.set(true);
    await fixture.whenStable();

    expect(header.classList).toContain('tls-tab-header--rounded');
  });

  it('should keep the alignment modifiers off the tabs host', () => {
    const host = fixture.nativeElement.querySelector('tls-tabs') as HTMLElement;

    expect(host.className).not.toContain('--align-');
    expect(host.className).not.toContain('--items-');
  });
});

@Component({
  imports: [Tabs, Tab],
  template: `
    <tls-tabs #tabs>
      <tls-tab value="tab-1" label="Tab 1">Content 1</tls-tab>
      <tls-tab value="tab-2" label="Tab 2">Content 2</tls-tab>
    </tls-tabs>
  `,
})
class FocusTestHostComponent {
  readonly tabs = viewChild.required(Tabs);
}

describe('Tabs configured rounded', () => {
  it('should round a strip that leaves its own input unset', async () => {
    await TestBed.configureTestingModule({
      imports: [ConfiguredTestHostComponent],
      providers: [{ provide: TABS_CONFIG, useValue: { ...DEFAULT_TABS_CONFIG, rounded: true } }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfiguredTestHostComponent);
    await fixture.whenStable();
    const header = fixture.nativeElement.querySelector('.tls-tab-header') as HTMLElement;

    expect(header.classList).toContain('tls-tab-header--rounded');
  });
});

describe('Tabs focusTab', () => {
  let fixture: ComponentFixture<FocusTestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FocusTestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FocusTestHostComponent);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.nativeElement.remove();
  });

  it('should focus the header control of the named tab', () => {
    fixture.componentInstance.tabs().focusTab('tab-2');

    expect(document.activeElement?.textContent?.trim()).toBe('Tab 2');
  });

  it('should leave focus alone for a value no tab holds', () => {
    const before = document.activeElement;

    fixture.componentInstance.tabs().focusTab('missing');

    expect(document.activeElement).toBe(before);
  });
});

@Component({
  imports: [Tabs, Tab],
  template: `
    <tls-tabs [variant]="variant()" [orientation]="orientation()" [(selected)]="selected">
      <tls-tab value="mine" label="Mine">Mine</tls-tab>
      <tls-tab value="shared" label="Shared">Shared</tls-tab>
      <tls-tab value="discover" label="Discover">Discover</tls-tab>
    </tls-tabs>
  `,
})
class MarkedTestHostComponent {
  readonly variant = signal<tabsVariant>('segmented');
  readonly orientation = signal<tabsOrientation>('horizontal');
  readonly selected = signal<string>('mine');
}

// The mark of the selected tab is kept on the strip, which is where the theme
// draws it from, so that it can travel to a tab newly selected.
describe('Tabs selection mark', () => {
  let fixture: ComponentFixture<MarkedTestHostComponent>;

  const strip = (): HTMLElement => fixture.nativeElement.querySelector('.tls-tab-header');
  const markState = (): string | null => strip().getAttribute('data-sliding-indicator');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarkedTestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MarkedTestHostComponent);
    await fixture.whenStable();
  });

  it('should keep a mark on the selected tab of a segmented strip', () => {
    expect(markState()).toBe('placed');
  });

  it('should send the mark travelling to a tab newly selected', async () => {
    fixture.componentInstance.selected.set('discover');
    await fixture.whenStable();

    expect(markState()).toBe('travelling');
  });

  it('should keep a mark on the selected row of a grouped strip', async () => {
    fixture.componentInstance.variant.set('grouped');
    await fixture.whenStable();

    expect(markState()).toBe('placed');
  });

  it('should keep no mark on a strip that marks a tab by its edges', async () => {
    fixture.componentInstance.variant.set('flat');
    await fixture.whenStable();

    expect(markState()).toBeNull();
  });

  it('should keep no mark on a column of tabs', async () => {
    fixture.componentInstance.orientation.set('vertical');
    await fixture.whenStable();

    expect(markState()).toBeNull();
  });
});

@Component({
  imports: [Tabs, Tab],
  template: `
    <tls-tabs [stickyHeader]="stickyHeader()" [headerPosition]="headerPosition()">
      <tls-tab value="tab-1" label="Tab 1">Content 1</tls-tab>
      <tls-tab value="tab-2" label="Tab 2">Content 2</tls-tab>
    </tls-tabs>
  `,
})
class StickyTestHostComponent {
  readonly stickyHeader = signal(true);
  readonly headerPosition = signal<tabsHeaderPosition>('start');
}

// A header held at the top of the scroller has left the tabs' own top edge
// behind it; choosing a tab there brings the tabs back up, so the panel newly
// shown starts right under the header instead of part way down.
describe('Tabs sticky header', () => {
  let fixture: ComponentFixture<StickyTestHostComponent>;
  let host: HTMLElement;
  let header: HTMLElement;
  let scrollIntoView: ReturnType<typeof vi.fn<(options?: ScrollIntoViewOptions) => void>>;

  /** Places the host and its header as the browser would: the header `offset` pixels below the host's top. */
  const placeHeader = (offset: number): void => {
    host.getBoundingClientRect = () => new DOMRect(0, -400, 320, 1200);
    header.getBoundingClientRect = () => new DOMRect(0, -400 + offset, 320, 48);
  };

  /** Lets the tabs read the header's place, as they do on every scroll. */
  const settleScroll = async (): Promise<void> => {
    document.dispatchEvent(new Event('scroll'));
    await new Promise(resolve => requestAnimationFrame(resolve));
    await fixture.whenStable();
  };

  const chooseSecondTab = async (): Promise<void> => {
    const controls = header.querySelectorAll<HTMLButtonElement>('.tls-tab-header__item-control');
    controls[1].click();
    await fixture.whenStable();
    await new Promise(resolve => requestAnimationFrame(resolve));
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StickyTestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StickyTestHostComponent);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    host = fixture.nativeElement.querySelector('tls-tabs') as HTMLElement;
    header = host.querySelector('.tls-tab-header') as HTMLElement;
    scrollIntoView = vi.fn<(options?: ScrollIntoViewOptions) => void>();
    host.scrollIntoView = scrollIntoView;
  });

  afterEach(() => {
    fixture.nativeElement.remove();
  });

  it('should mark the host only when the header is sticky', async () => {
    expect(host.classList).toContain('tls-tabs--sticky-header');

    fixture.componentInstance.stickyHeader.set(false);
    await fixture.whenStable();

    expect(host.classList).not.toContain('tls-tabs--sticky-header');
  });

  it('should bring the tabs to the top of the scroller when a tab is chosen while the header is stuck', async () => {
    placeHeader(400);

    await settleScroll();

    await chooseSecondTab();

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
  });

  it('should go by where the header was held before the choice, not where the swap leaves it', async () => {
    placeHeader(400);
    await settleScroll();
    // Swapping panels can cut the tabs short for a moment, releasing the header.
    placeHeader(0);

    await chooseSecondTab();

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
  });

  it('should leave the scroll alone when a tab is chosen while the header is in place', async () => {
    placeHeader(0);

    await settleScroll();

    await chooseSecondTab();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('should mark the header stuck while a scroll holds it, and release it after', async () => {
    placeHeader(400);
    document.dispatchEvent(new Event('scroll'));
    await new Promise(resolve => requestAnimationFrame(resolve));
    await fixture.whenStable();

    expect(host.classList).toContain('tls-tabs--header-stuck');

    placeHeader(0);
    document.dispatchEvent(new Event('scroll'));
    await new Promise(resolve => requestAnimationFrame(resolve));
    await fixture.whenStable();

    expect(host.classList).not.toContain('tls-tabs--header-stuck');
  });

  it('should hold no strip that runs after its content, which has no top edge to hold', async () => {
    fixture.componentInstance.headerPosition.set('end');
    await fixture.whenStable();
    // A strip after the content sits below the tabs' top edge even at rest.
    placeHeader(400);
    await settleScroll();

    expect(host.classList).not.toContain('tls-tabs--sticky-header');
    expect(host.classList).not.toContain('tls-tabs--header-stuck');

    await chooseSecondTab();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('should read the header again when the window is resized', async () => {
    placeHeader(400);
    await settleScroll();
    placeHeader(0);

    window.dispatchEvent(new Event('resize'));
    await new Promise(resolve => requestAnimationFrame(resolve));
    await fixture.whenStable();

    expect(host.classList).not.toContain('tls-tabs--header-stuck');
  });

  it('should leave the scroll alone when the header is not sticky', async () => {
    fixture.componentInstance.stickyHeader.set(false);
    await fixture.whenStable();
    placeHeader(400);

    await settleScroll();

    await chooseSecondTab();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
