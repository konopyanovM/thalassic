import { buildMonthDragPlan } from './build-month-drag-plan';

/**
 * Monday-start windows: July 2026 opens on Mon Jun 29, August on Mon Jul 27 and September on
 * Mon Aug 31 — four and then five week rows apart.
 */
const MONDAY = 1;

describe('buildMonthDragPlan', () => {
  it('spans the previous, the active and the next month around the anchor', () => {
    expect(buildMonthDragPlan(new Date(2026, 7, 15), MONDAY, { before: 0, after: 0 })).toEqual({
      window: { start: new Date(2026, 5, 29), weekCount: 15 },
      previousRows: 4,
      nextRows: 5,
    });
  });

  it('widens every grid by its peek weeks without changing the distance between them', () => {
    expect(buildMonthDragPlan(new Date(2026, 7, 15), MONDAY, { before: 1, after: 2 })).toEqual({
      window: { start: new Date(2026, 5, 22), weekCount: 18 },
      previousRows: 4,
      nextRows: 5,
    });
  });

  it('crosses a year boundary', () => {
    // December 2026 opens Mon Nov 30, January 2027 Mon Dec 28, November Mon Oct 26.
    expect(buildMonthDragPlan(new Date(2026, 11, 10), MONDAY, { before: 0, after: 0 })).toEqual({
      window: { start: new Date(2026, 9, 26), weekCount: 15 },
      previousRows: 5,
      nextRows: 4,
    });
  });

  it('spans three runs of the same length around the anchor, in a run of weeks', () => {
    // The runs open on the week of each month's 1st: Mon Oct 26, Mon Nov 30 and Mon Dec 28.
    expect(buildMonthDragPlan(new Date(2026, 11, 10), MONDAY, { before: 0, after: 0 }, 8)).toEqual({
      window: { start: new Date(2026, 9, 26), weekCount: 17 }, // 5 + 4 + the run's own 8
      previousRows: 5,
      nextRows: 4,
    });
  });

  it('ignores the peek weeks in a run of weeks', () => {
    expect(buildMonthDragPlan(new Date(2026, 11, 10), MONDAY, { before: 2, after: 2 }, 8)).toEqual({
      window: { start: new Date(2026, 9, 26), weekCount: 17 },
      previousRows: 5,
      nextRows: 4,
    });
  });

  it('respects the week start when locating the runs', () => {
    // Sunday-start: January 2026 opens on Sun Dec 28, February on Sun Feb 1, March on Sun Mar 1.
    expect(buildMonthDragPlan(new Date(2026, 1, 15), 0, { before: 0, after: 0 }, 8)).toEqual({
      window: { start: new Date(2025, 11, 28), weekCount: 17 },
      previousRows: 5,
      nextRows: 4,
    });
  });
});
