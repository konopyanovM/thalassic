import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChipInput } from './chip-input';

describe('ChipInput', () => {
  let component: ChipInput;
  let fixture: ComponentFixture<ChipInput>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChipInput],
    }).compileComponents();

    fixture = TestBed.createComponent(ChipInput);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  /** The remove buttons the chips carry, in order. */
  const removeButtons = (): HTMLButtonElement[] =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
        '.tls-chip__remove',
      ),
    );

  it('removes a chip from its own button, named for its value', async () => {
    fixture.componentRef.setInput('value', ['squat', 'press']);
    await fixture.whenStable();

    const [, press] = removeButtons();
    expect(press.getAttribute('aria-label')).toBe('Remove press');

    press.click();
    expect(component.value()).toEqual(['squat']);
  });

  it('draws no way to remove a chip while the field cannot be changed', async () => {
    fixture.componentRef.setInput('value', ['squat']);
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();

    expect(removeButtons()).toEqual([]);
  });
});
