import { Directionality } from '@angular/cdk/bidi';
import { Component, signal, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MotionService, motionLevel } from '@thalassic/core';
import { FakeMediaElement } from '../../fake-media-element';
import { MediaChromeController } from '../../media-chrome-controller';
import { MediaController } from '../../media-controller';
import { formatMediaTime, MediaScrubber } from './scrubber';

@Component({
  imports: [MediaScrubber],
  providers: [MediaController],
  template: '<tls-media-scrubber />',
})
class ScrubberHost {}

@Component({
  imports: [MediaScrubber],
  providers: [MediaController],
  template: '<tls-media-scrubber edge />',
})
class EdgeScrubberHost {}

const setup = (
  host: Type<unknown> = ScrubberHost,
): { fixture: ComponentFixture<unknown>; media: FakeMediaElement } => {
  const fixture = TestBed.createComponent(host);
  const controller = fixture.debugElement.injector.get(MediaController);
  const media = new FakeMediaElement();
  controller.attach(media as unknown as HTMLMediaElement);
  media.duration = 245; // 4:05
  media.fire('durationchange');
  media.currentTime = 83; // 1:23
  media.fire('timeupdate');
  fixture.detectChanges();
  return { fixture, media };
};

describe('MediaScrubber', () => {
  it('exposes slider ARIA with a human-readable value text', () => {
    const { fixture } = setup();
    const slider = fixture.nativeElement.querySelector('[role="slider"]');

    expect(slider.getAttribute('aria-valuemin')).toBe('0');
    expect(slider.getAttribute('aria-valuemax')).toBe('245');
    expect(slider.getAttribute('aria-valuenow')).toBe('83');
    expect(slider.getAttribute('aria-valuetext')).toBe('1:23 of 4:05');
  });

  it('scrubs on pointer drag and commits on release', () => {
    const { fixture, media } = setup();
    const slider = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;
    slider.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100 }) as DOMRect;
    slider.setPointerCapture = () => undefined;
    slider.releasePointerCapture = () => undefined;

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 50, pointerId: 1 }));
    slider.dispatchEvent(new PointerEvent('pointermove', { clientX: 75, pointerId: 1 }));
    fixture.detectChanges();
    // Mid-drag: playback timeupdates must not move the thumb.
    media.currentTime = 10;
    media.fire('timeupdate');
    fixture.detectChanges();
    const slider2 = fixture.nativeElement.querySelector('[role="slider"]');
    expect(Number(slider2.getAttribute('aria-valuenow'))).toBeCloseTo(245 * 0.75, 0);

    slider.dispatchEvent(new PointerEvent('pointerup', { clientX: 75, pointerId: 1 }));
    expect(media.currentTime).toBeCloseTo(245 * 0.75, 0);
  });

  it('ignores pointer events from a pointer other than the captured one', () => {
    const { media, fixture } = setup();
    const slider = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;
    slider.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100 }) as DOMRect;
    slider.setPointerCapture = () => undefined;
    slider.releasePointerCapture = () => undefined;

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 50, pointerId: 1 }));
    slider.dispatchEvent(new PointerEvent('pointermove', { clientX: 90, pointerId: 2 }));
    slider.dispatchEvent(new PointerEvent('pointerup', { clientX: 90, pointerId: 2 }));
    fixture.detectChanges();

    // The second pointer neither moved the scrub position nor ended the drag;
    // the announced value is the rounded midpoint (122.5 → 123).
    const slider2 = fixture.nativeElement.querySelector('[role="slider"]');
    expect(Number(slider2.getAttribute('aria-valuenow'))).toBe(123);

    // Release commits the held midpoint — the foreign pointer's coordinates
    // never entered the scrub.
    slider.dispatchEvent(new PointerEvent('pointerup', { clientX: 75, pointerId: 1 }));
    expect(media.currentTime).toBeCloseTo(245 * 0.5, 1);
  });

  it('flips horizontal arrow keys under a right-to-left direction', () => {
    const { fixture, media } = setup();
    TestBed.inject(Directionality).valueSignal.set('rtl');
    const slider = fixture.nativeElement.querySelector('[role="slider"]') as HTMLElement;

    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(media.currentTime).toBe(78);

    // Seeks update the controller's time signal optimistically, so the flipped
    // forward key steps from the just-seeked 78 back to 83.
    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(media.currentTime).toBe(83);
  });
});

