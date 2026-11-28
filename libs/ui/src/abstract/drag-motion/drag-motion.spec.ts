import { ApplicationRef, Injector, Renderer2, RendererStyleFlags2 } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { settleCurve } from './settle-curve';
import { DragMotion } from './drag-motion';

function fakeRenderer(): Renderer2 {
  return {
    setStyle: vi.fn(),
    removeStyle: vi.fn(),
  } as unknown as Renderer2;
}

describe('DragMotion', () => {
  let renderer: Renderer2;
  let panel: HTMLElement;
  let backdrop: HTMLElement;
  let motion: DragMotion;

  // The surfaces are empty elements that compare structurally equal, so a
  // write is matched to its element by identity rather than `toHaveBeenCalledWith`.
  const wroteStyle = (element: HTMLElement, ...rest: unknown[]): boolean =>
    vi
      .mocked(renderer.setStyle)
      .mock.calls.some(
        call => call[0] === element && rest.every((value, index) => call[index + 1] === value),
      );
  const removedStyle = (element: HTMLElement, style: string): boolean =>
    vi
      .mocked(renderer.removeStyle)
      .mock.calls.some(call => call[0] === element && call[1] === style);

  beforeEach(() => {
    TestBed.configureTestingModule({});
    renderer = fakeRenderer();
    panel = document.createElement('div');
    backdrop = document.createElement('div');
    motion = new DragMotion({
      property: '--tls-test-drag',
      backdropOpacity: progress => 1 - progress,
      renderer,
      injector: TestBed.inject(Injector),
    });
  });

  it('rests idle until a gesture begins', () => {
    expect(motion.state()).toBe('idle');

    motion.begin({ panel, backdrop, extent: 200 });

    expect(motion.state()).toBe('dragging');
  });

  it('stops the surface and the backdrop transitioning while the finger holds them', () => {
    motion.begin({ panel, backdrop, extent: 200 });

    expect(wroteStyle(panel, 'transition', 'none')).toBe(true);
    expect(wroteStyle(backdrop, 'transition', 'none')).toBe(true);
  });

  it('writes the offset to the custom property as a dashed name', () => {
    motion.begin({ panel, backdrop, extent: 200 });
    motion.follow(50);

    expect(wroteStyle(panel, '--tls-test-drag', '50px', RendererStyleFlags2.DashCase)).toBe(true);
  });

  it('sets the backdrop opacity from the drag progress through the supplied function', () => {
    motion.begin({ panel, backdrop, extent: 200 });
    motion.follow(50);

    expect(wroteStyle(backdrop, 'opacity', '0.75')).toBe(true);
  });

  it('clamps the progress to the extent, leaving the offset as given', () => {
    motion.begin({ panel, backdrop, extent: 200 });
    motion.follow(260);

    expect(wroteStyle(panel, '--tls-test-drag', '260px', RendererStyleFlags2.DashCase)).toBe(true);
    expect(wroteStyle(backdrop, 'opacity', '0')).toBe(true);
  });

  it('reads a zero extent as no progress', () => {
    motion.begin({ panel, backdrop, extent: 0 });
    motion.follow(30);

    expect(wroteStyle(backdrop, 'opacity', '1')).toBe(true);
  });

  it('leaves the backdrop alone where there is none', async () => {
    const done = vi.fn();
    motion.begin({ panel, backdrop: null, extent: 200 });
    motion.follow(50);
    motion.settle(0, done);

    // Drive the render and wait for microtasks
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));

    const touched = [
      ...vi.mocked(renderer.setStyle).mock.calls,
      ...vi.mocked(renderer.removeStyle).mock.calls,
    ].map(call => call[0]);
    expect(touched.every(element => element === panel)).toBe(true);
    expect(wroteStyle(panel, 'opacity')).toBe(false);
  });

  it('times the settle with a spring from the offset last written, on the surface and the backdrop', async () => {
    const done = vi.fn();
    motion.begin({ panel, backdrop, extent: 200 });
    // The fake renderer writes nothing, so the offset a drag left is set by hand.
    panel.style.setProperty('--tls-test-drag', '50px');

    motion.settle(200, done, 1);
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));

    const { duration, easing } = settleCurve(150, 1);
    for (const element of [panel, backdrop]) {
      expect(
        wroteStyle(element, '--tls-settle-duration', `${duration}ms`, RendererStyleFlags2.DashCase),
      ).toBe(true);
      expect(wroteStyle(element, '--tls-settle-easing', easing, RendererStyleFlags2.DashCase)).toBe(
        true,
      );
    }
  });

  it('takes the settle timing off the surface and the backdrop at rest', async () => {
    const done = vi.fn(() => motion.rest());
    motion.begin({ panel, backdrop, extent: 200 });
    motion.settle(200, done);
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));

    for (const element of [panel, backdrop]) {
      expect(wroteStyle(element, '--tls-settle-easing')).toBe(true);
      expect(removedStyle(element, '--tls-settle-duration')).toBe(true);
      expect(removedStyle(element, '--tls-settle-easing')).toBe(true);
    }
  });

  it('settles by handing back the transitions and writing the target after render', async () => {
    const done = vi.fn();
    motion.begin({ panel, backdrop, extent: 200 });
    motion.follow(50);

    motion.settle(200, done);

    // Synchronous side effects
    expect(motion.state()).toBe('settling');
    expect(removedStyle(panel, 'transition')).toBe(true);
    expect(removedStyle(backdrop, 'transition')).toBe(true);
    // Deferred until afterNextRender
    expect(wroteStyle(panel, '--tls-test-drag', '200px', RendererStyleFlags2.DashCase)).toBe(false);
    expect(done).not.toHaveBeenCalled();

    // Drive the render and wait for microtasks
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));

    // The deferred target write has run
    expect(wroteStyle(panel, '--tls-test-drag', '200px', RendererStyleFlags2.DashCase)).toBe(true);
    expect(wroteStyle(backdrop, 'opacity', '0')).toBe(true);
  });

  it('stays settling until told to rest, so a dispose can follow with the class still on', async () => {
    const done = vi.fn();
    motion.begin({ panel, backdrop, extent: 200 });
    motion.settle(200, done);

    expect(motion.state()).toBe('settling');

    // Drive the render and wait for microtasks
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));

    // State is still settling even after done has run, until rest() is called
    expect(motion.state()).toBe('settling');

    motion.rest();

    expect(motion.state()).toBe('idle');
  });

  it('lets a gesture that begins during a settle supersede it: the settle neither moves the surface nor reports', async () => {
    const supersededDone = vi.fn();
    motion.begin({ panel, backdrop, extent: 200 });
    motion.settle(0, supersededDone);

    const next = document.createElement('div');
    motion.begin({ panel: next, backdrop, extent: 300 });
    motion.follow(40);
    expect(wroteStyle(next, '--tls-test-drag', '40px', RendererStyleFlags2.DashCase)).toBe(true);

    // The new gesture settles normally; waiting on its completion also lets
    // the superseded settle's deferred callbacks run.
    const nextDone = vi.fn();
    motion.settle(120, nextDone);
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(nextDone).toHaveBeenCalledTimes(1));

    expect(wroteStyle(next, '--tls-test-drag', '120px', RendererStyleFlags2.DashCase)).toBe(true);
    // The superseded target is written to neither panel.
    expect(wroteStyle(panel, '--tls-test-drag', '0px')).toBe(false);
    expect(wroteStyle(next, '--tls-test-drag', '0px')).toBe(false);
    expect(supersededDone).not.toHaveBeenCalled();
  });

  it('lets a gesture that begins with the same surface object supersede a running settle', async () => {
    const supersededDone = vi.fn();
    const surface = { panel, backdrop, extent: 200 };
    motion.begin(surface);
    motion.settle(0, supersededDone);

    motion.begin(surface);
    motion.follow(40);

    // Waiting on the new gesture's completion also lets the superseded
    // settle's deferred callbacks run.
    const nextDone = vi.fn();
    motion.settle(200, nextDone);
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(nextDone).toHaveBeenCalledTimes(1));

    expect(supersededDone).not.toHaveBeenCalled();
    expect(wroteStyle(panel, '--tls-test-drag', '0px')).toBe(false);
    expect(wroteStyle(panel, '--tls-test-drag', '200px')).toBe(true);
  });

  it('lets rest cancel a running settle', async () => {
    const done = vi.fn();
    motion.begin({ panel, backdrop, extent: 200 });
    motion.settle(0, done);
    motion.rest();

    // A following gesture's settle completing means the cancelled settle's
    // deferred callbacks have had their turn.
    const nextPanel = document.createElement('div');
    const nextDone = vi.fn();
    motion.begin({ panel: nextPanel, backdrop, extent: 200 });
    motion.settle(200, nextDone);
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(nextDone).toHaveBeenCalledTimes(1));
    motion.rest();

    expect(done).not.toHaveBeenCalled();
    expect(wroteStyle(panel, '--tls-test-drag', '0px')).toBe(false);
    expect(motion.state()).toBe('idle');
  });

  it('hands the transitions back when a gesture is let go of without a settle', () => {
    motion.begin({ panel, backdrop, extent: 200 });
    motion.rest();

    expect(removedStyle(panel, 'transition')).toBe(true);
    expect(removedStyle(backdrop, 'transition')).toBe(true);
  });

  it('moves a surface with no scrim and no extent, reporting no extent', () => {
    const bare = new DragMotion({
      property: '--tls-test-drag',
      renderer,
      injector: TestBed.inject(Injector),
    });
    bare.begin({ panel, backdrop: null });
    bare.follow(40);

    expect(wroteStyle(panel, '--tls-test-drag', '40px', RendererStyleFlags2.DashCase)).toBe(true);
    expect(bare.extent).toBe(0);
  });

  it('exposes the extent of the gesture in progress, and 0 outside one', () => {
    expect(motion.extent).toBe(0);
    motion.begin({ panel, backdrop, extent: 200 });
    expect(motion.extent).toBe(200);
    motion.rest();
    expect(motion.extent).toBe(0);
  });

  it('ignores a follow or settle outside a gesture', () => {
    motion.follow(50);
    motion.settle(0, () => undefined);

    expect(renderer.setStyle).not.toHaveBeenCalled();
    expect(motion.state()).toBe('idle');

    // Tick to verify no deferred work was scheduled
    TestBed.inject(ApplicationRef).tick();

    // Still nothing written
    expect(renderer.setStyle).not.toHaveBeenCalled();
  });

  it('moves to a target from rest: takes hold, settles, and reports once', async () => {
    const done = vi.fn();

    motion.moveTo({ panel, backdrop, extent: 200 }, 120, done);

    expect(motion.state()).toBe('settling');
    expect(removedStyle(backdrop, 'transition')).toBe(true);
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));
    expect(wroteStyle(panel, '--tls-test-drag', '120px')).toBe(true);
    expect(wroteStyle(backdrop, 'opacity', '0.4')).toBe(true);
  });

  it('lets a move supersede a running settle like a new gesture', async () => {
    const supersededDone = vi.fn();
    const done = vi.fn();
    motion.begin({ panel, backdrop, extent: 200 });
    motion.settle(0, supersededDone);

    motion.moveTo({ panel, backdrop, extent: 200 }, 200, done);
    TestBed.inject(ApplicationRef).tick();
    await vi.waitFor(() => expect(done).toHaveBeenCalledTimes(1));

    expect(supersededDone).not.toHaveBeenCalled();
    expect(wroteStyle(panel, '--tls-test-drag', '0px')).toBe(false);
    expect(wroteStyle(panel, '--tls-test-drag', '200px')).toBe(true);
  });
});
