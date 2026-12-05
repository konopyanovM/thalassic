import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageSkeletonDirective } from './image-skeleton.directive';
import { DEFAULT_SKELETON_CONFIG } from './skeleton.config';
import { SKELETON_CONFIG } from './skeleton.token';

const LOADING_CLASS = 'tls-image-skeleton--loading';

/** Whether the stubbed images report their picture as already held. */
let complete = false;
/** Settles every decode started since the last call, in the order they began. */
let pendingDecodes: (() => void)[] = [];

@Component({
  imports: [ImageSkeletonDirective],
  template: `<img tlsImageSkeleton alt="" [src]="source()" />`,
})
class HostComponent {
  public readonly source = signal('first.jpg');
}

describe('ImageSkeletonDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let image: HTMLImageElement;
  const originalComplete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'complete');
  const originalDecode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'decode');

  /** Renders the host, with its image holding its picture already or not. */
  async function render(alreadyComplete: boolean): Promise<void> {
    complete = alreadyComplete;
    fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    image = fixture.nativeElement.querySelector('img');
  }

  /** Fires the image's `load` and lets its decode finish. */
  async function finishLoading(): Promise<void> {
    complete = true;
    image.dispatchEvent(new Event('load'));
    await settleDecodes();
  }

  async function settleDecodes(): Promise<void> {
    const decodes = pendingDecodes;
    pendingDecodes = [];
    decodes.forEach(resolve => resolve());
    // The directive settles in the decode's own continuation, which runs
    // before a render is scheduled for it.
    await Promise.resolve();
    await fixture.whenStable();
  }

  beforeEach(() => {
    // jsdom neither loads pictures nor decodes them, so both are stood in for.
    Object.defineProperty(HTMLImageElement.prototype, 'complete', {
      configurable: true,
      get: () => complete,
    });
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
      configurable: true,
      value: () => new Promise<void>(resolve => pendingDecodes.push(resolve)),
    });
    pendingDecodes = [];

    TestBed.configureTestingModule({ imports: [HostComponent] });
  });

  afterEach(() => {
    if (originalComplete) Object.defineProperty(HTMLImageElement.prototype, 'complete', originalComplete);
    if (originalDecode) {
      Object.defineProperty(HTMLImageElement.prototype, 'decode', originalDecode);
    } else {
      Reflect.deleteProperty(HTMLImageElement.prototype, 'decode');
    }
  });

  it('should carry its block class whatever its state', async () => {
    await render(true);
    expect(image.classList).toContain('tls-image-skeleton');
  });

  it('should draw the placeholder while the picture is on its way', async () => {
    await render(false);
    expect(image.classList).toContain(LOADING_CLASS);
  });

  it('should not draw the placeholder for a picture already held', async () => {
    await render(true);
    expect(image.classList).not.toContain(LOADING_CLASS);
  });

  it('should keep the placeholder until the loaded picture is decoded', async () => {
    await render(false);

    image.dispatchEvent(new Event('load'));
    await fixture.whenStable();
    expect(image.classList).toContain(LOADING_CLASS);

    await settleDecodes();
    expect(image.classList).not.toContain(LOADING_CLASS);
  });

  it('should clear the placeholder when the picture cannot be decoded', async () => {
    await render(false);
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
      configurable: true,
      value: () => Promise.reject(new Error('EncodingError')),
    });

    image.dispatchEvent(new Event('load'));
    await fixture.whenStable();
    expect(image.classList).not.toContain(LOADING_CLASS);
  });

  it('should clear the placeholder when the picture fails to load', async () => {
    await render(false);

    image.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(image.classList).not.toContain(LOADING_CLASS);
  });

  it('should draw the placeholder again for a new source still on its way', async () => {
    await render(false);
    await finishLoading();

    complete = false;
    fixture.componentInstance.source.set('second.jpg');
    await fixture.whenStable();
    expect(image.classList).toContain(LOADING_CLASS);

    await finishLoading();
    expect(image.classList).not.toContain(LOADING_CLASS);
  });

  it('should not let a superseded picture clear the placeholder of its successor', async () => {
    await render(false);

    // The first picture loads, but the source changes before it is decoded.
    image.dispatchEvent(new Event('load'));
    fixture.componentInstance.source.set('second.jpg');
    await fixture.whenStable();

    await settleDecodes();
    expect(image.classList).toContain(LOADING_CLASS);
  });

  it('should pulse unless the skeleton config turns animation off', async () => {
    await render(false);
    expect(image.classList).not.toContain('tls-image-skeleton--no-animate');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [{ provide: SKELETON_CONFIG, useValue: { ...DEFAULT_SKELETON_CONFIG, animate: false } }],
    });
    await render(false);
    expect(image.classList).toContain('tls-image-skeleton--no-animate');
  });
});