describe('MediaScrubber along an edge', () => {
  /** The slider with a 100px-wide box and pointer capture stubbed, which the test DOM lacks. */
  const sliderOf = (fixture: ComponentFixture<unknown>): HTMLElement => {
    const slider = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="slider"]',
    ) as HTMLElement;
    slider.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100 }) as DOMRect;
    slider.setPointerCapture = () => undefined;
    slider.releasePointerCapture = () => undefined;
    return slider;
  };

  it('marks itself as running along an edge only when asked to', () => {
    const edge = sliderOf(setup(EdgeScrubberHost).fixture);
    expect(edge.classList).toContain('tls-media-scrubber--edge');

    const inset = sliderOf(setup().fixture);
    expect(inset.classList).not.toContain('tls-media-scrubber--edge');
  });

  it('marks itself while dragged, and lets go on release', () => {
    const { fixture } = setup(EdgeScrubberHost);
    const slider = sliderOf(fixture);

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 50, pointerId: 1 }));
    fixture.detectChanges();
    expect(slider.classList).toContain('tls-media-scrubber--dragging');

    slider.dispatchEvent(new PointerEvent('pointerup', { clientX: 50, pointerId: 1 }));
    fixture.detectChanges();
    expect(slider.classList).not.toContain('tls-media-scrubber--dragging');
  });

  it('lets go of the drag mark when the pointer is cancelled', () => {
    const { fixture } = setup(EdgeScrubberHost);
    const slider = sliderOf(fixture);

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 50, pointerId: 1 }));
    fixture.detectChanges();
    slider.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 }));
    fixture.detectChanges();

    expect(slider.classList).not.toContain('tls-media-scrubber--dragging');
  });

  it('seeks from the same pointer maths as an inset scrubber', () => {
    const { fixture, media } = setup(EdgeScrubberHost);
    const slider = sliderOf(fixture);

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 75, pointerId: 1 }));
    slider.dispatchEvent(new PointerEvent('pointerup', { clientX: 75, pointerId: 1 }));

    expect(media.currentTime).toBeCloseTo(245 * 0.75, 0);
  });

  it('maps the pointer to where the thumb travels, which stops short of the track’s ends by half a thumb', () => {
    const { fixture, media } = setup(EdgeScrubberHost);
    const slider = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="slider"]',
    ) as HTMLElement;
    // A 112px track with a 12px thumb: the thumb's centre travels from 6 to 106.
    slider.getBoundingClientRect = () => ({ left: 0, width: 112, right: 112 }) as DOMRect;
    slider.setPointerCapture = () => undefined;
    slider.releasePointerCapture = () => undefined;
    Object.defineProperty(slider.querySelector('.track__thumb'), 'offsetWidth', { value: 12 });
    const seekTo = (clientX: number): number => {
      slider.dispatchEvent(new PointerEvent('pointerdown', { clientX, pointerId: 1 }));
      slider.dispatchEvent(new PointerEvent('pointerup', { clientX, pointerId: 1 }));
      return media.currentTime;
    };

    expect(seekTo(6)).toBeCloseTo(0, 5);
    expect(seekTo(56)).toBeCloseTo(245 / 2, 5);
    expect(seekTo(106)).toBeCloseTo(245, 5);
    // Past the thumb's travel, at the track's very ends, it holds at the ends.
    expect(seekTo(0)).toBeCloseTo(0, 5);
    expect(seekTo(112)).toBeCloseTo(245, 5);
  });

  it('seeks from the inline end under a right-to-left direction', () => {
    const { fixture, media } = setup(EdgeScrubberHost);
    TestBed.inject(Directionality).valueSignal.set('rtl');
    const slider = sliderOf(fixture);

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 75, pointerId: 1 }));
    slider.dispatchEvent(new PointerEvent('pointerup', { clientX: 75, pointerId: 1 }));

    expect(media.currentTime).toBeCloseTo(245 * 0.25, 0);
  });
});

describe('MediaScrubber in a chrome that hides', () => {
  @Component({
    imports: [MediaScrubber],
    providers: [MediaController, MediaChromeController],
    template: '<tls-media-scrubber />',
  })
  class HeldChromeScrubberHost {}

  it('holds the chrome for as long as it is dragged', () => {
    const { fixture } = setup(HeldChromeScrubberHost);
    const chrome = fixture.debugElement.injector.get(MediaChromeController);
    const slider = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="slider"]',
    ) as HTMLElement;
    slider.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100 }) as DOMRect;
    slider.setPointerCapture = () => undefined;
    slider.releasePointerCapture = () => undefined;
    expect(chrome.held()).toBe(false);

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 50, pointerId: 1 }));
    fixture.detectChanges();
    expect(chrome.held()).toBe(true);

    slider.dispatchEvent(new PointerEvent('pointerup', { clientX: 50, pointerId: 1 }));
    fixture.detectChanges();
    expect(chrome.held()).toBe(false);
  });
});

