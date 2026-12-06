import { buildMonthScrollPlan } from './build-month-scroll-plan';

/**
 * Monday-start windows: August 2026 spans Mon Jul 27 – Sun Sep 6, September's
 * window starts Mon Aug 31 — five week rows further down.
 */
const MONDAY = 1;

/** The same count of peek weeks on both edges of the grid. */
const peek = (weeks: number) => ({ before: weeks, after: weeks });

describe('buildMonthScrollPlan', () => {
  it('plans a forward scroll from the outgoing window down to the incoming one', () => {
    const plan = buildMonthScrollPlan(new Date(2026, 7, 15), new Date(2026, 8, 15), MONDAY, peek(0));
    expect(plan).toEqual({
      unionStart: new Date(2026, 6, 27),
      weekCount: 11,
      fromRow: 0,
      toRow: 5,
    });
  });

  it('plans a backward scroll anchored on the incoming window', () => {
    const plan = buildMonthScrollPlan(new Date(2026, 8, 15), new Date(2026, 7, 15), MONDAY, peek(0));
    expect(plan).toEqual({
      unionStart: new Date(2026, 6, 27),
      weekCount: 11,
      fromRow: 5,
      toRow: 0,
    });
  });

  it('returns null when both dates render the same window', () => {
    expect(buildMonthScrollPlan(new Date(2026, 7, 3), new Date(2026, 7, 28), MONDAY, peek(0))).toBeNull();
  });

  it('returns null for a jump whose windows no longer touch', () => {
    expect(
      buildMonthScrollPlan(new Date(2026, 6, 15), new Date(2026, 9, 15), MONDAY, peek(0)),
    ).toBeNull();
  });

  it('widens the union by the peek weeks without moving the windows apart', () => {
    const plan = buildMonthScrollPlan(new Date(2026, 7, 15), new Date(2026, 8, 15), MONDAY, peek(1));
    expect(plan).toEqual({
      unionStart: new Date(2026, 6, 20),
      weekCount: 13,
      fromRow: 0,
      toRow: 5,
    });
  });

  it('widens the union by each edge\'s own peek', () => {
    // A week above alone: both windows open a week early, and the union grows by that one row.
    const plan = buildMonthScrollPlan(new Date(2026, 7, 15), new Date(2026, 8, 15), MONDAY, {
      before: 1,
      after: 0,
    });
    expect(plan).toEqual({
      unionStart: new Date(2026, 6, 20),
      weekCount: 12,
      fromRow: 0,
      toRow: 5,
    });
  });

  it('judges a far jump by the months themselves, whatever the peek', () => {
    expect(
      buildMonthScrollPlan(new Date(2026, 6, 15), new Date(2026, 9, 15), MONDAY, peek(4)),
    ).toBeNull();
  });

  it('respects the week start when locating the windows', () => {
    // Sunday-start: August 2026's window opens on Sun Jul 26, September's on Sun Aug 30.
    const plan = buildMonthScrollPlan(new Date(2026, 7, 15), new Date(2026, 8, 15), 0, peek(0));
    expect(plan).toEqual({
      unionStart: new Date(2026, 6, 26),
      weekCount: 11,
      fromRow: 0,
      toRow: 5,
    });
  });

  it('scrolls between two runs of weeks', () => {
    // December's run opens Mon Nov 30 and January's Mon Dec 28, four rows further down.
    const plan = buildMonthScrollPlan(
      new Date(2026, 11, 10),
      new Date(2027, 0, 10),
      MONDAY,
      peek(0),
      8,
    );
    expect(plan).toEqual({
      unionStart: new Date(2026, 10, 30),
      weekCount: 12, // 4 + the run's own 8
      fromRow: 0,
      toRow: 4,
    });
  });

  it('returns null for two dates that open the same run', () => {
    expect(
      buildMonthScrollPlan(new Date(2026, 11, 3), new Date(2026, 11, 28), MONDAY, peek(0), 8),
    ).toBeNull();
  });
});
