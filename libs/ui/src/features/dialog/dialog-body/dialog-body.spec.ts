import { ScrollDispatcher } from '@angular/cdk/scrolling';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DialogBody } from './dialog-body';

describe('DialogBody', () => {
  let component: DialogBody;
  let fixture: ComponentFixture<DialogBody>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogBody],
    }).compileComponents();

    fixture = TestBed.createComponent(DialogBody);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reports its own scroll to the scroll dispatcher', () => {
    const scrolled = vi.fn();
    const subscription = TestBed.inject(ScrollDispatcher)
      .scrolled(0)
      .subscribe(scrolled);

    (fixture.nativeElement as HTMLElement).dispatchEvent(new Event('scroll'));

    expect(scrolled).toHaveBeenCalledTimes(1);
    subscription.unsubscribe();
  });

  it('carries the dialog body class', () => {
    expect(
      (fixture.nativeElement as HTMLElement).classList.contains(
        'tls-dialog__body',
      ),
    ).toBe(true);
  });
});