describe('MediaScrubber playhead', () => {
  /** Stands in for the app's motion level, which the test DOM has no service for. */
  const level = signal<motionLevel>('full');

  /** The fraction of the track the scrubber paints as played, read off its host. */
  const painted = (fixture: ComponentFixture<unknown>): number =>
    Number(
      (
        (fixture.nativeElement as HTMLElement).querySelector('[role="slider"]') as HTMLElement
      ).style.getPropertyValue('--tls-media-played'),
    );

  beforeEach(() => {
    level.set('full');
    TestBed.configureTestingModule({
      providers: [{ provide: MotionService, useValue: { currentMotionLevel: level } }],
    });
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame'] });
  });

  afterEach(() => vi.useRealTimers());

  it('paints the played fraction as the time updates', () => {
    const { fixture, media } = setup();
    expect(painted(fixture)).toBeCloseTo(83 / 245, 5);

    media.currentTime = 122.5;
    media.fire('timeupdate');
    fixture.detectChanges();

    expect(painted(fixture)).toBeCloseTo(0.5, 5);
  });

  it('follows the playhead frame by frame during playback, between time updates', () => {
    const { fixture, media } = setup();
    media.play();
    fixture.detectChanges();

    // The element moves on without reporting it: no `timeupdate` is fired.
    media.currentTime = 122.5;
    vi.advanceTimersToNextFrame();
    expect(painted(fixture)).toBeCloseTo(0.5, 5);

    media.currentTime = 183.75;
    vi.advanceTimersToNextFrame();
    expect(painted(fixture)).toBeCloseTo(0.75, 5);
  });

  it('stays where the last time update left it while paused', () => {
    const { fixture, media } = setup();
    media.play();
    fixture.detectChanges();
    media.pause();
    fixture.detectChanges();

    media.currentTime = 122.5;
    vi.advanceTimersToNextFrame();

    expect(painted(fixture)).toBeCloseTo(83 / 245, 5);
  });

  it('steps with the time updates alone where motion is turned off', () => {
    level.set('none');
    const { fixture, media } = setup();
    media.play();
    fixture.detectChanges();

    media.currentTime = 122.5;
    vi.advanceTimersToNextFrame();
    expect(painted(fixture)).toBeCloseTo(83 / 245, 5);

    media.fire('timeupdate');
    fixture.detectChanges();
    expect(painted(fixture)).toBeCloseTo(0.5, 5);
  });

  it('shows the scrub position, not the playhead, while dragged during playback', () => {
    const { fixture, media } = setup();
    const slider = (fixture.nativeElement as HTMLElement).querySelector(
      '[role="slider"]',
    ) as HTMLElement;
    slider.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100 }) as DOMRect;
    slider.setPointerCapture = () => undefined;
    slider.releasePointerCapture = () => undefined;
    media.play();
    fixture.detectChanges();

    slider.dispatchEvent(new PointerEvent('pointerdown', { clientX: 75, pointerId: 1 }));
    fixture.detectChanges();
    media.currentTime = 10;
    vi.advanceTimersToNextFrame();

    expect(painted(fixture)).toBeCloseTo(0.75, 5);
  });

  it('asks for no further frames once destroyed mid-playback', () => {
    const { fixture, media } = setup();
    media.play();
    fixture.detectChanges();
    expect(vi.getTimerCount()).toBe(1);

    fixture.destroy();

    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('formatMediaTime', () => {
  it('formats minutes and seconds under an hour', () => {
    expect(formatMediaTime(0)).toBe('0:00');
    expect(formatMediaTime(65)).toBe('1:05');
    expect(formatMediaTime(599)).toBe('9:59');
  });

  it('adds an hours segment with padded minutes past an hour', () => {
    expect(formatMediaTime(3600)).toBe('1:00:00');
    expect(formatMediaTime(3661)).toBe('1:01:01');
    expect(formatMediaTime(7325)).toBe('2:02:05');
  });
});
