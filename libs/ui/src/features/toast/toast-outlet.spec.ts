import { Overlay } from '@angular/cdk/overlay';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewportService } from '@thalassic/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastOutlet } from './toast-outlet';
import { DEFAULT_TOAST_CONFIG, ToastConfig } from './toast.config';
import { ToastService } from './toast.service';
import { TOAST_CONFIG } from './toast.token';

/**
 * Minimal Overlay stand-in, so the service never attaches an outlet of its own
 * and the one under test is the only stack rendered.
 */
function overlayStub() {
  const positionStrategy = { global: () => ({ top: () => ({ left: () => ({}) }) }) };
  return {
    create: vi.fn(() => ({ attach: vi.fn() })),
    position: () => positionStrategy,
    scrollStrategies: { noop: () => ({}) },
  };
}

describe('ToastOutlet', () => {
  let fixture: ComponentFixture<ToastOutlet>;
  /** Stands in for every `isBelow` query, since jsdom cannot resize its viewport. */
  let below: WritableSignal<boolean>;

  /** Renders the outlet with one toast under the given config overrides. */
  function render(config: Partial<ToastConfig>, withViewport = true): void {
    below = signal(true);
    TestBed.configureTestingModule({
      providers: [
        { provide: Overlay, useValue: overlayStub() },
        { provide: TOAST_CONFIG, useValue: { ...DEFAULT_TOAST_CONFIG, ...config } },
        ...(withViewport
          ? [{ provide: ViewportService, useValue: { isBelow: () => below } }]
          : []),
      ],
    });
    TestBed.inject(ToastService).show({ message: 'Saved', duration: 0 });
    fixture = TestBed.createComponent(ToastOutlet);
    fixture.detectChanges();
  }

  /** The region element's class list. */
  function regionClasses(): DOMTokenList {
    const region = fixture.nativeElement.querySelector('.tls-toast-region') as HTMLElement;
    return region.classList;
  }

  afterEach(() => TestBed.inject(ToastService).clear());

  it('uses position when compactPosition is null', () => {
    render({ position: 'top-end', compactPosition: null, compactBelow: 'sm' });

    expect(regionClasses()).toContain('tls-toast-region--top');
    expect(regionClasses()).toContain('tls-toast-region--end');
  });

  it('uses compactPosition below compactBelow', () => {
    render({ position: 'top-end', compactPosition: 'bottom-center', compactBelow: 'sm' });

    expect(regionClasses()).toContain('tls-toast-region--bottom');
    expect(regionClasses()).toContain('tls-toast-region--center');
  });

  it('re-anchors when the viewport crosses the bound', () => {
    render({ position: 'top-end', compactPosition: 'bottom-center', compactBelow: 'sm' });
    expect(regionClasses()).toContain('tls-toast-region--bottom');

    below.set(false);
    fixture.detectChanges();

    expect(regionClasses()).toContain('tls-toast-region--top');
    expect(regionClasses()).toContain('tls-toast-region--end');
  });

  it('ignores compactPosition without a ViewportService', () => {
    render({ position: 'top-end', compactPosition: 'bottom-center', compactBelow: 'sm' }, false);

    expect(regionClasses()).toContain('tls-toast-region--top');
  });

  it('marks the toasts behind the front one while the pile is collapsed', () => {
    render({ stacking: 'collapsed' });
    TestBed.inject(ToastService).show({ message: 'Newer', duration: 0 });
    fixture.detectChanges();

    const toasts = [...fixture.nativeElement.querySelectorAll('.tls-toast')] as HTMLElement[];
    expect(toasts.map(toast => toast.classList.contains('tls-toast--behind'))).toEqual([false, true]);
  });

  it('marks none behind once the pile is laid out as a list', () => {
    render({ stacking: 'expanded' });
    TestBed.inject(ToastService).show({ message: 'Newer', duration: 0 });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.tls-toast--behind').length).toBe(0);
  });
});
