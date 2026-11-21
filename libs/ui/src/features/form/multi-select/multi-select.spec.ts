import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewportService } from '@thalassic/core';
import { MultiSelect } from './multi-select';
import { DEFAULT_MULTI_SELECT_CONFIG } from './multi-select.config';
import { MULTI_SELECT_CONFIG } from './multi-select.token';

interface Option {
  label: string;
  value: number;
  disabled: boolean;
  group?: string;
}

// jsdom does not implement Element.scrollTo, which the CDK virtual-scroll viewport
// drives whenever the control keeps the active option in view.
if (!Element.prototype.scrollTo) {
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number): void {
    if (typeof options !== 'object' || options === null) return;
    if (options.left !== undefined) this.scrollLeft = options.left;
    if (options.top !== undefined) this.scrollTop = options.top;
  } as typeof Element.prototype.scrollTo;
}

@Component({
  imports: [MultiSelect],
  template: `
    <tls-multi-select
      [options]="options()"
      [value]="value()"
      [clearable]="clearable()"
      [disabled]="disabled()"
      [maxLabels]="maxLabels()"
      [virtualScroll]="virtualScroll()"
      [sheet]="sheet()"
      optionLabel="label"
      optionValue="value"
      optionDisabled="disabled"
      [optionGroup]="optionGroup()"
    />
  `,
})
class HostComponent {
  public readonly options = signal<Option[]>([
    { label: 'One', value: 1, disabled: false },
    { label: 'Two', value: 2, disabled: true },
    { label: 'Three', value: 3, disabled: false },
  ]);
  public readonly value = signal<number[]>([]);
  public readonly clearable = signal(false);
  public readonly disabled = signal(false);
  public readonly maxLabels = signal(2);
  public readonly virtualScroll = signal(false);
  public readonly sheet = signal(false);
  public readonly optionGroup = signal<keyof Option | undefined>(undefined);
  public readonly multiSelect = viewChild.required(MultiSelect);
}

