import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Chip } from './chip';

describe('Chip', () => {
  let component: Chip;
  let fixture: ComponentFixture<Chip>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Chip],
    }).compileComponents();

    fixture = TestBed.createComponent(Chip);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows no remove button unless removable', () => {
    expect((fixture.nativeElement as HTMLElement).querySelector('.tls-chip__remove')).toBeNull();
  });

  it('reports a press of its remove button, named for what goes', async () => {
    fixture.componentRef.setInput('label', 'Chest');
    fixture.componentRef.setInput('removable', true);
    fixture.componentRef.setInput('removeLabel', 'Remove chest');
    await fixture.whenStable();

    let removals = 0;
    component.remove.subscribe(() => (removals += 1));
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.tls-chip__remove',
    );
    if (!button) throw new Error('No remove button');

    expect(button.getAttribute('aria-label')).toBe('Remove chest');
    expect((fixture.nativeElement as HTMLElement).classList).toContain('tls-chip--removable');
    button.click();
    expect(removals).toBe(1);
  });
});
