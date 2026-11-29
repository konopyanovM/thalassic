import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PickerField } from './picker-field';

describe('PickerField', () => {
  let component: PickerField;
  let fixture: ComponentFixture<PickerField>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PickerField],
    }).compileComponents();

    fixture = TestBed.createComponent(PickerField);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('marks the host open while the consumer panel is open', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.classList).toContain('tls-picker-field--open');
  });

  it('disables the trigger with the field', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(trigger.disabled).toBe(true);
  });

  it('hands the trigger the id, names and error state a form control forwards', () => {
    fixture.componentRef.setInput('inputId', 'workout');
    fixture.componentRef.setInput('ariaLabelledby', 'workout-label');
    fixture.componentRef.setInput('ariaDescribedby', 'workout-error');
    fixture.componentRef.setInput('invalid', true);
    fixture.detectChanges();

    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(trigger.id).toBe('workout');
    expect(trigger.getAttribute('aria-labelledby')).toBe('workout-label');
    expect(trigger.getAttribute('aria-describedby')).toBe('workout-error');
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.classList).toContain('tls-form-control--show-error');
  });

  it('shows no error ring on a disabled field', () => {
    fixture.componentRef.setInput('invalid', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.classList).not.toContain('tls-form-control--show-error');
  });

  it('moves focus to its trigger rather than its frame', () => {
    fixture.componentInstance.focus();

    expect(document.activeElement).toBe(
      (fixture.nativeElement as HTMLElement).querySelector('.tls-picker-field__trigger'),
    );
  });
});