describe('MultiSelect', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let trigger: HTMLButtonElement;
  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;

  const selectedValue = () => host.multiSelect().value();
  const queryPanel = () =>
    overlayContainerElement.querySelector<HTMLElement>('.tls-multi-select__panel');
  const queryOptions = () =>
    Array.from(
      overlayContainerElement.querySelectorAll<HTMLButtonElement>(
        '.tls-multi-select__option-button',
      ),
    );
  const queryActiveOption = () =>
    overlayContainerElement.querySelector<HTMLElement>('.tls-multi-select__option--active');
  const queryClear = () =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.tls-multi-select__clear',
    );
  const queryTriggerValue = () =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '.tls-multi-select__value',
    );
  const keydown = (key: string) => {
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    overlayContainer = TestBed.inject(OverlayContainer);
    overlayContainerElement = overlayContainer.getContainerElement();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    trigger = fixture.nativeElement.querySelector('.tls-multi-select__trigger');
  });

  afterEach(() => {
    overlayContainer.ngOnDestroy();
  });

  it('should create', () => {
    expect(host.multiSelect()).toBeTruthy();
  });

  describe('option groups', () => {
    // Listed interleaved, so the panel has to gather each group itself.
    beforeEach(() => {
      host.options.set([
        { label: 'Barbell', value: 1, disabled: false, group: 'Free weights' },
        { label: 'Treadmill', value: 2, disabled: false, group: 'Cardio' },
        { label: 'Dumbbell', value: 3, disabled: false, group: 'Free weights' },
        { label: 'Towel', value: 4, disabled: false },
      ]);
      host.optionGroup.set('group');
      fixture.detectChanges();
      trigger.click();
      fixture.detectChanges();
    });

    const queryGroups = () =>
      Array.from(overlayContainerElement.querySelectorAll<HTMLElement>('[role="group"]'));

    it('should gather each group in the order its first option appears', () => {
      expect(queryOptions().map(option => option.textContent?.trim())).toEqual([
        'Barbell',
        'Dumbbell',
        'Treadmill',
        'Towel',
      ]);
    });

    it('should name each group by its heading', () => {
      const names = queryGroups().map(group => {
        const headingId = group.getAttribute('aria-labelledby') ?? '';
        return overlayContainerElement.querySelector(`[id="${headingId}"]`)?.textContent?.trim();
      });

      expect(names).toEqual(['Free weights', 'Cardio']);
    });

    it('should list an option that names no group outside every group', () => {
      const towel = queryOptions().find(option => option.textContent?.trim() === 'Towel');

      expect(towel?.closest('[role="group"]')).toBeNull();
      expect(towel?.closest('[role="listbox"]')).not.toBeNull();
    });

    it('should navigate across groups as one list', () => {
      keydown('ArrowDown');
      keydown('ArrowDown');

      expect(queryActiveOption()?.textContent?.trim()).toBe('Treadmill');
      expect(trigger.getAttribute('aria-activedescendant')).toBe(
        queryOptions()[2].getAttribute('id'),
      );
    });
  });

  it('should start closed', () => {
    expect(queryPanel()).toBeNull();
    expect(fixture.nativeElement.querySelector('.tls-multi-select--open')).toBeNull();
  });

  describe('open / close via trigger', () => {
    it('should open the panel on trigger click and mark the host open', () => {
      trigger.click();
      fixture.detectChanges();

      expect(queryPanel()).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.tls-multi-select--open')).not.toBeNull();
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
    });

    it('should render one option button per normalized option', () => {
      trigger.click();
      fixture.detectChanges();

      const options = queryOptions();
      expect(options.length).toBe(3);
      expect(options[0].textContent?.trim()).toBe('One');
    });

    it('should close on a second trigger click (toggle) and refocus the trigger', () => {
      trigger.click();
      fixture.detectChanges();
      trigger.click();
      fixture.detectChanges();

      expect(queryPanel()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    it('should close on a press elsewhere and leave focus where it landed', () => {
      const elsewhere = document.createElement('button');
      document.body.append(elsewhere);
      trigger.click();
      fixture.detectChanges();

      elsewhere.focus();
      elsewhere.click();
      fixture.detectChanges();

      expect(queryPanel()).toBeNull();
      expect(document.activeElement).toBe(elsewhere);
      elsewhere.remove();
    });

    it('should keep focus on the trigger while an option is pressed', () => {
      trigger.click();
      fixture.detectChanges();

      const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      queryOptions()[0].dispatchEvent(press);

      expect(press.defaultPrevented).toBe(true);
    });

    it('should not open when disabled', () => {
      host.disabled.set(true);
      fixture.detectChanges();

      keydown('ArrowDown');

      expect(queryPanel()).toBeNull();
    });
  });

  describe('selection', () => {
    it('should add a value when an option is clicked and keep the panel open', () => {
      trigger.click();
      fixture.detectChanges();

      queryOptions()[0].click();
      fixture.detectChanges();

      expect(selectedValue()).toEqual([1]);
      expect(queryPanel()).not.toBeNull();
    });

    it('should toggle off a value when a selected option is clicked again', () => {
      host.value.set([1]);
      fixture.detectChanges();

      trigger.click();
      fixture.detectChanges();

      queryOptions()[0].click();
      fixture.detectChanges();

      expect(selectedValue()).toEqual([]);
    });

    it('should accumulate multiple selected values', () => {
      trigger.click();
      fixture.detectChanges();

      queryOptions()[0].click();
      fixture.detectChanges();
      queryOptions()[2].click();
      fixture.detectChanges();

      expect(selectedValue()).toEqual([1, 3]);
    });

    it('should ignore clicks on disabled options', () => {
      trigger.click();
      fixture.detectChanges();

      queryOptions()[1].click();
      fixture.detectChanges();

      expect(selectedValue()).toEqual([]);
      expect(queryPanel()).not.toBeNull();
    });

    it('should mark selected options with aria-selected', () => {
      host.value.set([1]);
      fixture.detectChanges();

      trigger.click();
      fixture.detectChanges();

      const options = queryOptions();
      expect(options[0].getAttribute('aria-selected')).toBe('true');
      expect(options[2].getAttribute('aria-selected')).toBe('false');
    });
  });

  describe('trigger label', () => {
    it('should show comma-joined labels when selection is within maxLabels', () => {
      host.value.set([1, 3]);
      fixture.detectChanges();

      expect(queryTriggerValue()?.textContent?.trim()).toBe('One, Three');
    });

    it('should show "N selected" when selection exceeds maxLabels', () => {
      host.maxLabels.set(1);
      host.value.set([1, 3]);
      fixture.detectChanges();

      expect(queryTriggerValue()?.textContent?.trim()).toBe('2 selected');
    });
  });

  describe('clear', () => {
    it('should show a clear button only when clearable and values are set', () => {
      host.clearable.set(true);
      fixture.detectChanges();
      expect(queryClear()).toBeNull();

      host.value.set([1]);
      fixture.detectChanges();
      expect(queryClear()).not.toBeNull();
    });

    it('should reset the value to an empty array when the clear button is clicked', () => {
      host.clearable.set(true);
      host.value.set([1, 3]);
      fixture.detectChanges();

      queryClear()?.click();
      fixture.detectChanges();

      expect(selectedValue()).toEqual([]);
    });
  });

  describe('keyboard', () => {
    it('should open on ArrowDown when closed', () => {
      keydown('ArrowDown');
      expect(queryPanel()).not.toBeNull();
    });

    it('should open on ArrowUp when closed', () => {
      keydown('ArrowUp');
      expect(queryPanel()).not.toBeNull();
    });

    it('should move active down skipping disabled options', () => {
      keydown('ArrowDown'); // opens, active = 0
      expect(queryActiveOption()?.textContent?.trim()).toBe('One');

      keydown('ArrowDown'); // skips disabled "Two" -> index 2 (Three)
      expect(queryActiveOption()?.textContent?.trim()).toBe('Three');
    });

    it('should move active to the last enabled option on End', () => {
      keydown('ArrowDown'); // opens, active = 0 (One)
      keydown('End');
      expect(queryActiveOption()?.textContent?.trim()).toBe('Three');
    });

    it('should move active to the first enabled option on Home', () => {
      keydown('ArrowDown'); // opens, active = 0
      keydown('End'); // -> Three
      keydown('Home');
      expect(queryActiveOption()?.textContent?.trim()).toBe('One');
    });

    it('should toggle the active option on Enter without closing', () => {
      keydown('ArrowDown'); // opens, active = 0
      keydown('Enter');

      expect(selectedValue()).toEqual([1]);
      expect(queryPanel()).not.toBeNull();
    });

    it('should close on Escape', () => {
      keydown('ArrowDown'); // opens
      keydown('Escape');
      expect(queryPanel()).toBeNull();
    });

    it('should close on Tab', () => {
      keydown('ArrowDown'); // opens
      keydown('Tab');
      expect(queryPanel()).toBeNull();
    });

    it('should clear on Backspace when clearable with values', () => {
      host.clearable.set(true);
      host.value.set([1, 3]);
      fixture.detectChanges();

      keydown('Backspace');
      expect(selectedValue()).toEqual([]);
    });
  });

  describe('accessibility', () => {
    it('should expose the combobox role and not set aria-controls while closed', () => {
      expect(trigger.getAttribute('role')).toBe('combobox');
      expect(trigger.getAttribute('aria-controls')).toBeNull();
    });

    it('should point aria-controls at the listbox while open', () => {
      trigger.click();
      fixture.detectChanges();

      const listbox = queryPanel();
      const listboxId = listbox?.getAttribute('id');
      expect(listboxId).toBeTruthy();
      expect(trigger.getAttribute('aria-controls')).toBe(listboxId);
    });

    it('should track the active option via aria-activedescendant', () => {
      keydown('ArrowDown'); // opens, active = 0 (One)

      const activeOption = queryActiveOption()?.querySelector('.tls-multi-select__option-button');
      expect(activeOption?.getAttribute('id')).toBeTruthy();
      expect(trigger.getAttribute('aria-activedescendant')).toBe(
        activeOption?.getAttribute('id') ?? null,
      );
    });
  });

  describe('virtual scroll', () => {
    const MANY_OPTIONS: Option[] = Array.from({ length: 1000 }, (_, index) => ({
      label: `Option ${index}`,
      value: index,
      disabled: false,
    }));

    const queryViewport = () =>
      overlayContainerElement.querySelector<HTMLElement>('.tls-virtual-scroll__viewport');

    // The CDK viewport finishes initializing in a microtask scheduled outside Angular,
    // so the rendered window only exists after a full event-loop turn.
    const settle = async () => {
      await fixture.whenStable();
      await new Promise(resolve => setTimeout(resolve));
      fixture.detectChanges();
    };

    beforeEach(() => {
      host.virtualScroll.set(true);
      host.options.set(MANY_OPTIONS);
      fixture.detectChanges();
    });

    it('should mark the windowing viewport as a multiselectable listbox', async () => {
      trigger.click();
      fixture.detectChanges();
      await settle();

      const viewport = queryViewport();
      expect(viewport?.getAttribute('role')).toBe('listbox');
      expect(viewport?.getAttribute('aria-multiselectable')).toBe('true');
      expect(trigger.getAttribute('aria-controls')).toBe(viewport?.getAttribute('id'));
      expect(queryOptions().length).toBeLessThan(MANY_OPTIONS.length);
    });

    it('should toggle values and keep the panel open, showing the check on selected rows', async () => {
      trigger.click();
      fixture.detectChanges();
      await settle();

      queryOptions()[0].click();
      fixture.detectChanges();

      expect(selectedValue()).toEqual([0]);
      expect(queryPanel()).not.toBeNull();
      const selectedButton = queryOptions()[0];
      expect(selectedButton.getAttribute('aria-selected')).toBe('true');
      expect(selectedButton.querySelector('.tls-multi-select__option-check')).not.toBeNull();
    });
  });

  describe('sheet presentation', () => {
    const querySheet = () =>
      overlayContainerElement.querySelector<HTMLElement>('.tls-option-sheet');
    const queryDone = () =>
      overlayContainerElement.querySelector<HTMLButtonElement>('.tls-option-sheet__footer button');

    beforeEach(async () => {
      overlayContainer.ngOnDestroy();
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [HostComponent],
        providers: [
          {
            provide: MULTI_SELECT_CONFIG,
            useValue: { ...DEFAULT_MULTI_SELECT_CONFIG, sheetBelow: 'sm', doneLabel: 'Fertig' },
          },
          { provide: ViewportService, useValue: { isBelow: () => signal(true) } },
        ],
      }).compileComponents();

      overlayContainer = TestBed.inject(OverlayContainer);
      overlayContainerElement = overlayContainer.getContainerElement();

      fixture = TestBed.createComponent(HostComponent);
      host = fixture.componentInstance;
      host.sheet.set(true);
      fixture.detectChanges();
      await fixture.whenStable();

      trigger = fixture.nativeElement.querySelector('.tls-multi-select__trigger');
    });

    it('opens the list as a sheet with a Done button under it', () => {
      trigger.click();
      fixture.detectChanges();

      expect(querySheet()).not.toBeNull();
      expect(queryPanel()?.classList.contains('tls-multi-select__panel--sheet')).toBe(true);
      expect(queryDone()?.textContent?.trim()).toBe('Fertig');
    });

    it('keeps the sheet open across picks and closes it on Done, handing focus back', () => {
      trigger.click();
      fixture.detectChanges();

      queryOptions()[0].click();
      fixture.detectChanges();
      queryOptions()[2].click();
      fixture.detectChanges();
      expect(querySheet()).not.toBeNull();

      queryDone()?.click();
      fixture.detectChanges();

      expect(selectedValue()).toEqual([1, 3]);
      expect(querySheet()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });

    it('offers no Done button beside the field, where a press elsewhere closes the list', () => {
      host.sheet.set(false);
      fixture.detectChanges();

      trigger.click();
      fixture.detectChanges();

      expect(queryPanel()).not.toBeNull();
      expect(queryDone()).toBeNull();
    });
  });

  it('should dispose the overlay when destroyed while open', () => {
    trigger.click();
    fixture.detectChanges();
    expect(queryPanel()).not.toBeNull();

    fixture.destroy();

    expect(queryPanel()).toBeNull();
  });
});
