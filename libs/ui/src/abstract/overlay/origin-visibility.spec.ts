import { measureOriginVisibility, originLeftView, ViewBounds } from './origin-visibility';

const VIEWPORT: ViewBounds = { top: 0, right: 1200, bottom: 700, left: 0 };
const PANE: ViewBounds = { top: 0, right: 1200, bottom: 700, left: 300 };

function field(top: number, left = 400): ViewBounds {
  return { top, right: left + 200, bottom: top + 40, left };
}

describe('measureOriginVisibility', () => {
  it('reports an origin inside every container as visible', () => {
    expect(measureOriginVisibility(field(100), [VIEWPORT, PANE])).toBe('visible');
  });

  it('reports an origin past one edge as clipped', () => {
    expect(measureOriginVisibility(field(-10), [VIEWPORT, PANE])).toBe('clipped');
    expect(measureOriginVisibility(field(680), [VIEWPORT, PANE])).toBe('clipped');
  });

  it('reports an origin cut by an inner container alone as clipped', () => {
    expect(measureOriginVisibility(field(100, 250), [VIEWPORT, PANE])).toBe('clipped');
  });

  it('reports an origin wholly beyond any one container as hidden', () => {
    expect(measureOriginVisibility(field(-40), [VIEWPORT, PANE])).toBe('hidden');
    expect(measureOriginVisibility(field(100, 50), [VIEWPORT, PANE])).toBe('hidden');
  });

  it('counts an origin touching an edge from outside as hidden', () => {
    expect(measureOriginVisibility(field(700), [VIEWPORT])).toBe('hidden');
  });
});

describe('originLeftView', () => {
  it('stays in view while the origin is whole', () => {
    expect(originLeftView('visible', 'visible')).toBe(false);
  });

  it('leaves view as a whole origin starts to pass an edge', () => {
    expect(originLeftView('visible', 'clipped')).toBe(true);
  });

  it('keeps an origin cut off at open in view until it is gone', () => {
    expect(originLeftView('clipped', 'clipped')).toBe(false);
    expect(originLeftView('clipped', 'hidden')).toBe(true);
  });

  it('does not leave view on the way back in', () => {
    expect(originLeftView('clipped', 'visible')).toBe(false);
    expect(originLeftView('hidden', 'clipped')).toBe(false);
  });
});
